import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { URL, fileURLToPath } from 'node:url';

export default defineConfig({
  integrations: [react()],
  server: { host: '127.0.0.1', port: 4322 },
  devToolbar: { enabled: false },
  vite: { plugins:[tailwindcss()], resolve: { alias: { '@': fileURLToPath(new URL('../../src', import.meta.url)) } }, server: { fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } } },
});
