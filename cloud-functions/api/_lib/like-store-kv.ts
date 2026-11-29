/**
 * KV 实现（预留适配器，当前未启用）。
 *
 * 平台事实（官方文档核实）：
 * - KV 仅在 Edge Functions 运行时可用；命名空间在控制台绑定项目后，
 *   以全局变量（绑定变量名，如 likes_kv）访问，不在 context.env 上。
 * - 最终一致性：跨节点最长 60s 陈旧；发起写入的节点立即可读自己的写。
 * - 无事务、无原子条件写；list 单页上限 256，需游标分页。
 * - Key 官方限制"仅支持数字、字母及下划线"，≤512B：
 *   故本实现用下划线分隔，并把 slug 中的连字符映射为下划线
 *   （本项目 slug 字符集为 [a-z0-9-]，映射无歧义；真实 slug 存于记录 value）。
 *
 * 启用条件（KV 审批通过后）：
 * 1. 控制台开通 KV、创建命名空间 blog-likes（及 blog-likes-dev）、绑定变量名 likes_kv / likes_kv_dev；
 * 2. 将本目录（_lib）与路由文件复制进 edge-functions/api/；
 * 3. 路由文件以 new KvLikeStore(likes_kv) 注入；
 * 4. 设置 LIKE_STORE=kv。
 *
 * 与 Blob 实现的语义差异（业务逻辑无感知，但验收口径需知悉）：
 * - 读取非强一致：put 后跨节点最长 60s 可能读到旧值（本节点立即一致）。
 * - countLikes 为分页聚合，跨节点短暂偏差自愈，永不因并发丢失更新。
 */

import type { KvNamespace, LikeRecord, LikeStore } from './types.js';

const PREFIX = 'like';

function keyFor(slug: string, visitorId: string): string {
	return `${PREFIX}_${slug.replaceAll('-', '_')}_${visitorId}`;
}

function prefixFor(slug: string): string {
	return `${PREFIX}_${slug.replaceAll('-', '_')}_`;
}

export class KvLikeStore implements LikeStore {
	readonly #kv: KvNamespace;

	/** @param globalKv 控制台绑定的 KV 命名空间全局变量（如 likes_kv） */
	constructor(globalKv: KvNamespace) {
		this.#kv = globalKv;
	}

	async getLike(slug: string, visitorId: string): Promise<LikeRecord | null> {
		return (await this.#kv.get(keyFor(slug, visitorId), { type: 'json' })) as LikeRecord | null;
	}

	async putLike(record: LikeRecord): Promise<void> {
		await this.#kv.put(keyFor(record.article_slug, record.visitor_id), JSON.stringify(record));
	}

	async deleteLike(slug: string, visitorId: string): Promise<void> {
		await this.#kv.delete(keyFor(slug, visitorId));
	}

	async countLikes(slug: string): Promise<number> {
		let count = 0;
		let cursor: string | null = null;
		do {
			const result = await this.#kv.list({ prefix: prefixFor(slug), limit: 256, cursor: cursor ?? undefined });
			count += result.keys.length;
			cursor = result.cursor;
		} while (cursor);
		return count;
	}
}
