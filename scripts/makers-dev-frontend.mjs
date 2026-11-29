/**
 * EdgeOne makers dev 前端包装器（本地开发专用，构建/部署不经过本文件）。
 *
 * 背景（CLI 实测）：`edgeone makers dev` 启动 devCommand 后只等待约 4 秒
 * 探测前端端口（PORT 环境变量，默认 6699），而 astro dev 在本机冷启动
 * 约 4.4–7 秒，稳定超时导致前端代理被禁用
 * （"Frontend dev server did not become reachable; frontend proxy disabled"）。
 *
 * 方案：本包装器立即占用 fePort 让 CLI 探测成功，随后拉起真正的
 * astro dev（内部端口），并把 HTTP 与 WebSocket（vite HMR）反向代理过去。
 * 通过项目根 edgeone.json 的 devCommand 接入，仅影响本地 dev。
 */

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import http from 'node:http';
import net from 'node:net';

const FE_PORT = Number(process.env.PORT || 6699); // CLI 探测端口
const ASTRO_PORT = 4330; // astro 内部端口（避开常用端口，减少冲突）

const require = createRequire(import.meta.url);
// astro 的 exports map 不导出 ./astro.js，改由 bin 字段解析真实入口
const astroPkg = require('astro/package.json');
const binPath = typeof astroPkg.bin === 'string' ? astroPkg.bin : astroPkg.bin.astro;
const astroBin = require.resolve('astro/package.json').replace(/package\.json$/, binPath);

// ── 1. 立即占用 fePort（CLI 探测只做 TCP 连通性检查）──────────
const server = http.createServer(handleRequest);
server.on('upgrade', handleUpgrade);
server.listen(FE_PORT);
console.log(`[makers-dev-frontend] listening on ${FE_PORT}, launching astro dev on :${ASTRO_PORT} …`);

// ── 2. 拉起 astro dev，等待就绪后放行请求 ─────────────────────
const astro = spawn(
	process.execPath,
	[astroBin, 'dev', '--port', String(ASTRO_PORT), '--host', '127.0.0.1', '--force'],
	{ stdio: 'inherit' }
);
// --force：包装器拥有专属 astro 实例，若残留守护锁（astro dev 的后台实例）则直接替换，
// 避免 "Another astro dev server is already running" 导致包装器自杀、前端代理失联。
astro.on('exit', (code) => {
	console.log(`[makers-dev-frontend] astro exited (${code})`);
	process.exit(code ?? 0);
});

let ready = false;
let readyPromise = null;

function ensureAstroReady(timeoutMs = 30_000) {
	if (ready) return Promise.resolve();
	if (!readyPromise) {
		readyPromise = new Promise((resolve, reject) => {
			const started = Date.now();
			const probe = () => {
				const req = http.get({ host: '127.0.0.1', port: ASTRO_PORT, path: '/', timeout: 1500 }, (res) => {
					res.resume();
					ready = true;
					console.log(`[makers-dev-frontend] astro ready (${Date.now() - started}ms)`);
					resolve();
				});
				req.on('error', retry);
				req.on('timeout', () => {
					req.destroy();
					retry();
				});
			};
			const retry = () => {
				if (Date.now() - started > timeoutMs) reject(new Error('astro dev 启动超时'));
				else setTimeout(probe, 250);
			};
			probe();
		});
	}
	return readyPromise;
}

// ── 3. HTTP 反向代理 ──────────────────────────────────────────
function handleRequest(req, res) {
	ensureAstroReady().then(
		() => {
			const upstream = http.request(
				{ host: '127.0.0.1', port: ASTRO_PORT, path: req.url, method: req.method, headers: req.headers },
				(r) => {
					res.writeHead(r.statusCode ?? 502, r.headers);
					r.pipe(res);
				}
			);
			upstream.on('error', () => {
				if (!res.headersSent) res.writeHead(502);
				res.end('astro dev unavailable');
			});
			req.pipe(upstream);
		},
		(e) => {
			res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
			res.end(String(e?.message || e));
		}
	);
}

// ── 4. WebSocket 隧道（vite HMR）─────────────────────────────
function handleUpgrade(req, socket, head) {
	ensureAstroReady().then(
		() => {
			const upstream = net.connect(ASTRO_PORT, '127.0.0.1', () => {
				const lines = [`${req.method} ${req.url} HTTP/1.1`];
				for (const [k, v] of Object.entries(req.headers)) {
					lines.push(`${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
				}
				upstream.write(lines.join('\r\n') + '\r\n\r\n');
				if (head?.length) upstream.write(head);
				socket.write('HTTP/1.1 101 Switching Protocols\r\n\r\n');
				upstream.pipe(socket);
				socket.pipe(upstream);
			});
			upstream.on('error', () => socket.destroy());
			socket.on('error', () => upstream.destroy());
		},
		() => socket.destroy()
	);
}

// ── 5. 退出时带走 astro ───────────────────────────────────────
function cleanup() {
	astro?.kill();
}
process.on('SIGINT', () => {
	cleanup();
	process.exit(0);
});
process.on('SIGTERM', () => {
	cleanup();
	process.exit(0);
});
process.on('exit', cleanup);
