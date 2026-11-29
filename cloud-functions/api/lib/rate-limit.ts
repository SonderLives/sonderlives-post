/**
 * 进程内滑动窗口限流（尽力而为）。
 *
 * 平台事实与限制（如实声明）：
 * - Makers 云函数按请求弹性扩缩，可能存在多个实例；本限流只作用于单实例内存，
 *   不构成全局精确限流（平台未提供函数级全局限流 API）。
 * - 实例冷启动/回收会重置计数（本地 dev 实测函数上下文按请求回收，
 *   限流端到端行为需在阶段五生产环境验证；算法正确性由单元测试保证）。
 * - 作用：抑制误触连点、脚本滥用与单实例层面的请求风暴；有决心的攻击者
 *   可绕过（任务书已接受"不承诺完全防止恶意刷赞"）。
 * - 内存自保护：bucket 数超上限时清理全空桶，防止长期运行内存膨胀。
 */

const MAX_BUCKETS = 10_000;

const buckets = new Map<string, number[]>();

export interface RateLimitResult {
	/** 是否放行 */
	ok: boolean;
	/** 被限流时建议客户端等待的秒数（Retry-After） */
	retryAfterSeconds: number;
}

export function rateLimit(
	key: string,
	limit: number,
	windowMs: number,
	now: number = Date.now()
): RateLimitResult {
	let hits = buckets.get(key);
	if (!hits) {
		hits = [];
		buckets.set(key, hits);
	}

	// 淘汰窗口外的时间戳
	while (hits.length > 0 && now - hits[0] >= windowMs) {
		hits.shift();
	}

	if (hits.length >= limit) {
		const retryAfter = Math.ceil((hits[0] + windowMs - now) / 1000);
		return { ok: false, retryAfterSeconds: Math.max(1, retryAfter) };
	}

	hits.push(now);

	// 内存自保护：bucket 总数超限时，清除窗口内已无记录的桶
	if (buckets.size > MAX_BUCKETS) {
		for (const [k, v] of buckets) {
			const alive = v.filter((t) => now - t < windowMs);
			if (alive.length === 0) buckets.delete(k);
			else buckets.set(k, alive);
		}
	}

	return { ok: true, retryAfterSeconds: 0 };
}

/** 读取正整数形式的限流配置，非法/未设置时用默认值 */
export function envInt(value: string | undefined, fallback: number): number {
	const n = value ? Number(value) : NaN;
	return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}
