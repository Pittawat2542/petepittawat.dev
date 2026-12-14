import { createHash } from 'node:crypto';
import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Dialog bodies are inert until opened. Keep the title and accent with the card
// and publish just the rendered body as an immutable asset, like Astro chunks.
async function splitDetails(root, route) {
  const path = join(root, route, 'index.html');
  const html = await readFile(path, 'utf8');
  const assets = new Map();
  const page = html.replace(
    /<template (data-details-template\b[^>]*)>([\s\S]*?)<\/template>/g,
    (_, attrs, body) => {
      if (!body || body.includes('<template')) throw Error('Unexpected details markup in ' + route);
      const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
      const name = 'details-' + hash + '.json';
      assets.set(name, JSON.stringify(body));
      return '<template ' + attrs + ' data-details-src="/_astro/' + name + '"></template>';
    }
  );
  if (!assets.size) throw Error('Missing details templates in ' + route);
  await Promise.all(
    Array.from(assets, ([name, data]) => writeFile(join(root, '_astro', name), data))
  );
  await writeFile(path, page);
}

/** Hash the rendered HTML, including image URLs and markup, before deployment. */
export async function finalizeListingAssets(directory) {
  const root = fileURLToPath(directory);
  const source = join(root, 'listing-assets/blog/th');
  const html = await readFile(join(source, 'index.html'));
  const hash = createHash('sha256').update(html).digest('hex').slice(0, 16);
  const name = `th-${hash}`;
  await rename(source, join(root, 'listing-assets/blog', name));
  async function rewrite(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await rewrite(path);
      else if (entry.name.endsWith('.html')) {
        const text = await readFile(path, 'utf8');
        if (text.includes('/listing-assets/blog/th/'))
          await writeFile(
            path,
            text.replaceAll('/listing-assets/blog/th/', `/listing-assets/blog/${name}/`)
          );
      }
    }
  }
  await rewrite(root);
  for (const route of ['publications', 'projects', 'talks']) await splitDetails(root, route);
}
