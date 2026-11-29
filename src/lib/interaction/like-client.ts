/**
 * 点赞 API 客户端。
 * 状态原则：一切以服务端为准——加载时查询、操作后以响应渲染；
 * 不在 localStorage 中保存真实点赞状态（匿名身份由服务端 HttpOnly Cookie 管理）。
 */

export interface LikeState {
	count: number;
	liked: boolean;
}

export class LikeApiError extends Error {
	readonly code: string;
	readonly status: number;

	constructor(code: string, message: string, status: number) {
		super(message);
		this.name = 'LikeApiError';
		this.code = code;
		this.status = status;
	}
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
	const res = await fetch(url, { credentials: 'same-origin', ...init });
	const body = (await res.json().catch(() => null)) as
		| { success: boolean; data?: T; error?: { code: string; message: string } }
		| null;
	if (!res.ok || !body?.success) {
		throw new LikeApiError(
			body?.error?.code ?? 'UNKNOWN',
			body?.error?.message ?? `HTTP ${res.status}`,
			res.status
		);
	}
	return body.data as T;
}

/** 查询点赞数量与当前访客状态（无匿名身份时 liked=false，不签发身份） */
export function fetchLike(slug: string): Promise<LikeState> {
	return request<LikeState>(`/api/likes/${encodeURIComponent(slug)}`);
}

/** 初始化或获取匿名身份（仅在首次点击点赞收到 NO_IDENTITY 时按需调用） */
export function ensureSession(): Promise<{ created: boolean }> {
	return request<{ created: boolean }>('/api/session');
}

/**
 * Toggle 点赞。未持有身份时自动走一次 /api/session 再重试一次；
 * 其他失败不自动重试——由 UI 恢复服务端确认状态，避免幂等翻转。
 */
export async function toggleLike(slug: string): Promise<LikeState> {
	const url = `/api/likes/${encodeURIComponent(slug)}`;
	try {
		return await request<LikeState>(url, { method: 'POST' });
	} catch (e) {
		if (e instanceof LikeApiError && e.code === 'NO_IDENTITY') {
			await ensureSession();
			return request<LikeState>(url, { method: 'POST' });
		}
		throw e;
	}
}
