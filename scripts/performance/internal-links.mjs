import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import sanitizeHtml from 'sanitize-html';

export async function checkInternalLinks(root, drafts = new Set()) {
  const origin = 'https://petepittawat.dev';
  const files = new Set(await readdir(root, { recursive: true }));
  const routes = new Map();
  const refs = [];
  for (const file of files) {
    const details = file.startsWith('_astro/details-') && file.endsWith('.json');
    if (!details && !file.endsWith('.html')) continue;
    const url = '/' + file.replace(/index\.html$/, '');
    const ids = new Set();
    if (!details) routes.set(url, ids);
    const text = await readFile(join(root, file), 'utf8');
    sanitizeHtml(details ? JSON.parse(text) : text, {
      onOpenTag(tag, attrs) {
        if (attrs.id) {
          assert(!ids.has(attrs.id), url + ' duplicate id ' + attrs.id);
          ids.add(attrs.id);
        }
        for (const name of ['href', 'src', 'data-locale-url', 'data-details-src'])
          if (attrs[name]) refs.push([url, attrs[name]]);
        if (tag === 'meta' && attrs.property === 'og:image') refs.push([url, attrs.content]);
      },
    });
  }
  for (const [page, href] of refs) {
    const target = new URL(href, origin + page);
    if (target.origin !== origin) continue;
    const path = decodeURIComponent(target.pathname);
    const route = path.replace(/index\.html$/, '').replace(/\/?$/, '/');
    assert(page === route || !drafts.has(route), page + ' links to draft ' + href);
    const ids = routes.get(path) ?? routes.get(path + '/');
    const message = page + ' links to ' + href;
    if (!ids) {
      assert(files.has(path.slice(1)), message);
      continue;
    }
    const hash = decodeURIComponent(target.hash.slice(1));
    if (hash && hash.toLowerCase() !== 'top') assert(ids.has(hash), message);
  }
  return routes.size;
}
