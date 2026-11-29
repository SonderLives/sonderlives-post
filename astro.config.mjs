// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://sonderlives.why.vin',
	integrations: [mdx(), sitemap()],
	// 关闭开发工具条（底部黑色胶囊），需要调试时删掉这行即可恢复
	devToolbar: {
		enabled: false,
	},
	markdown: {
		shikiConfig: {
			theme: 'github-light',
		},
	},
});
