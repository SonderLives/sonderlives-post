/**
 * PoC Toggle 点赞（阶段二验证用，正式开发完成后删除）。
 * POST /api/_poc/toggle/:slug
 * 完整走正式 Toggle 流程（强一致读 → 幂等写/删 → 写后核验 → list 计数），
 * 返回多一个 expected 字段用于并发诊断，正式接口将去掉。
 */

import { jsonResponse, errorResponse } from '../../_lib/http.js';
import { validateSlug } from '../../_lib/slug.js';
import { resolveVisitorId } from '../../_lib/identity.js';
import { createStore } from '../../_lib/like-store.js';
import type { FunctionContext } from '../../_lib/types.js';

export async function onRequestPost(context: FunctionContext): Promise<Response> {
	const { request, params, env } = context;

	const secret = env.LIKE_SECRET;
	if (!secret) return errorResponse('NO_SECRET', 'LIKE_SECRET 未配置', 500);

	const visitorId = await resolveVisitorId(request, secret);
	if (!visitorId) {
		return errorResponse('NO_IDENTITY', '缺少有效匿名身份，请先调用 /api/session', 401);
	}

	const slug = validateSlug(params.slug);
	if (!slug) return errorResponse('INVALID_SLUG', '非法文章标识', 400);

	const store = createStore(env);

	// Toggle：以服务端当前记录为准（强一致读）
	const existing = await store.getLike(slug, visitorId);
	let expected: boolean;
	if (existing) {
		await store.deleteLike(slug, visitorId); // 取消点赞（幂等删除）
		expected = false;
	} else {
		await store.putLike({
			article_slug: slug,
			visitor_id: visitorId,
			created_at: Math.floor(Date.now() / 1000),
		}); // 覆盖写（幂等）
		expected = true;
	}

	// 写后核验：返回服务端最终状态，而非本请求的意图状态（并发下两者可能不同）
	const after = await store.getLike(slug, visitorId);
	const count = await store.countLikes(slug);

	return jsonResponse({ success: true, data: { liked: after !== null, expected, count } });
}

export async function onRequestGet(context: FunctionContext): Promise<Response> {
	// 诊断辅助：查询当前状态（正式接口为 GET /api/likes/:slug）
	const { request, params, env } = context;
	const visitorId = await resolveVisitorId(request, env.LIKE_SECRET);
	const slug = validateSlug(params.slug);
	if (!slug) return errorResponse('INVALID_SLUG', '非法文章标识', 400);
	const store = createStore(env);
	const liked = visitorId ? (await store.getLike(slug, visitorId)) !== null : false;
	const count = await store.countLikes(slug);
	return jsonResponse({ success: true, data: { count, liked, has_identity: visitorId !== null } });
}
