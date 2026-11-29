/**
 * Blob 实现（当前生效）。
 *
 * 平台事实（官方文档 + SDK 类型定义 + PoC 实测）：
 * - @edgeone/pages-blob 仅支持 Cloud Functions（Node.js）运行时。
 * - getStore({ name, consistency: "strong" })：全实例强一致，SDK 类型注释明示
 *   "uses the no-cache domain, guarantees read-after-write"，
 *   无 KV 式 60s 边缘缓存陈旧窗口。铁律：所有读写路径一律 strong。
 * - 命名空间由 SDK 首次访问自动创建，无需控制台开通审批。
 * - 条件写入：SDK 类型定义明示 onlyIfNew "@deprecated Not supported: the underlying
 *   storage does not enforce this condition"，PoC 实测同样确认（两次条件写后者覆盖）。
 *   因此本实现使用普通覆盖写：每记录独立 key + 确定性 value，覆盖写天然幂等。
 * - delete 对不存在的 key 不报错；list 默认自动聚合分页。
 *
 * 数据模型（"one file per record"，并发安全）：
 * - Key: like/{slug}/{visitor_id}.json（每身份每文章一条记录，天然去重）
 * - 无共享计数器，countLikes 由 list 前缀统计，可重建。
 */

import { getStore, type Store, type StoreOptions } from '@edgeone/pages-blob';
import type { FunctionContext, LikeRecord, LikeStore } from './types.js';

const PREFIX = 'like';

/**
 * SDK 类型将 projectId/token 标为必填（面向外部 token 访问模式），
 * 在 Makers Functions 内运行时自动鉴权、无需两者，官方示例即 { name, consistency } 形式。
 * 在此单点断言收窄，其余代码保持类型严格。
 */
type InFunctionStoreOptions = { name: string; consistency?: 'eventual' | 'strong' };
export function getStoreInFunction(options: InFunctionStoreOptions): Store {
	return getStore(options as StoreOptions);
}

/** LIKE_ENV=prod → 生产命名空间；其余（含未设置）一律视为开发，防本地调试污染生产数据 */
function storeName(env: FunctionContext['env']): 'blog-likes' | 'blog-likes-dev' {
	return env.LIKE_ENV === 'prod' ? 'blog-likes' : 'blog-likes-dev';
}

export class BlobLikeStore implements LikeStore {
	/** @type {Store} */
	readonly #store: Store;

	constructor(env: FunctionContext['env']) {
		this.#store = getStoreInFunction({ name: storeName(env), consistency: 'strong' });
	}

	#key(slug: string, visitorId: string): string {
		return `${PREFIX}/${slug}/${visitorId}.json`;
	}

	async getLike(slug: string, visitorId: string): Promise<LikeRecord | null> {
		return this.#store.get(this.#key(slug, visitorId), { type: 'json' });
	}

	async putLike(record: LikeRecord): Promise<void> {
		await this.#store.setJSON(this.#key(record.article_slug, record.visitor_id), record);
	}

	async deleteLike(slug: string, visitorId: string): Promise<void> {
		await this.#store.delete(this.#key(slug, visitorId));
	}

	async countLikes(slug: string): Promise<number> {
		const { blobs } = await this.#store.list({ prefix: `${PREFIX}/${slug}/` });
		return blobs.length;
	}
}
