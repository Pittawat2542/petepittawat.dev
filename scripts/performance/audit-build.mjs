import { readBrandColor } from '../../src/lib/brand-color.ts';
import { SITE_CONFIG } from '../../src/lib/constants.ts';
import { draftPaths } from '../blog-drafts.mjs';
import { checkInternalLinks } from './internal-links.mjs';
import assert from 'node:assert/strict';
import { blogCardSources } from '../asset-manifest.ts';
import { getCardVisualPath } from '../../src/lib/card-visual/index.ts';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { parse } from 'node-html-parser';
import { validateRss, validateSearchAnchors } from './validate-build-content.mjs';

export async function collectModuleGraph(filePath, found = new Map()) {
  if (found.has(filePath)) return found;
  const bytes = await readFile(filePath);
  found.set(filePath, bytes);
  const code = bytes.toString();
  const imports =
    /\b(?:import\s*(?:[\w$*{][^;]*?\s*from\s*)?|export\s*[^;]*?\s*from\s*)['"`]([^'"`]+)['"`]/g;
  for (const match of code.matchAll(imports)) {
    if (match[1].startsWith('.')) {
      await collectModuleGraph(resolve(dirname(filePath), match[1]), found);
    }
  }
  return found;
}

export async function auditBuild(rootDir = process.argv[2] ?? 'dist') {
  const root = resolve(rootDir);
  const statSizeCache = new Map();
  const getFileSize = filePath => {
    let pending = statSizeCache.get(filePath);
    if (!pending) {
      pending = stat(filePath).then(s => s.size);
      statSizeCache.set(filePath, pending);
    }
    return pending;
  };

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
  const homeDoc = parse(home);
  for (const name of ['theme-color', 'msapplication-TileColor']) {
    assert.equal(
      homeDoc.querySelector(`meta[name="${name}"]`)?.getAttribute('content'),
      blue,
      name
    );
  }

  const routes = ['blog', 'projects', 'publications', 'talks', 'tags/ai'];
  const report = [];
  const coverReport = [];
  const routeHtml = new Map();
  const originals = new Map(
    (await blogCardSources()).map(({ spec, source }) => [spec.imagePath, { spec, source }])
  );

  for (const route of routes) {
    const html = await readFile(join(root, route, 'index.html'), 'utf8');
    const doc = parse(html);
    routeHtml.set(route, html);
    assert(
      !doc.querySelector('astro-island'),
      `${route} must not hydrate a listing or search island`
    );
    const files = new Map();
    let inlineGzip = 0;
    for (const script of doc.querySelectorAll('script')) {
      const src = script.getAttribute('src');
      if (src?.endsWith('.js')) {
        await collectModuleGraph(join(root, src), files);
      } else if (
        !src &&
        script.getAttribute('type') !== 'application/ld+json' &&
        script.text.trim()
      ) {
        inlineGzip += gzipSync(script.text).length;
      }
    }
    for (const link of doc.querySelectorAll('link[rel="modulepreload"][href]')) {
      const href = link.getAttribute('href');
      if (href?.endsWith('.js')) await collectModuleGraph(join(root, href), files);
    }
    const jsGzip =
      inlineGzip + [...files.values()].reduce((sum, bytes) => sum + gzipSync(bytes).length, 0);
    assert(jsGzip < 20 * 1024, `${route}: initial JS exceeds 20 KiB gzip`);
    for (const [filePath, bytes] of files) {
      assert(
        !/react\.transitional\.element|react\.element|radix-ui/.test(bytes.toString()),
        `${route}: React/Radix eagerly loaded in ${filePath}`
      );
    }
    let cssBytes = 0;
    for (const link of doc.querySelectorAll('link[rel="stylesheet"][href]')) {
      const href = link.getAttribute('href');
      if (href) cssBytes += await getFileSize(join(root, href));
    }
    assert(cssBytes <= 160 * 1024, `${route}: initial CSS exceeds 160 KiB`);

    if (route === 'blog') {
      for (const picture of doc.querySelectorAll('picture')) {
        const image = picture.querySelector('img');
        const src = image?.getAttribute('src');
        if (!src?.startsWith('/visual/cards/blog/')) continue;
        const entry = originals.get(src);
        assert(entry, `Unknown blog card ${src}`);
        const light = getCardVisualPath(entry.spec, 'light');
        assert(picture.innerHTML.includes(light), `Missing light cover for ${src}`);
        assert(
          image.getAttribute('width') && image.getAttribute('height'),
          'Blog covers need dimensions'
        );
        const originalSize = await getFileSize(entry.source);
        const variantSizes = await Promise.all(
          [src, light].map(file => getFileSize(join(root, file)))
        );
        for (const variantPath of [src, light]) {
          const small = variantPath.replace('/cards/', '/cards/small/');
          assert(
            picture.innerHTML.includes(small + ' 800w'),
            `Missing responsive cover for ${variantPath}`
          );
          assert(
            (await getFileSize(join(root, small))) < (await getFileSize(join(root, variantPath))),
            `Mobile cover must be smaller than ${variantPath}`
          );
        }
        const largest = Math.max(...variantSizes);
        assert(largest <= originalSize * 0.3, `${src}: cover reduction is below 70%`);
        coverReport.push({ original: originalSize, optimized: largest });
      }
      assert(coverReport.length > 0, 'Missing blog listing covers');
      const fragmentUrl = doc
        .querySelector('section[data-static-listing]')
        ?.getAttribute('data-locale-url');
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
  for (const draftPath of drafts) {
    const preview = await readFile(join(root, draftPath, 'index.html'), 'utf8');
    const robots = parse(preview).querySelector('meta[name="robots"]')?.getAttribute('content');
    assert(robots?.includes('noindex'), draftPath + ' must be noindex');
    assert(!sitemap.includes(SITE_CONFIG.url + draftPath), draftPath + ' in sitemap');
    assert(!rss.includes(SITE_CONFIG.url + draftPath), draftPath + ' in RSS');
    assert(!search.includes(JSON.stringify(draftPath)), draftPath + ' in search');
  }
  assert((await readdir(join(root, 'og'))).length > 0);
  assert((await readFile(join(root, 'CNAME'), 'utf8')).trim() === 'petepittawat.dev');
  const originalCovers = coverReport.reduce((total, cover) => total + cover.original, 0);
  const optimizedCovers = coverReport.reduce((total, cover) => total + cover.optimized, 0);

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
    const doc = parse(html);
    const schemas = doc
      .querySelectorAll('script[type="application/ld+json"]')
      .map(script => JSON.parse(script.text));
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
      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      assert.equal(entries[0].url, canonical, `/${route} schema URL differs from canonical`);
      assert.equal(entries[0].mainEntityOfPage, canonical, `/${route} has a different main entity`);
    } else siteAuthor = entries[0].author;
    const preloads = doc.querySelectorAll('link[rel="preload"]');
    for (const img of doc.querySelectorAll('img')) {
      const src = img.getAttribute('src');
      if (!src?.includes('/cover.')) continue;
      assert(src.endsWith('.webp'), `${route}: cover must use WebP`);
      assert(img.getAttribute('srcset') ?? img.getAttribute('srcSet'), `${route}: missing srcset`);
      assert(
        img.getAttribute('width') && img.getAttribute('height'),
        `${route}: missing dimensions`
      );
      const sizes = img.getAttribute('sizes');
      assert(sizes, `${route}: missing sizes`);
      if (sizes.startsWith('auto')) {
        assert(
          img.getAttribute('loading') === 'lazy',
          'Automatic image sizes require lazy loading'
        );
      }
      if (route && img.getAttribute('loading') === 'eager') {
        assert(
          sizes.startsWith('(min-width: 75rem) 67rem,'),
          'Article covers must use the page column'
        );
        assert(
          preloads.some(link => link.getAttribute('imagesizes') === sizes),
          'Article preload must match hero sizing'
        );
      }
    }
  }

  return {
    routes: report,
    checkedHtmlFiles: await checkInternalLinks(root, drafts),
    checkedArticlePages: articleRoutes.length,
    checkedSearchAnchors,
    largestCoverDownloadReductionPercent: +(100 - (optimizedCovers / originalCovers) * 100).toFixed(
      1
    ),
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  console.log(JSON.stringify(await auditBuild(), null, 2));
}
