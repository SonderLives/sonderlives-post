/**
 * 点赞系统业务逻辑（正式实现）。
 *
 * 只依赖 Web 标准 API 与 LikeStore 接口，不含任何运行时特有代码，
 * 可整体迁移至 Edge Functions（切换 KV）而不改动。
 *
 * 错误码约定：
 * - INVALID_SLUG(400)      非法文章标识
 * - FORBIDDEN_ORIGIN(403)  POST 来源校验失败
 * - NO_IDENTITY(401)       缺少有效匿名身份（前端应先调 /api/session 再重试一次）
 * - RATE_LIMITED(429)      请求频率超限（带 Retry-After）
 * - MISCONFIGURED(500)     LIKE_SECRET 未配置
 * - INTERNAL(500)          未预期错误（路由层捕获）
 */

import { errorResponse, jsonResponse } from './http.js';
import { cookieHeader, newVisitorId, resolveVisitorSession, shouldRenew, signToken, type VerifiedToken } from './identity.js';
import { validateSlug } from './slug.js';
import { rateLimit, envInt } from './rate-limit.js';
import { checkPostOrigin, parseAllowedOrigins } from './security.js';
import { createStore } from './like-store.js';
import type { FunctionContext } from './types.js';

// ── 限流配置（默认值；可用环境变量覆盖，仅供测试/调优）──────────
const RATE_WINDOW_MS = 60_000;

function sessionRpm(env: FunctionContext['env']): number {
	return envInt(env.LIKE_RATE_SESSION_PER_MIN, 20);
}
function postPerIpRpm(env: FunctionContext['env']): number {
	return envInt(env.LIKE_RATE_POST_IP_PER_MIN, 60);
}
function togglePerVisitorRpm(env: FunctionContext['env']): number {
	return envInt(env.LIKE_RATE_TOGGLE_PER_MIN, 20);
}

function clientIp(ctx: FunctionContext): string {
	if (ctx.clientIp) return ctx.clientIp;
	const xff = ctx.request.headers.get('x-forwarded-for');
	return xff ? xff.split(',')[0].trim() : 'unknown';
}

/** 站点 Origin 白名单（LIKE_ALLOWED_ORIGINS），生产确定性兜底 */
function allowedOrigins(env: FunctionContext['env']): string[] {
	return parseAllowedOrigins(env.LIKE_ALLOWED_ORIGINS);
}

function rateLimited(retryAfterSeconds: number): Response {
	return errorResponse('RATE_LIMITED', '请求过于频繁，请稍后再试', 429, {
		'retry-after': String(retryAfterSeconds),
	});
}

/**
 * 滑动续期：有效身份剩余寿命 ≤ 总寿命 1/3 时，同一 visitor_id 重签（只延寿、
 * 不换身份，不违反"不重复签发"），由调用方把返回的 headers 并入响应。
 * 无身份/密钥缺失/寿命充裕时返回空对象。
 */
async function renewalHeaders(
	session: VerifiedToken | null,
	secret: string | undefined
): Promise<Record<string, string>> {
	if (!session || !secret || !shouldRenew(session.expiresAt)) return {};
	return { 'set-cookie': cookieHeader(await signToken(session.visitorId, secret)) };
}

// ── GET /api/session ─────────────────────────────────────────
/**
 * 按需签发匿名身份：有有效 Cookie 时不重复签发（浏览行为零签发由前端保证——
 * 只有首次点击点赞后收到 401 才会调用本接口）。
 */
export async function handleSession(ctx: FunctionContext): Promise<Response> {
	const secret = ctx.env.LIKE_SECRET;
	if (!secret) return errorResponse('MISCONFIGURED', 'LIKE_SECRET 未配置', 500);

	const existing = await resolveVisitorSession(ctx.request, secret);
	if (existing) {
		return jsonResponse(
			{ success: true, data: { created: false } },
			{ headers: await renewalHeaders(existing, secret) }
		);
	}

	// 限流只约束"签发"动作，不影响已持有效身份的复验
	const rl = rateLimit(`session:${clientIp(ctx)}`, sessionRpm(ctx.env), RATE_WINDOW_MS);
	if (!rl.ok) return rateLimited(rl.retryAfterSeconds);

	const visitorId = newVisitorId();
	const token = await signToken(visitorId, secret);
	return jsonResponse(
		{ success: true, data: { created: true } },
		{ headers: { 'set-cookie': cookieHeader(token) } }
	);
}

