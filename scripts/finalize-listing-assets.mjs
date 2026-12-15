import { createHash } from 'node:crypto';
import { access, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOG_FRAGMENT_DIR } from '../src/lib/constants.ts';

async function pathExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

// Dialog bodies are inert until opened. Keep the title and accent with the card
// and publish just the rendered body as an immutable asset, like Astro chunks.
async function splitDetails(root, route) {
  const path = join(root, route, 'index.html');
  const html = await readFile(path, 'utf8');
  const assets = new Map();
  const page = html.replace(
    /<template\b([^>]*\bdata-details-template\b[^>]*)>([\s\S]*?)<\/template>/g,
    (match, attrs, body) => {
      if (/\bdata-details-src\b/.test(attrs)) return match;
      if (!body || body.includes('<template')) throw Error('Unexpected details markup in ' + route);
      const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
      const name = 'details-' + hash + '.json';
      assets.set(name, JSON.stringify(body));
      return '<template' + attrs + ' data-details-src="/_astro/' + name + '"></template>';
    }
  );
  if (!assets.size && !html.includes('data-details-src="/_astro/')) {
    throw Error('Missing details templates in ' + route);
  }
  if (assets.size) {
    await Promise.all(
      Array.from(assets, ([name, data]) => writeFile(join(root, '_astro', name), data))
    );
    await writeFile(path, page);
  }
}

/** Hash the rendered HTML, including image URLs and markup, before deployment. */
export async function finalizeListingAssets(directory) {
  const root = fileURLToPath(directory);
  const fragmentRoot = join(root, BLOG_FRAGMENT_DIR);
  const thFragmentPath = `/${BLOG_FRAGMENT_DIR}/th/`;
  const source = join(fragmentRoot, 'th');
  if (await pathExists(source)) {
    const html = await readFile(join(source, 'index.html'));
    const hash = createHash('sha256').update(html).digest('hex').slice(0, 16);
    const name = `th-${hash}`;
    const target = join(fragmentRoot, name);
    if (!(await pathExists(target))) {
      await rename(source, target);
    }
    async function rewrite(dir) {
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) await rewrite(path);
        else if (entry.name.endsWith('.html')) {
          const text = await readFile(path, 'utf8');
          if (text.includes(thFragmentPath)) {
            await writeFile(
              path,
              text.replaceAll(thFragmentPath, `/${BLOG_FRAGMENT_DIR}/${name}/`)
            );
          }
        }
      }
    }
    await rewrite(root);
  }
  for (const route of ['publications', 'projects', 'talks']) await splitDetails(root, route);
}
