/**
 * PoC 存储诊断（阶段二验证用，正式开发完成后删除）。
 * GET /api/_poc/store-test
 * 逐项验证 Blob 关键行为：读写回环、list 计数、条件写语义、Key 字符集、删除幂等。
 */

import { jsonResponse } from '../_lib/http.js';
import { BlobLikeStore } from '../_lib/like-store-blob.js';
import type { FunctionContext, LikeRecord } from '../_lib/types.js';
import { getStoreInFunction } from '../_lib/like-store-blob.js';

export async function onRequestGet(context: FunctionContext): Promise<Response> {
	const { env } = context;
	const results: Record<string, unknown> = {};
	const started = Date.now();

	// 与正式实现同一套命名空间选择逻辑：非 prod 一律走 dev，防污染
	const name = env.LIKE_ENV === 'prod' ? 'blog-likes' : 'blog-likes-dev';
	const store = getStoreInFunction({ name, consistency: 'strong' });
	results.store = name;
	results.node = process.version;

	const slug = 'build-blog-with-astro';
	const vid = '0123456789abcdef0123456789abcdef';
	const key = `like/${slug}/${vid}.json`;
	const record: LikeRecord = {
		article_slug: slug,
		visitor_id: vid,
		created_at: Math.floor(Date.now() / 1000),
	};

	try {
		// 1. 写入 + 强一致读回
		await store.setJSON(key, record);
		results.roundtrip = await store.get(key, { type: 'json' });

		// 2. list 前缀计数
		results.listCount = (await store.list({ prefix: `like/${slug}/` })).blobs.length;

		// 3. 条件写语义探测：SDK 类型明示 onlyIfNew 不生效，实测留档
		const probe = `_poc/only-if-new/${started}.json`;
		await store.setJSON(probe, { v: 'first' }, { onlyIfNew: true });
		await store.setJSON(probe, { v: 'second' }, { onlyIfNew: true });
		const probeValue = await store.get(probe, { type: 'json' }) as { v: string } | null;
		results.onlyIfNew = {
			value: probeValue,
			supported: probeValue?.v === 'first',
			note: probeValue?.v === 'first' ? '条件写生效' : '选项被忽略：退化为覆盖写（与 SDK 类型注释一致）',
		};
		await store.delete(probe);

		// 4. Key 字符集探测：冒号/连字符（KV 官方限制仅字母数字下划线，Blob 实测）
		const charsetKey = `_poc/charset/a:b-c_${started}.json`;
		try {
			await store.setJSON(charsetKey, { ok: true });
			results.charsetColonHyphen = 'ok';
		} catch (e) {
			results.charsetColonHyphen = `rejected: ${e instanceof Error ? e.message : String(e)}`;
		} finally {
			await store.delete(charsetKey);
		}

		// 5. 删除 + 读回（应为 null；对不存在 key 再次删除应静默成功）
		await store.delete(key);
		results.afterDelete = (await store.get(key, { type: 'json' })) === null ? 'null' : 'NOT NULL';
		await store.delete(key);
		results.deleteIdempotent = 'ok';

		// 6. 适配器接口层回环
		const adapter = new BlobLikeStore(env);
		await adapter.putLike(record);
		const viaAdapter = await adapter.getLike(slug, vid);
		results.adapter = viaAdapter?.visitor_id === vid ? 'ok' : viaAdapter;
		results.adapterCount = await adapter.countLikes(slug);
		await adapter.deleteLike(slug, vid);
		results.adapterCountAfterDelete = await adapter.countLikes(slug);

		results.elapsedMs = Date.now() - started;
		return jsonResponse({ success: true, data: results });
	} catch (e) {
		return jsonResponse(
			{
				success: false,
				error: { code: 'STORE_TEST_FAILED', message: e instanceof Error ? e.stack : String(e) },
				partial: results,
			},
			{ status: 500 }
		);
	}
}
