/**
 * 匿名身份：HMAC-SHA256 签名 Cookie。
 *
 * 设计要点：
 * - 仅使用 Web 标准 API（crypto.subtle / TextEncoder / btoa / atob），
 *   Cloud Functions(Node.js) 与 Edge Functions(V8) 双运行时可移植，便于日后切换 KV。
 * - visitor_id 为 16 字节 CSPRNG 随机数（32 位 hex），不由客户端指定。
 * - 令牌格式：v1.<visitor_id>.<过期秒级时间戳>.<HMAC(base64url)>，
 *   签名覆盖 "版本|visitor_id|过期时间"，防篡改 + 带过期。
 * - Cookie: HttpOnly + Secure + SameSite=Lax + Path=/。
 */

const COOKIE_NAME = 'sl_visitor';
const TOKEN_VERSION = 'v1';
/** 400 天：浏览器 Cookie 寿命硬上限（Chrome/Firefox/WebKit 统一封顶），取满即最长持久身份 */
export const TTL_SECONDS = 400 * 24 * 60 * 60;
/** 滑动续期阈值：剩余寿命低于总寿命的 1/3 时，接口响应捎带同身份重签的新 Cookie */
const RENEWAL_THRESHOLD = Math.floor(TTL_SECONDS / 3);

const te = new TextEncoder();

function bytesToHex(bytes: Uint8Array): string {
	let out = '';
	for (const b of bytes) out += b.toString(16).padStart(2, '0');
	return out;
}

function bytesToB64Url(bytes: Uint8Array): string {
	let bin = '';
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(str: string): Uint8Array<ArrayBuffer> {
	const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
	return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
	return crypto.subtle.importKey('raw', te.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
		'sign',
		'verify',
	]);
}

/** 生成新匿名身份 ID（128-bit CSPRNG → 32 位 hex） */
export function newVisitorId(): string {
	const bytes = new Uint8Array(16);
	crypto.getRandomValues(bytes);
	return bytesToHex(bytes);
}

/** 签发身份令牌 */
export async function signToken(visitorId: string, secret: string, now = Math.floor(Date.now() / 1000)): Promise<string> {
	const exp = now + TTL_SECONDS;
	const key = await importHmacKey(secret);
	const sig = await crypto.subtle.sign('HMAC', key, te.encode(`${TOKEN_VERSION}|${visitorId}|${exp}`));
	return `${TOKEN_VERSION}.${visitorId}.${exp}.${bytesToB64Url(new Uint8Array(sig))}`;
}

/** 验签通过的会话信息 */
export interface VerifiedToken {
	visitorId: string;
	/** 签名内的过期时间（Unix 秒），供滑动续期判断 */
	expiresAt: number;
}

/**
 * 校验令牌：签名常量时间验证（crypto.subtle.verify）+ 过期检查。
 * 有效返回 { visitorId, expiresAt }，无效/过期返回 null。now 参数供测试注入时钟。
 */
export async function verifyToken(
	token: string | null | undefined,
	secret: string,
	now: number = Math.floor(Date.now() / 1000)
): Promise<VerifiedToken | null> {
	if (typeof token !== 'string') return null;
	const parts = token.split('.');
	if (parts.length !== 4 || parts[0] !== TOKEN_VERSION) return null;
	const [, visitorId, exp, sig] = parts;
	if (!/^[0-9a-f]{32}$/.test(visitorId) || !/^\d{1,14}$/.test(exp)) return null;
	if (Number(exp) <= now) return null;
	const key = await importHmacKey(secret);
	const ok = await crypto.subtle.verify(
		'HMAC',
		key,
		b64UrlToBytes(sig),
		te.encode(`${TOKEN_VERSION}|${visitorId}|${exp}`)
	);
	return ok ? { visitorId, expiresAt: Number(exp) } : null;
}

/** 从请求 Cookie 中读取令牌（无 Cookie 返回 null） */
export function readCookieToken(request: Request): string | null {
	const header = request.headers.get('cookie');
	if (!header) return null;
	for (const part of header.split(';')) {
		const idx = part.indexOf('=');
		if (idx === -1) continue;
		if (part.slice(0, idx).trim() === COOKIE_NAME) return part.slice(idx + 1).trim();
	}
	return null;
}

/** 解析请求中的有效身份会话（含过期时间，供滑动续期判断）：无效/缺失返回 null */
export async function resolveVisitorSession(
	request: Request,
	secret: string | undefined
): Promise<VerifiedToken | null> {
	if (!secret) return null;
	const token = readCookieToken(request);
	if (!token) return null;
	return verifyToken(token, secret);
}

/** 滑动续期判断：剩余寿命 ≤ 总寿命的 1/3 时返回 true（仅在验签通过后调用） */
export function shouldRenew(expiresAt: number, now: number = Math.floor(Date.now() / 1000)): boolean {
	return expiresAt - now <= RENEWAL_THRESHOLD;
}

/** Set-Cookie 头 */
export function cookieHeader(token: string): string {
	return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${TTL_SECONDS}`;
}
