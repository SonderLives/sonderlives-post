/**
 * 请求来源校验。
 *
 * 浏览器 fetch 对 POST 请求总是携带 Origin 头（同源也携带）。
 * 策略：POST 必须携带 Origin 且其 host 与请求 host 一致，否则 403。
 * - 同源部署下不影响正常使用
 * - 自动兼容任意部署域名与预览域名（按请求 host 动态比较，无需白名单）
 * - 与 SameSite=Lax Cookie 形成双层跨站防护（Lax 阻止跨站携带 Cookie，
 *   Origin 校验拒绝非浏览器发起的跨站伪造）
 *
 * 平台事实（本地 dev 诊断实测）：云函数位于平台内部代理之后，
 * request.url 与 Host 头被改写为内部转发地址，原始域名在
 * x-forwarded-host 头中。故比对顺序：x-forwarded-host → Host → request.url，
 * 任一与 Origin host 一致即通过。x-forwarded-host 由平台注入，
 * 非客户端可控的 CSRF 攻击面（浏览器不可伪造跨站请求头）。
 */

export function checkPostOrigin(request: Request): boolean {
	const origin = request.headers.get('origin');
	if (!origin) return false;
	let originHost: string;
	try {
		originHost = new URL(origin).host;
	} catch {
		return false;
	}

	const candidates = new Set<string>();
	const fwdHost = request.headers.get('x-forwarded-host');
	if (fwdHost) candidates.add(fwdHost.split(',')[0].trim());
	const hostHeader = request.headers.get('host');
	if (hostHeader) candidates.add(hostHeader);
	try {
		candidates.add(new URL(request.url).host);
	} catch {
		/* request.url 非法时忽略 */
	}

	return candidates.has(originHost);
}
