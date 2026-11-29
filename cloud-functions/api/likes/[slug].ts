/**
 * /api/likes/:slug —— 点赞查询与 Toggle。
 * GET ：查询点赞数量与当前访客状态（无身份时 liked=false，不签发身份）。
 * POST ：根据服务端当前记录执行点赞/取消点赞（Toggle），返回切换后最终状态。
 */

import { handleGetLikes, handleToggleLike } from '../lib/handlers.js';
import { errorResponse } from '../lib/http.js';
import type { FunctionContext } from '../lib/types.js';

function internalError(scope: string, e: unknown): Response {
	console.error(`[likes] ${scope} failed:`, e);
	return errorResponse('INTERNAL', '服务内部错误', 500);
}

export async function onRequestGet(ctx: FunctionContext): Promise<Response> {
	try {
		return await handleGetLikes(ctx);
	} catch (e) {
		return internalError('get-likes', e);
	}
}

export async function onRequestPost(ctx: FunctionContext): Promise<Response> {
	try {
		return await handleToggleLike(ctx);
	} catch (e) {
		return internalError('toggle-like', e);
	}
}
