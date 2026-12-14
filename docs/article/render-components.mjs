// Run from the repo root with node docs/article/render-components.mjs.
import { createRequire } from 'node:module';
import { format, resolveConfig } from 'prettier';
import fs from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Clock3,
  BookOpen,
  List,
  ChevronDown,
  Sun,
  Moon,
  Languages,
  UserRound,
} from 'lucide-react';
const fromAstro = createRequire(createRequire(import.meta.url).resolve('astro'));
const { createServer } = fromAstro('vite');
const { parse } = fromAstro('yaml');
const vite = await createServer({
  configFile: false,
  resolve: { alias: { '@': path.resolve('src') } },
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  oxc: { jsx: { runtime: 'automatic' } },
  appType: 'custom',
});
try {
  const component = file => vite.ssrLoadModule('/src/components/' + file + '.tsx');
  const { Button } = await component('ui/navigation/Button');
  const { Tag } = await component('ui/core/Tag');
  const { Badge } = await component('ui/core/badge');
  const { SegmentedControl } = await component('ui/core/SegmentedControl');
  const { BlogCard } = await component('ui/cards/BlogCard');
  const { default: Cover } = await component('ui/cards/Cover');
  const { FormattedDate } = await component('content/FormattedDate');
  const { Callout } = await component('content/Callout');
  const { blogCardSpec } = await vite.ssrLoadModule('/src/lib/card-visual/index.ts');
  const result = {};
  const icon = (i, size = 18, cls) => h(i, { size, 'aria-hidden': true, className: cls });
  const button = (props, ...kids) => html(h(Button, { variant: 'subtle', ...props }, ...kids));
  for (const lang of ['en', 'th']) {
    const t = (a, b) => (lang === 'th' ? b : a);
    const read = slug => {
      const [, front, body] = fs
        .readFileSync('src/content/blog/' + lang + '/' + slug + '.mdx', 'utf8')
        .split(/^---$/m);
      const data = parse(front);
      data.pubDate = new Date(data.pubDate);
      return { id: lang + '/' + slug, data, body };
    };
    const { data } = read('the-common-language-of-knowledge');
    const archive = { href: 'https://petepittawat.dev/blog/' + t('', '?lang=th'), autoIcon: false };
    const all = t('All posts', 'บทความทั้งหมด');
    const controls = {
      lang: t('Reading language', 'ภาษาในการอ่าน'),
      top: t('Back to top', 'กลับด้านบน'),
      size: t('Larger text', 'ขยายตัวอักษร'),
      theme: t('Switch theme', 'เปลี่ยนธีม'),
    };
    const card = (slug, presentation) =>
      html(h(BlogCard, { post: read(slug), presentation }))
        .replaceAll('href="/', 'href="https://petepittawat.dev/')
        .replaceAll('"/visual/', '"../../public/visual/');
    result[lang] = {
      back: button(archive, icon(ArrowLeft), all),
      more: button(archive, all, icon(ArrowRight)),
      language: html(
        h(
          'div',
          { className: 'language' },
          icon(Languages),
          h(SegmentedControl, {
            ariaLabel: controls.lang,
            value: lang,
            dataAttribute: 'data-lang',
            options: [
              { label: 'EN', value: 'en', lang: 'en' },
              { label: 'ไทย', value: 'th', lang: 'th' },
            ],
          })
        )
      ),
      tags: data.tags
        .map(tag =>
          html(
            h(
              'a',
              { href: 'https://petepittawat.dev/tags/' + tag.toLowerCase() + '/' },
              h(Tag, { tag })
            )
          )
        )
        .join(''),
      date: html(h(FormattedDate, { date: data.pubDate, lang })),
      tldr: html(
        h(
          Callout,
          { type: 'tldr' },
          h(
            'p',
            null,
            t(
              'AI helps researchers borrow ideas from other fields and test them in their own. As answers get easier to find, knowing which questions to ask matters more.',
              'AI ช่วยให้นักวิจัยหยิบแนวคิดจากศาสตร์อื่นมาทดลองใช้ในสาขาของตัวเองได้ง่ายขึ้น เมื่อหาคำตอบได้ง่ายขึ้น การรู้ว่าควรตั้งคำถามอะไรจึงสำคัญขึ้นตามไปด้วย'
            )
          )
        )
      ),
      summary: html(
        h(Callout, { type: 'tldr', title: t('In brief', 'สรุปสั้น ๆ') }, h('p', null, data.excerpt))
      ),
      cover: html(
        h(Cover, {
          spec: blogCardSpec(data.translationId),
          priority: true,
          image: {
            src: '../../src/content/blog/' + data.translationId + '/cover.png',
            width: 1200,
            height: 630,
            sizes: '100vw',
          },
        })
      ),
      tools:
        button({ id: 'size', 'aria-pressed': false, 'aria-label': controls.size }, 'Aa') +
        button({ href: '#top', 'aria-label': controls.top }, icon(ArrowUp)),
      light: button({ id: 'theme', 'aria-label': controls.theme }, icon(Moon)),
      dark: button({ id: 'theme', 'aria-label': controls.theme }, icon(Sun)),
      cards: [
        card('the-silicon-mind', 'standard'),
        card('ai-collaborator', 'compact'),
        card('reasoning-model-landscape', 'compact'),
      ],
      badge: html(h(Badge, { className: 'toc-summary__count' }, '6')),
      icons: [Calendar, Clock3, UserRound, BookOpen, List, ChevronDown].map(i =>
        html(
          icon(i, i === BookOpen ? 26 : 16, i === ChevronDown ? 'toc-summary__chevron' : undefined)
        )
      ),
    };
  }
  fs.writeFileSync(
    'docs/article/components.js',
    await format(
      '// Generated by render-components.mjs\nwindow.articleComponents = ' +
        JSON.stringify(result, null, 2) +
        ';\n',
      {
        ...(await resolveConfig('docs/article/components.js')),
        filepath: 'docs/article/components.js',
      }
    )
  );
} finally {
  await vite.close();
}
