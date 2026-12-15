import { readBrandColor } from '../../src/lib/brand-color.ts';
import { draftPaths } from '../blog-drafts.mjs';
import { checkInternalLinks } from './internal-links.mjs';
import assert from 'node:assert/strict';
import { blogCardSources } from '../asset-manifest.ts';
import { getCardVisualPath } from '../../src/lib/card-visual/index.ts';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { validateRss, validateSearchAnchors } from './validate-build-content.mjs';

const root = resolve(process.argv[2] ?? 'dist');
const blue = readBrandColor(
  await readFile(new URL('../../src/styles/brand.css', import.meta.url), 'utf8')
);
const manifest = JSON.parse(await readFile(join(root, 'site.webmanifest'), 'utf8'));
assert.equal(manifest.theme_color, blue);
assert.equal(manifest.background_color, blue);
assert.ok(
  (await readFile(join(root, 'browserconfig.xml'), 'utf8')).includes(
    `<TileColor>${blue}</TileColor>`
  )
);
const home = await readFile(join(root, 'index.html'), 'utf8');
for (const name of ['theme-color', 'msapplication-TileColor']) {
  assert.ok(home.includes(`name="${name}" content="${blue}"`), name);
}
const routes = ['blog', 'projects', 'publications', 'talks', 'tags/ai'];
const report = [];
const coverReport = [];
const routeHtml = new Map();
const attribute = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
async function graph(path, found = new Map()) {
  if (found.has(path)) return found;
  const bytes = await readFile(path);
  found.set(path, bytes);
  const code = bytes.toString();
  const imports =
    /\b(?:import\s*(?:[\w$*{][^;]*?\s*from\s*)?|export\s*[^;]*?\s*from\s*)['"`]([^'"`]+)['"`]/g;
  for (const match of code.matchAll(imports))
    if (match[1].startsWith('.')) await graph(resolve(dirname(path), match[1]), found);
  return found;
}
for (const route of routes) {
  const html = await readFile(join(root, route, 'index.html'), 'utf8');
  routeHtml.set(route, html);
  assert(!html.includes('<astro-island'), `${route} must not hydrate a listing or search island`);
  const files = new Map();
  for (const tag of html.matchAll(/<script\b[^>]*>/g)) {
    const src = attribute(tag[0], 'src');
    if (src?.endsWith('.js')) await graph(join(root, src), files);
  }
  for (const tag of html.matchAll(/<link\b[^>]*>/g)) {
    const href = attribute(tag[0], 'href');
    if (attribute(tag[0], 'rel') === 'modulepreload' && href?.endsWith('.js'))
      await graph(join(root, href), files);
  }
  let inlineGzip = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (
      !attribute(match[1], 'src') &&
      attribute(match[1], 'type') !== 'application/ld+json' &&
      match[2].trim()
    )
      inlineGzip += gzipSync(match[2]).length;
  }
  const jsGzip =
    inlineGzip + [...files.values()].reduce((sum, bytes) => sum + gzipSync(bytes).length, 0);
  assert(jsGzip < 20 * 1024, `${route}: initial JS exceeds 20 KiB gzip`);
  for (const [path, bytes] of files)
    assert(
      !/react\.transitional\.element|react\.element|radix-ui/.test(bytes.toString()),
      `${route}: React/Radix eagerly loaded in ${path}`
    );
  let cssBytes = 0;
  for (const tag of html.matchAll(/<link\b[^>]*>/g))
    if (attribute(tag[0], 'rel') === 'stylesheet')
      cssBytes += (await stat(join(root, attribute(tag[0], 'href')))).size;
  assert(cssBytes <= 160 * 1024, `${route}: initial CSS exceeds 160 KiB`);

  if (route === 'blog') {
    const originals = new Map(
      (await blogCardSources()).map(({ spec, source }) => [spec.imagePath, { spec, source }])
    );
    for (const [picture] of html.matchAll(/<picture\b[^>]*>[\s\S]*?<\/picture>/g)) {
      const image = picture.match(/<img\b[^>]*>/)?.[0] ?? '';
      const src = attribute(image, 'src');
      if (!src?.startsWith('/visual/cards/blog/')) continue;
      const entry = originals.get(src);
      assert(entry, `Unknown blog card ${src}`);
      const light = getCardVisualPath(entry.spec, 'light');
      assert(picture.includes(light), `Missing light cover for ${src}`);
      assert(
        attribute(image, 'width') && attribute(image, 'height'),
        'Blog covers need dimensions'
      );
      const original = await stat(entry.source);
      const variants = await Promise.all([src, light].map(file => stat(join(root, file))));
      for (const path of [src, light]) {
        const small = path.replace('/cards/', '/cards/small/');
        assert(picture.includes(small + ' 800w'), `Missing responsive cover for ${path}`);
        assert(
          (await stat(join(root, small))).size < (await stat(join(root, path))).size,
          `Mobile cover must be smaller than ${path}`
        );
      }
      const largest = Math.max(...variants.map(file => file.size));
      assert(largest <= original.size * 0.3, `${src}: cover reduction is below 70%`);
      coverReport.push({ original: original.size, optimized: largest });
    }
    assert(coverReport.length > 0, 'Missing blog listing covers');
    const fragmentUrl = attribute(
      html.match(/<section\b[^>]*data-static-listing[^>]*>/)?.[0] ?? '',
      'data-locale-url'
    );
    assert(fragmentUrl, 'Missing alternate language fragment');
    const fragment = await readFile(join(root, fragmentUrl, 'index.html'));
    assert(
      fragmentUrl.includes(createHash('sha256').update(fragment).digest('hex').slice(0, 16)),
      'Fragment URL must hash its rendered contents'
    );
    assert(fragment.includes(Buffer.from('data-listing-item')));
  }
  report.push({
    route: `/${route}/`,
    initialJsGzipKiB: +(jsGzip / 1024).toFixed(2),
    initialCssKiB: +(cssBytes / 1024).toFixed(2),
    htmlGzipKiB: +(gzipSync(html).length / 1024).toFixed(2),
  });
}
const rss = await readFile(join(root, 'rss.xml'), 'utf8');
validateRss(rss);
const search = await readFile(join(root, 'search.json'), 'utf8');
const index = JSON.parse(search);
const checkedSearchAnchors = validateSearchAnchors(index.items, routeHtml);
const sitemap = await readFile(join(root, 'sitemap-0.xml'), 'utf8');
assert(!sitemap.includes('/listing-assets/'), 'Locale fragments must stay out of the sitemap');
const drafts = await draftPaths();
for (const path of drafts) {
  const preview = await readFile(join(root, path, 'index.html'), 'utf8');
  assert(preview.includes('name="robots" content="noindex'), path + ' must be noindex');
  assert(!sitemap.includes('https://petepittawat.dev' + path), path + ' in sitemap');
  assert(!rss.includes('https://petepittawat.dev' + path), path + ' in RSS');
  assert(!search.includes(JSON.stringify(path)), path + ' in search');
}
// Social preview images and downloadable resources remain available.
assert((await readdir(join(root, 'og'))).length > 0);
assert((await readFile(join(root, 'CNAME'), 'utf8')).trim() === 'petepittawat.dev');
const originalCovers = coverReport.reduce((total, cover) => total + cover.original, 0);
const optimizedCovers = coverReport.reduce((total, cover) => total + cover.optimized, 0);
// Read the actual routes so translated and external-only permalinks are checked too.
const articleRoutes = [];
for (const base of ['blog', 'th/blog']) {
  const entries = await readdir(join(root, base), { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) articleRoutes.push(`${base}/${entry.name}`);
  }
}
assert(articleRoutes.length > 0, 'Missing article pages');
let siteAuthor;
for (const route of ['', ...articleRoutes]) {
  const html = await readFile(join(root, route, 'index.html'), 'utf8');
  const schemas = [
    ...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ].map(match => JSON.parse(match[1]));
  const type = route ? 'BlogPosting' : 'WebSite';
  const entries = schemas.filter(entry => entry['@type'] === type);
  assert.equal(entries.length, 1, `/${route} requires a single ${type}`);
  assert.notEqual(
    entries[0].potentialAction?.['@type'],
    'SearchAction',
    'No public search page exists'
  );
  if (route) {
    assert.deepEqual(entries[0].author, siteAuthor, `/${route} author must match site author`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(entries[0].url, canonical, `/${route} schema URL differs from canonical`);
    assert.equal(entries[0].mainEntityOfPage, canonical, `/${route} has a different main entity`);
  } else siteAuthor = entries[0].author;
  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = match[0];
    if (!attribute(tag, 'src')?.includes('/cover.')) continue;
    assert(attribute(tag, 'src').endsWith('.webp'), `${route}: cover must use WebP`);
    assert(attribute(tag, 'srcset') ?? attribute(tag, 'srcSet'), `${route}: missing srcset`);
    assert(attribute(tag, 'width') && attribute(tag, 'height'), `${route}: missing dimensions`);
    const sizes = attribute(tag, 'sizes');
    assert(sizes, `${route}: missing sizes`);
    if (sizes.startsWith('auto'))
      assert(attribute(tag, 'loading') === 'lazy', 'Automatic image sizes require lazy loading');
    if (route && attribute(tag, 'loading') === 'eager') {
      assert(
        sizes.startsWith('(min-width: 75rem) 67rem,'),
        'Article covers must use the page column'
      );
      assert(html.includes(`imagesizes="${sizes}"`), 'Article preload must match hero sizing');
    }
  }
}
console.log(
  JSON.stringify(
    {
      routes: report,
      checkedHtmlFiles: await checkInternalLinks(root, drafts),
      checkedArticlePages: articleRoutes.length,
      checkedSearchAnchors,
      largestCoverDownloadReductionPercent: +(
        100 -
        (optimizedCovers / originalCovers) * 100
      ).toFixed(1),
    },
    null,
    2
  )
);
