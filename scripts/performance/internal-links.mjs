import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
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
    const doc = parse(details ? JSON.parse(text) : text);
    for (const el of doc.querySelectorAll('[id]')) {
      const id = el.getAttribute('id');
      if (!id) continue;
      assert(!ids.has(id), url + ' duplicate id ' + id);
      ids.add(id);
    }
    for (const el of doc.querySelectorAll(
      '[href], [src], [data-locale-url], [data-details-src], meta[property="og:image"][content]'
    )) {
      for (const name of ['href', 'src', 'data-locale-url', 'data-details-src']) {
        const val = el.getAttribute(name)?.trim();
        if (val) refs.push([url, val]);
      }
      if (el.rawTagName.toLowerCase() === 'meta' && el.getAttribute('property') === 'og:image') {
        const content = el.getAttribute('content')?.trim();
        if (content) refs.push([url, content]);
      }
    }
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
