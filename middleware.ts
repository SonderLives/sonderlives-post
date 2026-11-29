/**
 * 站点域名归一：www → apex 永久重定向（308）。
 *
 * 目的：www.sonderlives.why.vin 与 sonderlives.why.vin 是两个 Cookie 域，
 * 匿名身份（点赞状态）会按域名分裂；统一到 apex 后身份与计数随之归一，
 * SEO 权重也收敛到主域名（astro.config 的 site 即 apex）。
 *
 * 行为：仅拦截 Host 为 www.sonderlives.why.vin 的请求，308 永久重定向到
 * apex 同路径（308 保留方法与请求体，/api/* 的 POST 也能正确跳转）；
 * 其余域名（apex 本尊）直接放行。不配置 matcher = 默认匹配所有路由。
 *
 * 平台规范：项目根 middleware.ts，导出 middleware 函数（官方 Middleware 文档）。
 */

const CANONICAL_HOST = 'sonderlives.why.vin';
const WWW_HOST = `www.${CANONICAL_HOST}`;

interface MiddlewareContext {
	request: Request;
	next: (options?: { headers?: Record<string, string> }) => Promise<Response>;
	redirect: (url: string, status?: number) => Response;
	rewrite: (url: string) => Response;
	geo: unknown;
	clientIp: string;
}

export function middleware(context: MiddlewareContext): Response | Promise<Response> {
	const { request, next } = context;
	const host = (request.headers.get('host') ?? '').toLowerCase();
	if (host !== WWW_HOST) return next();

	const url = new URL(request.url);
	const target = `https://${CANONICAL_HOST}${url.pathname}${url.search}`;
	return new Response(null, { status: 308, headers: { location: target } });
}
