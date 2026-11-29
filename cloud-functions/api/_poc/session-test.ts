/**
 * PoC 匿名身份验证（阶段二验证用，正式开发完成后删除）。
 * GET /api/_poc/session-test
 *   无 Cookie → 签发 HttpOnly/Secure/SameSite=Lax Cookie；
 *   有有效 Cookie → 不重复签发，返回既有身份。
 * GET /api/_poc/session-test?verify=<token>
 *   直接校验令牌（用于验证伪造/篡改签名被拒绝）。
 * 注：正式接口不回显 visitor_id，此处回显仅为可测试性。
 */

import { jsonResponse, errorResponse } from '../_lib/http.js';
import { newVisitorId, signToken, verifyToken, resolveVisitorId, cookieHeader } from '../_lib/identity.js';
import type { FunctionContext } from '../_lib/types.js';

export async function onRequest(context: FunctionContext): Promise<Response> {
	const { request, env } = context;
	const secret = env.LIKE_SECRET;
	if (!secret) return errorResponse('NO_SECRET', 'LIKE_SECRET 未配置', 500);

	// 令牌校验探针
	const candidate = new URL(request.url).searchParams.get('verify');
	if (candidate) {
		const vid = await verifyToken(candidate, secret);
		return jsonResponse({ success: true, data: { valid: vid !== null, visitor_id: vid } });
	}

	// 已有有效身份：不重复签发
	const existing = await resolveVisitorId(request, secret);
	if (existing) {
		return jsonResponse({ success: true, data: { created: false, visitor_id: existing } });
	}

	// 无有效身份：签发新身份
	const visitorId = newVisitorId();
	const token = await signToken(visitorId, secret);
	return jsonResponse(
		{ success: true, data: { created: true, visitor_id: visitorId } },
		{ headers: { 'set-cookie': cookieHeader(token) } }
	);
}
