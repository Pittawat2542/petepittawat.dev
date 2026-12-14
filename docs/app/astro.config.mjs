import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { URL, fileURLToPath } from 'node:url';

export default defineConfig({
  redirects: {
    '/th': '/screens/home/',
    '/tags/philosophy': '/screens/topic/',
    '/tags/agents': '/screens/topic/',
    '/tags/workflow': '/screens/topic/',
    '/blog/ai-collaborator/': '/screens/article/',
    '/blog/the-silicon-mind/': '/screens/article/',
    '/th/blog/ai-collaborator/': '/screens/thai/',
    '/th/blog/the-silicon-mind/': '/screens/thai/',
    '/th/blog/agentic-workflows/': '/screens/external/',
    '/blog': '/screens/blog/',
    '/tags/ai': '/screens/topic/',
    '/blog/the-common-language-of-knowledge/': '/screens/article/',
    '/th/blog/the-common-language-of-knowledge/': '/screens/thai/',
  },
  integrations: [mdx(), react()],
  server: { host: '127.0.0.1', port: 4322 },
  devToolbar: { enabled: false },
  vite: { plugins:[tailwindcss()], resolve: { alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) } }, server: { fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } } },
});
