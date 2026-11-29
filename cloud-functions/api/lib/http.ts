/**
 * HTTP 响应工具。
 * 仅使用 Web 标准 API，Cloud Functions 与 Edge Functions 双运行时可移植。
 */

/**
 * 统一 JSON 响应。API 一律 no-store，避免任何中间层缓存个性化数据。
 */
export function jsonResponse(
	data: unknown,
	{ status = 200, headers = {} }: { status?: number; headers?: Record<string, string> } = {}
): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
			...headers,
		},
	});
}

/**
 * 统一错误结构：{ success: false, error: { code, message } }
 */
export function errorResponse(
	code: string,
	message: string,
	status: number,
	headers: Record<string, string> = {}
): Response {
	return jsonResponse({ success: false, error: { code, message } }, { status, headers });
}
