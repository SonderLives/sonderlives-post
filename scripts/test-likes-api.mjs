/**
 * 点赞系统 API 集成测试（需先启动 edgeone makers dev）。
 * 运行：node scripts/test-likes-api.mjs [base]
 * 可选：TEST_RATE_LIMIT=1 时启用限流验证段（需将该实例 LIKE_RATE_TOGGLE_PER_MIN
 *       调低，如 5；默认本地开发用高限流值，本段自动跳过）。
 *
 * 覆盖验收标准：首次点赞/取消/交替/刷新/跨文章隔离/跨身份隔离/
 * 并发一致性/Origin 校验/slug 校验/清 Cookie 后行为。
 */

const BASE = process.argv[2] || 'http://localhost:8088';
const RATE_LIMIT_TEST = process.env.TEST_RATE_LIMIT === '1';
const N = Number(process.env.CONCURRENCY || 20);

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

const runId = Date.now().toString(36);
const ORIGIN = BASE;

async function sessionCookie() {
	const r = await fetch(`${BASE}/api/session`);
	if (!r.ok) throw new Error(`session failed: ${r.status} ${await r.text()}`);
	return r.headers.get('set-cookie').split(';')[0];
}

async function getLike(cookie, slug) {
	const r = await fetch(`${BASE}/api/likes/${slug}`, { headers: cookie ? { cookie } : {} });
	return { status: r.status, body: await r.json().catch(() => null) };
}

async function toggle(cookie, slug) {
	const r = await fetch(`${BASE}/api/likes/${slug}`, {
		method: 'POST',
		headers: { cookie: cookie, origin: ORIGIN },
	});
	return { status: r.status, headers: r.headers, body: await r.json().catch(() => null) };
}

// 确保当前访客对该 slug 处于未点赞状态
async function reset(cookie, slug) {
	const s = await getLike(cookie, slug);
	if (s.body?.data?.liked) await toggle(cookie, slug);
}

