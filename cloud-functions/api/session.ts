/**
 * GET /api/session —— 匿名身份管理。
 * 已有有效身份时不重复签发；无身份时生成 visitor_id 并下发 HttpOnly 签名 Cookie。
 */

import { handleSession } from './lib/handlers.js';
import { errorResponse } from './lib/http.js';
import type { FunctionContext } from './lib/types.js';

export async function onRequest(ctx: FunctionContext): Promise<Response> {
	try {
		return await handleSession(ctx);
	} catch (e) {
		console.error('[likes] session failed:', e);
		return errorResponse('INTERNAL', '服务内部错误', 500);
	}
}
