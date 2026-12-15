import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { chromium, type Browser, type Page } from 'playwright';
import { SITE_CONFIG } from '../src/lib/constants.ts';
import { formatDate } from '../src/lib/utils.ts';
import { topicHue } from '../src/lib/tag-hues.ts';
import { COVER_HEIGHT, COVER_WIDTH, renderCoverPng } from './content-image.ts';
import type { BlogFrontmatter } from './asset-manifest.ts';

const asset = (file: string) => readFileSync(new URL('../' + file, import.meta.url));
const css = (file: string) => asset(file).toString('utf8');

// Fontsource sets the Unicode ranges for Latin and Thai. Embed the files so the
// page never needs a server, system fonts or a network connection.
function font(family: string, weight: number) {
  const root = 'node_modules/@fontsource/' + family + '/';
  return css(root + weight + '.css').replace(
    /src:[^;]*?url\(\.\/(.*?\.woff2)\)[^;]*;/g,
    (_, file: string) =>
      `src:url(data:font/woff2;base64,${asset(root + file).toString('base64')}) format("woff2");`
  );
}

export function socialTemplate() {
  const styles = [
    css('src/styles/brand.css'),
    css('src/styles/tokens.css').replace("@import './brand.css';", ''),
    css('src/components/ui/core/tag.css'),
    font('anuphan', 500),
    font('anuphan', 600),
    font('krub', 500),
    font('krub', 600),
    css('scripts/blog-og.css'),
  ].join('\n');
  const logo = asset('public/favicon.svg').toString('base64');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
    <style>${styles}</style>
    <body>
      <header>
        <div class="identity"><img alt="" src="data:image/svg+xml;base64,${logo}">${SITE_CONFIG.title.toLowerCase()}</div>
        <div class="topics"></div>
      </header>
      <main><h1></h1><div class="art"><img alt=""></div></main>
      <footer>${SITE_CONFIG.author}<time></time></footer>
    </body></html>`;
  return { html, hash: createHash('sha256').update(html).digest('hex') };
}

function mimeTypeForSource(vector: boolean, sourcePath?: string) {
  if (vector) return 'image/svg+xml';
  const ext = sourcePath?.split('.').pop()?.toLowerCase();
  if (ext === 'webp') return 'image/webp';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'svg') return 'image/svg+xml';
  return 'image/png';
}

export function socialArtwork(
  post: Pick<BlogFrontmatter, 'title' | 'lang' | 'tags' | 'pubDate'>,
  source: Buffer,
  vector: boolean,
  sourcePath?: string
) {
  return {
    title: post.title.replace(/`([^`]+)`/g, '$1'),
    lang: post.lang,
    published: formatDate(post.pubDate, post.lang),
    tags: post.tags.map(tag => ({ tag, hue: topicHue(tag) })),
    vector,
    src: `data:${mimeTypeForSource(vector, sourcePath)};base64,${source.toString('base64')}`,
  };
}

type Artwork = ReturnType<typeof socialArtwork>;

export async function renderSocialImage(page: Page, input: Artwork) {
  await page.evaluate(async ({ title, lang, tags, src, vector, published }) => {
    const heading = document.querySelector('h1');
    const topics = document.querySelector<HTMLElement>('.topics');
    const art = document.querySelector<HTMLElement>('.art');
    const main = document.querySelector('main');
    const time = document.querySelector('footer time');
    const artImg = art?.querySelector('img');
    const identity = document.querySelector('.identity');
    if (!heading || !topics || !art || !main || !time || !artImg || !identity) {
      throw new Error('Missing blog OG template elements.');
    }
    document.documentElement.lang = lang;
    heading.textContent = title;
    time.textContent = published;
    heading.style.removeProperty('font-size');
    heading.style.removeProperty('overflow-wrap');
    topics.replaceChildren(
      ...tags.map(({ tag, hue }) => {
        const chip = document.createElement('span');
        chip.className = 'site-badge site-tag';
        chip.style.setProperty('--tag-hue', String(hue));
        chip.textContent = '#' + tag;
        return chip;
      })
    );
    art.classList.toggle('raster', !vector);
    artImg.src = src;
    await Promise.all([...document.images].map(img => img.decode()));
    // Trigger layout after changing scripts so the correct font subsets load.
    heading.getBoundingClientRect();
    await document.fonts.ready;

    // Fit the full title within the space between the wordmark and author.
    let size = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.fontSize = 'var(--type-section-title)';
    const min = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.removeProperty('font-size');
    // Keep code identifiers intact unless they exceed the column at minimum size.
    while (
      size > min &&
      (heading.offsetHeight > main.clientHeight || heading.scrollWidth > heading.clientWidth)
    ) {
      heading.style.fontSize = --size + 'px';
    }
    if (heading.scrollWidth > heading.clientWidth) heading.style.overflowWrap = 'anywhere';
    if (
      heading.offsetHeight > main.clientHeight ||
      heading.scrollWidth > heading.clientWidth ||
      topics.getBoundingClientRect().left < identity.getBoundingClientRect().right ||
      document.body.scrollWidth > innerWidth ||
      document.body.scrollHeight > innerHeight
    ) {
      throw Error('Social preview overflow: ' + title);
    }
  }, input);
  return renderCoverPng(await page.screenshot());
}

export function createSocialRenderer() {
  const template = socialTemplate();
  let browser: Browser | undefined;
  let page: Page | undefined;
  return {
    hash: template.hash,
    async render(input: Artwork) {
      if (!page) {
        browser = await chromium.launch();
        page = await browser.newPage({
          viewport: { width: COVER_WIDTH, height: COVER_HEIGHT },
          colorScheme: 'dark',
          offline: true,
        });
        await page.setContent(template.html);
      }
      return renderSocialImage(page, input);
    },
    async close() {
      await browser?.close();
    },
  };
}
