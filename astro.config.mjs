import { rm } from 'node:fs/promises';
import { draftPaths } from './scripts/blog-drafts.mjs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import robotsTxt from 'astro-robots-txt';
import sitemap from '@astrojs/sitemap';
import { finalizeListingAssets } from './scripts/finalize-listing-assets.mjs';
import tailwindcss from '@tailwindcss/vite';

let drafts = new Set();

// https://astro.build/config
export default defineConfig({
	site: 'https://petepittawat.dev',
	integrations: [
		mdx(),
		{
			name: 'finalize-site',
			hooks: {
				'astro:build:done': async ({ dir }) => {
					// Image generation caches enumerate every article, including drafts.
					await rm(new URL('og/manifest.json', dir), { force: true });
					await rm(new URL('visual/cards/manifest.json', dir), { force: true });
					await finalizeListingAssets(dir);
					drafts = await draftPaths();
				},
			},
		},
		sitemap({
			filter: page => {
				const { pathname } = new URL(page);
				return !pathname.startsWith('/listing-assets/') && !drafts.has(decodeURI(pathname));
			},
			changefreq: 'weekly',
			priority: 0.7,
			lastmod: new Date(),
		}),
		react(),
		robotsTxt({
			sitemap: 'https://petepittawat.dev/sitemap-index.xml',
		}),
	],
	compressHTML: true,
	build: {
		format: 'directory', // Use directory format for GitHub Pages compatibility
		concurrency: 4, // Parallel builds for better performance
	},
	output: 'static',
	image: {
		service: {
			entrypoint: 'astro/assets/services/sharp',
			config: {
				limitInputPixels: false,
			},
		},
		remotePatterns: [{ protocol: 'https' }],
		formats: ['avif', 'webp', 'svg'],
		quality: 80,
	},
	vite: {
		plugins: [tailwindcss()],
		build: {
			reportCompressedSize: false, // Disable for faster builds
		},
		optimizeDeps: {
			include: ['react', 'react-dom', 'lucide-react'],
		},
	},
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'github-dark' },
			defaultColor: 'dark',
			wrap: true,
		},
	},
	security: {
		checkOrigin: true,
	},
});
