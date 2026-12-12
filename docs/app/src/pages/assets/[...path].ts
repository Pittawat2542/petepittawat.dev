// Only publish assets used by the isolated reference frames.
import { readFile, readdir } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { root } from 'astro:config/server';
const docs = new URL('../', root);
export async function getStaticPaths() {
  const captures = await readdir(new URL('screen-previews/', docs));
  const paths = [
    ...captures.filter(f => f.endsWith('.jpg')).map(f => 'screen-previews/' + f),
    'brand/pete-icon.svg',
    'brand/pete-mark.svg',
    'brand/fonts.css',
    'brand/palette.css',
    'brand/identity.js',
    'brand/motion.js',
    'src/styles/tokens.css',
    'src/styles/brand.css',
    'src/scripts/browline.js',
    'src/assets/images/profile.jpg',
    ...[
      'public/visual/cards/blog/agentic-workflows.webp',
      'public/visual/cards/blog/the-common-language-of-knowledge.webp',
      'public/visual/cards/talks/2026-06-18-research-capability-as-the-foundation-of-sovereign-al.webp',
      'public/visual/cards/publications/2026-when-a-kindergartener-solves-calculus-measuring-capability-leakage-in-role-prompted-reasoning-models.webp',
      'public/visual/cards/projects/2026-typhoon-si-med-thinking-4b.webp',
    ].flatMap(file => [file, file.replace(/\.webp$/, '.light.webp')]),
    ...['agentic-workflows', 'the-common-language-of-knowledge'].map(
      name => 'src/content/blog/' + name + '/cover.png'
    ),
  ];
  return paths.map(path => ({ params: { path }, props: { path } }));
}
const types: Record<string, string> = {
  css: 'text/css',
  js: 'text/javascript',
  svg: 'image/svg+xml',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  png: 'image/png',
};
export const GET: APIRoute = async ({ props: { path } }) => {
  const file = new URL(/^(src|public)\//.test(path) ? '../' + path : path, docs);
  return new Response(new Uint8Array(await readFile(file)), {
    headers: { 'Content-Type': types[path.split('.').pop()] ?? 'application/octet-stream' },
  });
};