// ── GET /api/likes/:slug ─────────────────────────────────────
/** 查询点赞数量与当前访客状态；无有效身份时 liked=false，不签发身份。 */
export async function handleGetLikes(ctx: FunctionContext): Promise<Response> {
	const slug = validateSlug(ctx.params.slug);
	if (!slug) return errorResponse('INVALID_SLUG', '非法文章标识', 400);

	const store = createStore(ctx.env);
	const session = await resolveVisitorSession(ctx.request, ctx.env.LIKE_SECRET);
	const liked = session ? (await store.getLike(slug, session.visitorId)) !== null : false;
	const count = await store.countLikes(slug);
	return jsonResponse(
		{ success: true, data: { count, liked } },
		{ headers: await renewalHeaders(session, ctx.env.LIKE_SECRET) }
	);
}

// ── POST /api/likes/:slug ────────────────────────────────────
/**
 * Toggle：以服务端当前记录为准执行点赞/取消点赞。
 * 防线顺序：Origin 校验 → slug 校验 → 每 IP 粗限流 → 身份校验 →
 * 每身份细限流 → 幂等切换 → 写后核验返回最终状态。
 */
export async function handleToggleLike(ctx: FunctionContext): Promise<Response> {
	if (!checkPostOrigin(ctx.request, allowedOrigins(ctx.env))) {
		// 诊断日志：进 EdgeOne 函数日志，排查生产头转发行为用（无敏感数据）
		console.error('[likes] origin rejected:', {
			origin: ctx.request.headers.get('origin'),
			host: ctx.request.headers.get('host'),
			xfwd: ctx.request.headers.get('x-forwarded-host'),
			referer: ctx.request.headers.get('referer'),
			url: ctx.request.url,
		});
		return errorResponse('FORBIDDEN_ORIGIN', '请求来源不被允许', 403);
	}

	const slug = validateSlug(ctx.params.slug);
	if (!slug) return errorResponse('INVALID_SLUG', '非法文章标识', 400);

	const ipRl = rateLimit(`post:${clientIp(ctx)}`, postPerIpRpm(ctx.env), RATE_WINDOW_MS);
	if (!ipRl.ok) return rateLimited(ipRl.retryAfterSeconds);

	const secret = ctx.env.LIKE_SECRET;
	if (!secret) return errorResponse('MISCONFIGURED', 'LIKE_SECRET 未配置', 500);

	const session = await resolveVisitorSession(ctx.request, secret);
	if (!session) {
		return errorResponse('NO_IDENTITY', '缺少有效匿名身份，请先调用 /api/session', 401);
	}

	const vRl = rateLimit(`toggle:${session.visitorId}`, togglePerVisitorRpm(ctx.env), RATE_WINDOW_MS);
	if (!vRl.ok) return rateLimited(vRl.retryAfterSeconds);

	const store = createStore(ctx.env);
	const existing = await store.getLike(slug, session.visitorId);
	if (existing) {
		await store.deleteLike(slug, session.visitorId); // 取消点赞（幂等删除）
	} else {
		await store.putLike({
			article_slug: slug,
			visitor_id: session.visitorId,
			created_at: Math.floor(Date.now() / 1000),
		}); // 点赞（幂等覆盖写）
	}

	// 写后核验：返回服务端最终状态而非本请求的意图状态（并发下两者可能不同）。
	// 核验读与计数互不依赖，并行执行省一次串行往返。
	const [after, count] = await Promise.all([
		store.getLike(slug, session.visitorId),
		store.countLikes(slug),
	]);
	return jsonResponse(
		{ success: true, data: { liked: after !== null, count } },
		{ headers: await renewalHeaders(session, secret) }
	);
}
