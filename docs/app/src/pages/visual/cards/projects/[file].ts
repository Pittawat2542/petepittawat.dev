import { readFile, readdir } from 'node:fs/promises';
import { root } from 'astro:config/server';
import type { APIRoute } from 'astro';

const covers = new URL('../../public/visual/cards/projects/', root);
export async function getStaticPaths() {
  return (await readdir(covers))
    .filter(file => file.endsWith('.webp'))
    .map(file => ({ params: { file }, props: { file } }));
}
export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await readFile(new URL(props.file, covers))), {
    headers: { 'Content-Type': 'image/webp' },
  });
