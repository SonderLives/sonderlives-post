/**
 * 点赞系统共享类型定义。
 * 云函数（Cloud Functions/Node.js）与边缘函数（Edge Functions/V8）通用，
 * 仅依赖 Web 标准 API 类型，便于日后在两种运行时之间整体迁移。
 */

/** 一条点赞事实记录 */
export interface LikeRecord {
	article_slug: string;
	visitor_id: string;
	/** Unix 秒级时间戳 */
	created_at: number;
}

/**
 * Makers Function Handler 的 EventContext（本系统用到的最小子集）。
 * 平台实际传入对象字段更多，结构兼容即可。
 */
export interface FunctionContext {
	request: Request;
	/** 动态路由参数，如 [slug].ts 的 { slug } */
	params: Record<string, string>;
	/** Makers 环境变量（注意：KV 命名空间是全局变量，不在 env 上） */
	env: Record<string, string | undefined>;
	/** 平台注入的客户端 IP（本地调试可能缺失） */
	clientIp?: string;
}

/**
 * LikeStore —— 点赞存储适配器接口。
 *
 * 业务逻辑只依赖本接口，通过 LIKE_STORE 环境变量在实现间切换：
 * - blob（默认，当前生效）：Blob 强一致，Cloud Functions 运行时
 * - kv（预留）：KV 最终一致（≤60s），Edge Functions 运行时
 *
 * 契约（详见 like-store.ts 顶部注释）：
 * getLike → null | record；putLike 幂等写；deleteLike 幂等删；countLikes 以记录集合推导。
 */
export interface LikeStore {
	getLike(slug: string, visitorId: string): Promise<LikeRecord | null>;
	putLike(record: LikeRecord): Promise<void>;
	deleteLike(slug: string, visitorId: string): Promise<void>;
	countLikes(slug: string): Promise<number>;
}

/**
 * KV 命名空间最小类型（官方 KV 文档 API）。
 * 仅在 Edge Functions 运行时由控制台绑定的全局变量注入（如 likes_kv）。
 * 注：官方文档 ListResult.keys 元素为 { key: string }，与技能参考的 { name } 表述不一致，
 * 迁移 KV 时以实测为准（阶段二遗留验证项）。
 */
export interface KvNamespace {
	get(
		key: string,
		options?: { type?: 'text' | 'json' | 'arrayBuffer' | 'stream' }
	): Promise<string | object | ArrayBuffer | ReadableStream | null>;
	put(key: string, value: string | ArrayBuffer | ArrayBufferView | ReadableStream): Promise<void>;
	delete(key: string): Promise<void>;
	list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<{
		complete: boolean;
		cursor: string | null;
		keys: Array<{ key: string }>;
	}>;
}
