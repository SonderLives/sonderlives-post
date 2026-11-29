/**
 * 文章 slug 校验。
 * Astro 内容集合以文件名为 slug（src/content/blog/*.mdx），实际字符集为小写字母/数字/连字符。
 * 非法 slug 一律 400，防止向存储写入垃圾 Key。
 */

export function validateSlug(raw: unknown): string | null {
	if (typeof raw !== 'string') return null;
	if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(raw)) return null;
	// 规范化：合并连续连字符，去掉尾部连字符
	const slug = raw.replace(/-+/g, '-').replace(/-$/, '');
	return slug.length > 0 ? slug : null;
}
