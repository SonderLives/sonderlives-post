/**
 * 点赞系统单元测试（不依赖服务与存储）。
 * 运行：node scripts/test-likes-unit.mjs
 * 说明：仅引入无内部依赖的 lib 模块（Node 原生 TS 类型剥离要求 import 显式 .ts）；
 *       存储适配器与业务处理器由 scripts/test-likes-api.mjs 集成测试覆盖。
 */

import {
	signToken,
	verifyToken,
	newVisitorId,
	readCookieToken,
	shouldRenew,
	TTL_SECONDS,
} from '../cloud-functions/api/lib/identity.ts';
import { validateSlug } from '../cloud-functions/api/lib/slug.ts';
import { jsonResponse, errorResponse } from '../cloud-functions/api/lib/http.ts';
import { rateLimit, envInt } from '../cloud-functions/api/lib/rate-limit.ts';

let passed = 0;
let failed = 0;

function assert(cond, label, extra = '') {
	if (cond) {
		passed++;
		console.log(`✅ ${label}`);
	} else {
		failed++;
		console.error(`❌ ${label}${extra ? ' — ' + extra : ''}`);
	}
}

function assertEqual(actual, expected, label) {
	assert(actual === expected, label, `actual=${JSON.stringify(actual)} expected=${JSON.stringify(expected)}`);
}

// ── identity ──────────────────────────────────────────────
{
	const secret = 'unit-test-secret';
	const vid = newVisitorId();
	assertEqual(/^[0-9a-f]{32}$/.test(vid), true, 'visitor_id 为 32 位 hex');
	assertEqual(newVisitorId() === vid, false, 'visitor_id 每次生成不同');

	const token = await signToken(vid, secret, 1_000_000);
	const verified = await verifyToken(token, secret, 1_000_000);
	assert(verified !== null && verified.visitorId === vid, '签发→校验回环通过');
	assert(verified !== null && verified.expiresAt === 1_000_000 + TTL_SECONDS, 'expiresAt = 签发时间 + TTL（400 天）');

	const tampered = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
	assertEqual(await verifyToken(tampered, secret, 1_000_000), null, '篡改签名的令牌被拒绝');

	const otherSecret = 'another-secret';
	assertEqual(await verifyToken(token, otherSecret, 1_000_000), null, '错误密钥签发的令牌被拒绝');

	// exp = 签发时间 + TTL(400 天)
	const expiredToken = await signToken(vid, secret, 1);
	assertEqual(await verifyToken(expiredToken, secret, TTL_SECONDS + 2), null, '过期令牌被拒绝');
	const stillValid = await verifyToken(expiredToken, secret, TTL_SECONDS);
	assert(stillValid !== null && stillValid.visitorId === vid, '未到过期时间的令牌有效');

	assertEqual(await verifyToken('v9.x.y.z', secret), null, '错误版本被拒绝');
	assertEqual(await verifyToken('garbage', secret), null, '畸形令牌被拒绝');
	assertEqual(await verifyToken(null, secret), null, 'null 令牌被拒绝');
	assertEqual(await verifyToken(undefined, secret), null, 'undefined 令牌被拒绝');

	const req = new Request('https://x.example/', { headers: { cookie: `a=1; sl_visitor=${token}; b=2` } });
	assertEqual(readCookieToken(req), token, 'readCookieToken 正确解析目标 Cookie');
	assertEqual(readCookieToken(new Request('https://x.example/')), null, '无 Cookie 返回 null');
}

// ── slug ──────────────────────────────────────────────────
{
	assertEqual(validateSlug('build-blog-with-astro'), 'build-blog-with-astro', '常规 slug 通过');
	assertEqual(validateSlug('a'), 'a', '单字符 slug 通过');
	assertEqual(validateSlug('hello--world'), 'hello-world', '连续连字符被规范化');
	assertEqual(validateSlug('abc-'), 'abc', '尾部连字符被规范化');
	assertEqual(validateSlug('Hello'), null, '大写被拒绝');
	assertEqual(validateSlug('a_b'), null, '下划线被拒绝');
	assertEqual(validateSlug('a!b'), null, '特殊字符被拒绝');
	assertEqual(validateSlug('-abc'), null, '前导连字符被拒绝');
	assertEqual(validateSlug('a'.repeat(65)), null, '超长 slug 被拒绝');
	assertEqual(validateSlug('a'.repeat(64)), 'a'.repeat(64), '64 位 slug 通过');
	assertEqual(validateSlug(''), null, '空 slug 被拒绝');
	assertEqual(validateSlug(42), null, '非字符串被拒绝');
	assertEqual(validateSlug(null), null, 'null 被拒绝');
}

// ── http ──────────────────────────────────────────────────
{
	const res = jsonResponse({ ok: true }, { status: 201 });
	assertEqual(res.status, 201, 'jsonResponse 状态码');
	assertEqual(res.headers.get('content-type'), 'application/json; charset=utf-8', 'JSON content-type');
	assertEqual(res.headers.get('cache-control'), 'no-store', 'no-store 缓存头');

	const err = errorResponse('BAD', 'msg', 429, { 'retry-after': '30' });
	assertEqual(err.status, 429, 'errorResponse 状态码');
	assertEqual(err.headers.get('retry-after'), '30', 'errorResponse 附加头');
	const body = await err.json();
	assert(body.success === false && body.error.code === 'BAD' && body.error.message === 'msg', '错误结构完整');
}

// ── 滑动续期 ──────────────────────────────────────────────
{
	const issuedAt = 1_000_000;
	const exp = issuedAt + TTL_SECONDS;
	assertEqual(shouldRenew(exp, issuedAt), false, '刚签发无需续期');
	assertEqual(shouldRenew(exp, issuedAt + Math.floor(TTL_SECONDS / 3)), false, '剩余恰为 2/3 无需续期');
	assertEqual(shouldRenew(exp, issuedAt + Math.floor((TTL_SECONDS * 2) / 3)), true, '剩余 1/3 触发续期');
	assertEqual(shouldRenew(exp, exp), true, '到期瞬间必触发');
}

// ── rate-limit ────────────────────────────────────────────
{
	const t0 = 10_000_000;
	assertEqual(rateLimit('k1', 3, 1000, t0).ok, true, '第 1 次放行');
	assertEqual(rateLimit('k1', 3, 1000, t0 + 100).ok, true, '第 2 次放行');
	assertEqual(rateLimit('k1', 3, 1000, t0 + 200).ok, true, '第 3 次放行');
	const blocked = rateLimit('k1', 3, 1000, t0 + 300);
	assertEqual(blocked.ok, false, '第 4 次被限流');
	assert(blocked.retryAfterSeconds >= 1, '限流返回 Retry-After 秒数', String(blocked.retryAfterSeconds));
	assertEqual(rateLimit('k1', 3, 1000, t0 + 1000).ok, true, '窗口过期后恢复放行');
	assertEqual(rateLimit('other', 3, 1000, t0).ok, true, '不同 key 互不影响');

	assertEqual(envInt(undefined, 20), 20, 'envInt 未设置用默认');
	assertEqual(envInt('50', 20), 50, 'envInt 合法值生效');
	assertEqual(envInt('abc', 20), 20, 'envInt 非数字用默认');
	assertEqual(envInt('-1', 20), 20, 'envInt 负数用默认');
	assertEqual(envInt('0', 20), 20, 'envInt 零用默认');
}

console.log(`\n单元测试：${passed} 通过，${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
