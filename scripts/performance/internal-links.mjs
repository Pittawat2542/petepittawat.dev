import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import sanitizeHtml from 'sanitize-html';
import { SITE_CONFIG } from '../../src/lib/constants.ts';

function safeDecode(value, context) {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Malformed URI component in ${context}: ${value} (${message})`, {
      cause: error,
    });
  }
}

export async function checkInternalLinks(root, drafts = new Set()) {
  const origin = SITE_CONFIG.url;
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
        for (const name of ['href', 'src', 'data-locale-url', 'data-details-src']) {
          const val = attrs[name]?.trim();
          if (val) refs.push([url, val]);
        }
        if (tag === 'meta' && attrs.property === 'og:image' && attrs.content?.trim()) {
          refs.push([url, attrs.content.trim()]);
        }
      },
    });
  }
  for (const [page, href] of refs) {
    let target;
    try {
      target = new URL(href, origin + page);
    } catch {
      assert.fail(`${page} has invalid URL reference ${href}`);
    }
    if (target.origin !== origin) continue;
    const path = safeDecode(target.pathname, `${page} -> ${href}`);
    const route = path.replace(/index\.html$/, '').replace(/\/?$/, '/');
    assert(page === route || !drafts.has(route), page + ' links to draft ' + href);
    const ids = routes.get(path) ?? routes.get(path + '/');
    const message = page + ' links to ' + href;
    if (!ids) {
      assert(files.has(path.slice(1)), message);
      continue;
    }
    const hash = safeDecode(target.hash.slice(1), `${page} -> ${href}`);
    if (hash && hash.toLowerCase() !== 'top') assert(ids.has(hash), message);
  }
  return routes.size;
}
