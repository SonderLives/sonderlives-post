/**
 * 请求来源校验。
 *
 * 浏览器 fetch 对 POST 请求总是携带 Origin 头（同源也携带）。
 * 策略：POST 必须携带 Origin 且其 host 与"本次请求的真实站点 host"一致，否则 403。
 * - 同源部署下不影响正常使用；与 SameSite=Lax Cookie 形成双层跨站防护。
 *
 * "真实站点 host" 的判定候选（按可靠性）：
 * 1. LIKE_ALLOWED_ORIGINS 环境变量白名单（逗号分隔完整 Origin，大小写不敏感，
 *    尾斜杠归一）——生产确定性兜底：EdgeOne 生产网关实测会把 Host 重写为内部
 *    地址且不带 x-forwarded-host（本地 dev 代理会带，因此本地测不出此问题），
 *    白名单是唯一不依赖头转发行为的判定来源。
 * 2. x-forwarded-host（多个值取首个）
 * 3. Host 头
 * 4. request.url 的 host
 * 5. Referer 的 host——同源 POST 的 Referer 必为页面 URL，浏览器发送、
 *    代理默认不剥除，是独立于 Host 链路的可靠信号。
 *
 * 任一候选与 Origin 的 host 一致即通过。x-forwarded-host/referer 由浏览器
 * 或平台注入，非客户端可伪造的 CSRF 攻击面。
 */

function hostOf(url: string): string | null {
	try {
		return new URL(url).host;
	} catch {
		return null;
	}
}

export function checkPostOrigin(request: Request, allowedOrigins: string[] = []): boolean {
	const origin = request.headers.get('origin');
	if (!origin) return false;
	const originHost = hostOf(origin);
	if (!originHost) return false;

	// 白名单：完整 Origin 精确比对（大小写不敏感、尾斜杠归一）
	if (allowedOrigins.length > 0) {
		const norm = (s: string) => s.trim().replace(/\/+$/, '').toLowerCase();
		for (const allowed of allowedOrigins) {
			if (norm(allowed) === norm(origin)) return true;
		}
	}

	const candidates = new Set<string>();
	const fwdHost = request.headers.get('x-forwarded-host');
	if (fwdHost) {
		for (const part of fwdHost.split(',')) candidates.add(part.trim());
	}
	const hostHeader = request.headers.get('host');
	if (hostHeader) candidates.add(hostHeader);
	try {
		candidates.add(new URL(request.url).host);
	} catch {
		/* request.url 非法时忽略 */
	}
	const refererHost = hostOf(request.headers.get('referer') ?? '');
	if (refererHost) candidates.add(refererHost);

	return candidates.has(originHost);
}

/** 解析 LIKE_ALLOWED_ORIGINS 环境变量（逗号分隔完整 Origin 列表） */
export function parseAllowedOrigins(value: string | undefined): string[] {
	return value ? value.split(',').map((s) => s.trim()).filter(Boolean) : [];
}
