import { glob, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getBlogPostPath } from '../src/lib/blog-translations.ts';
import { readArticle } from './frontmatter.ts';

// Astro's content collection isn't available to sitemap integrations or build audits.
export async function draftPaths(root = 'src/content/blog') {
  const paths = new Set();
  for await (const file of glob('**/*.{md,mdx}', { cwd: root })) {
    const { data } = readArticle(await readFile(join(root, file), 'utf8'));
    if (data.draft === true) paths.add(getBlogPostPath({ data }));
  }
  return paths;
}
