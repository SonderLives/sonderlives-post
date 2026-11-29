/**
 * LikeStore —— 点赞存储适配器接口（工厂）。
 *
 * 设计目标：业务逻辑（handlers）只依赖 LikeStore 接口（见 types.ts），
 * 不直接接触 Blob/KV SDK，通过环境变量 LIKE_STORE 切换底层实现，
 * 便于将来从 Blob 切回 KV。
 *
 * ── 接口契约（所有实现必须遵守）─────────────────────────────
 * getLike(slug, visitorId)          → Promise<LikeRecord | null>
 *     记录不存在返回 null；存在返回 { article_slug, visitor_id, created_at }
 * putLike(record)                   → Promise<void>
 *     写入点赞记录。幂等：同一 (slug, visitorId) 重复写入值相同。
 *     平台无原子条件写（Blob 实测 onlyIfNew 无效；KV 无事务），
 *     正确性由"每记录独立 key + 幂等写 + 业务层写后核验"保证。
 * deleteLike(slug, visitorId)       → Promise<void>
 *     删除点赞记录。key 不存在时必须静默成功（取消点赞幂等）。
 * countLikes(slug)                  → Promise<number>
 *     该文章当前有效点赞记录数。不允许共享计数器读改写；
 *     以记录集合推导（list 前缀统计），可随时重建。
 * ────────────────────────────────────────────────────────
 *
 * 运行时约束（官方文档核实）：
 * - Blob（@edgeone/pages-blob，强一致）：仅 Cloud Functions（Node.js）可用。
 * - KV（控制台绑定全局变量）：仅 Edge Functions 可用，最终一致（跨节点 ≤60s）。
 *   切换 KV 的迁移步骤见 docs/like-system.md（阶段五交付物）。
 */

import { BlobLikeStore } from './like-store-blob.js';
import type { FunctionContext, LikeStore } from './types.js';

/**
 * 存储工厂。env 为 context.env（Makers 环境变量）。
 * - LIKE_STORE=blob（默认）
 * - LIKE_STORE=kv：预留。KV 仅在 Edge Functions 运行时可用，
 *   在 Cloud Functions 中请求 KV 实现将直接抛错（fail fast）。
 */
export function createStore(env: FunctionContext['env']): LikeStore {
	const kind = env.LIKE_STORE || 'blob';
	if (kind === 'blob') return new BlobLikeStore(env);
	throw new Error(
		`LIKE_STORE=${kind} 在当前运行时不可用：KV 仅支持 Edge Functions。` +
			`如需切换，请按 docs/like-system.md 的迁移步骤将 API 移入 edge-functions/。`
	);
}
