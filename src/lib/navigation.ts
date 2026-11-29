// 顶部导航链接与当前页判定（桌面导航与移动导航共用）。
// 前缀判定：文章页归入「文章」，标签详情页归入「标签」，首页只匹配根路径。
export interface NavLink {
	href: string;
	label: string;
	prefixes: string[];
}

export const NAV_LINKS: NavLink[] = [
	{ href: '/', label: '首页', prefixes: ['/'] },
	{ href: '/archives/', label: '文章', prefixes: ['/archives', '/posts'] },
	{ href: '/tags/', label: '标签', prefixes: ['/tags'] },
	{ href: '/about/', label: '关于', prefixes: ['/about'] },
];

export function isCurrentPage(pathname: string, link: NavLink): boolean {
	const path = pathname.replace(/\/+$/, '') || '/';
	return link.prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
