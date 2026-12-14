import { readdir } from 'node:fs/promises';
import { root } from 'astro:config/server';
import type { APIRoute } from 'astro';
import { thumbnail } from '@/lib/card-visual/thumbnail';

const covers = new URL('public/visual/cards/', root);

export async function getStaticPaths() {
  const files = await readdir(covers, { recursive: true });
  return files
    .filter(file => file.endsWith('.webp'))
    .map(file => ({ params: { path: file.replaceAll('\\', '/') }, props: { file } }));
}

export const GET: APIRoute = ({ props }) => thumbnail(new URL(props['file'], covers));