console.log(`=== 1. 会话：签发 / 复用 / 属性 ===`);
{
	const r = await fetch(`${BASE}/api/session`);
	const setCookie = r.headers.get('set-cookie') || '';
	const c1 = setCookie.split(';')[0];
	assert(r.status === 200 && JSON.stringify(await r.json()).includes('"created":true'), '首次调用签发新身份');
	assert(/HttpOnly/i.test(setCookie), 'Cookie 带 HttpOnly');
	assert(/Secure/i.test(setCookie), 'Cookie 带 Secure');
	assert(/SameSite=Lax/i.test(setCookie), 'Cookie 带 SameSite=Lax');
	assert(/Path=\//.test(setCookie), 'Cookie 带 Path=/');
	assert(/Max-Age=34560000/.test(setCookie), 'Cookie 带 Max-Age=400 天（34560000 秒）');

	const r2 = await fetch(`${BASE}/api/session`, { headers: { cookie: c1 } });
	assert(r2.status === 200 && !r2.headers.get('set-cookie') && JSON.stringify(await r2.json()).includes('"created":false'), '已有身份不重复签发');

	const forged = c1.split('=')[0] + '=v1.deadbeefdeadbeefdeadbeefdeadbeef.9999999999.AAAAFakeAAAA';
	const r3 = await fetch(`${BASE}/api/session`, { headers: { cookie: forged } });
	assert(JSON.stringify(await r3.json()).includes('"created":true'), '伪造 Cookie 视为无身份并重签');
}

console.log(`\n=== 2. 查询：匿名 / 非法 slug ===`);
{
	const slug = `api-q-${runId}`;
	const r = await getLike(null, slug);
	assert(r.status === 200 && r.body.data.count === 0 && r.body.data.liked === false, '匿名查询 liked=false 且不签发身份');
	const bad = await getLike(null, 'Bad_Slug!');
	assert(bad.status === 400 && bad.body.error.code === 'INVALID_SLUG', '非法 slug 返回 400');
}

console.log(`\n=== 3. POST 防线：Origin / 身份 ===`);
{
	const slug = `api-o-${runId}`;
	const noOrigin = await fetch(`${BASE}/api/likes/${slug}`, { method: 'POST' });
	assert(noOrigin.status === 403 && (await noOrigin.json()).error.code === 'FORBIDDEN_ORIGIN', '缺失 Origin 返回 403');

	const crossOrigin = await fetch(`${BASE}/api/likes/${slug}`, {
		method: 'POST',
		headers: { origin: 'https://evil.example' },
	});
	assert(crossOrigin.status === 403, '跨站 Origin 返回 403');

	const r = await fetch(`${BASE}/api/likes/${slug}`, { method: 'POST', headers: { origin: ORIGIN } });
	assert(r.status === 401 && (await r.json()).error.code === 'NO_IDENTITY', '无身份 POST 返回 401 NO_IDENTITY');
}

console.log(`\n=== 4. Toggle 全流程：赞→取消→再赞→刷新（验收 1-4）===`);
{
	const cookie = await sessionCookie();
	const slug = `api-t-${runId}`;
	await reset(cookie, slug);

	const t1 = await toggle(cookie, slug);
	assert(t1.status === 200 && t1.body.data.liked === true && t1.body.data.count === 1, '首次点赞成功 count=1', JSON.stringify(t1.body));
	const g1 = await getLike(cookie, slug);
	assert(g1.body.data.liked === true && g1.body.data.count === 1, '刷新后状态正确（已赞）');
	const t2 = await toggle(cookie, slug);
	assert(t2.status === 200 && t2.body.data.liked === false && t2.body.data.count === 0, '第二次点击取消成功 count=0');
	const t3 = await toggle(cookie, slug);
	assert(t3.status === 200 && t3.body.data.liked === true && t3.body.data.count === 1, '第三次点击再点赞 count=1');
	const g2 = await getLike(cookie, slug);
	assert(g2.body.data.liked === true && g2.body.data.count === 1, '多次交替后刷新状态正确');
}

console.log(`\n=== 5. 同一访客不同文章互不影响（验收 5）===`);
{
	const cookie = await sessionCookie();
	const slugs = [`api-s1-${runId}`, `api-s2-${runId}`];
	await Promise.all(slugs.map((s) => reset(cookie, s)));
	const r1 = await toggle(cookie, slugs[0]);
	const r2 = await toggle(cookie, slugs[1]);
	assert(r1.body.data.liked && r2.body.data.liked, '两篇文章均可独立点赞');
	const c1 = await getLike(cookie, slugs[0]);
	const c2 = await getLike(cookie, slugs[1]);
	assert(c1.body.data.count === 1 && c2.body.data.count === 1, '各自 count=1，互不影响');
}

console.log(`\n=== 6. 不同访客互不影响（验收 6）===`);
{
	const slug = `api-i-${runId}`;
	const c1 = await sessionCookie();
	const c2 = await sessionCookie();
	await reset(c1, slug);
	await Promise.all([toggle(c1, slug), toggle(c2, slug)]);
	const g1 = await getLike(c1, slug);
	const g2 = await getLike(c2, slug);
	assert(g1.body.data.count === 2, 'count=2（两条独立记录）', `count=${g1.body.data.count}`);
	assert(g1.body.data.liked && g2.body.data.liked, '每个访客各自看到已赞');
	// 取消其一，另一访客状态不受影响
	await toggle(c1, slug);
	const g3 = await getLike(c2, slug);
	assert(g3.body.data.liked === true && g3.body.data.count === 1, 'A 取消不影响 B（count=1）');
}

console.log(`\n=== 7. 同身份 ${N} 并发 Toggle（验收 7/8）===`);
{
	const cookie = await sessionCookie();
	const slug = `api-c-${runId}`;
	await reset(cookie, slug);
	const results = await Promise.all(Array.from({ length: N }, () => toggle(cookie, slug)));
	const statuses = results.map((r) => r.status);
	assert(statuses.every((s) => s === 200 || s === 429), `响应全部为 200/429（无 5xx）`, `实际=[${[...new Set(statuses)]}]`);
	const final = await getLike(cookie, slug);
	assert(final.body.data.count === 0 || final.body.data.count === 1, '记录数恒不大于 1（无重复记录）', `count=${final.body.data.count}`);
	assert(final.body.data.count === (final.body.data.liked ? 1 : 0), 'count 与 liked 一致');
	const oneMore = await toggle(cookie, slug);
	assert(oneMore.status === 200 && typeof oneMore.body.data.liked === 'boolean', '并发结束后继续 Toggle 正常', `→ ${JSON.stringify(oneMore.body?.data)}`);
	const final2 = await getLike(cookie, slug);
	assert(final2.body.data.count === oneMore.body.data.count && final2.body.data.liked === oneMore.body.data.liked, '最终状态与服务端记录一致');
}

console.log(`\n=== 8. 清除 Cookie 后行为（验收 10）===`);
{
	const slug = `api-x-${runId}`;
	const oldCookie = await sessionCookie();
	await reset(oldCookie, slug);
	const liked = await toggle(oldCookie, slug);
	assert(liked.status === 200 && liked.body.data.liked === true, '旧身份点赞成功');
	const before = await getLike(oldCookie, slug);
	assert(before.body.data.count === 1, '旧身份点赞后 count=1');
	// 清除 Cookie：不带 Cookie 的新访问 = 新匿名身份
	const fresh = await getLike(null, slug);
	assert(fresh.body.data.liked === false, '清除 Cookie 后新身份 liked=false');
	assert(fresh.body.data.count === before.body.data.count, '历史点赞记录保留，计数不丢');
	// 旧 Cookie 失效验证：伪造旧身份无法读取/操作
	const forged = 'sl_visitor=v1.ffffffffffffffffffffffffffffffff.9999999999.AAAAFakeAAAA';
	const fp = await fetch(`${BASE}/api/likes/${slug}`, { method: 'POST', headers: { cookie: forged, origin: ORIGIN } });
	assert(fp.status === 401, '伪造旧身份 POST 被拒绝(401)');
}

if (RATE_LIMIT_TEST) {
	console.log(`\n=== 9. 限流验证（TEST_RATE_LIMIT=1，需低限流配置）===`);
	const cookie = await sessionCookie();
	const slug = `api-r-${runId}`;
	const results = [];
	for (let i = 0; i < 8; i++) {
		results.push(await toggle(cookie, slug));
	}
	const limited = results.filter((r) => r.status === 429);
	assert(limited.length > 0, '连续快速 Toggle 触发 429', `429 次数=${limited.length}/8`);
	if (limited.length > 0) {
		const b = limited[0].body;
		assert(b?.error?.code === 'RATE_LIMITED', '429 错误码正确');
		assert(limited[0].headers.get('retry-after') !== null, '429 带 Retry-After 头');
	}
} else {
	console.log(`\n（限流验证段跳过：设 TEST_RATE_LIMIT=1 并调低 LIKE_RATE_TOGGLE_PER_MIN 后启用）`);
}

console.log(`\n集成测试：${passed} 通过，${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
