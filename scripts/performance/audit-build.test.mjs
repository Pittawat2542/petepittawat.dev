import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const validFeed =
  '<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><link>https://example.com/</link><language>en</language><item><link>https://example.com/post/</link><content:encoded>&lt;p&gt;Article&lt;/p&gt;</content:encoded></item></channel></rss>';

test('RSS accepts a well-formed feed and rejects the original malformed declaration', async () => {
  const { validateRss } = await import('./validate-build-content.mjs');
  assert.doesNotThrow(() => validateRss(validFeed));
  assert.throws(() =>
    validateRss(
      validFeed.replace(
        '<item>',
        '<xmlns:content="http://purl.org/rss/1.0/modules/content/"/><item>'
      )
    )
  );
});

test('RSS checks each article for a rendered body, even after a valid entry', async () => {
  const { validateRss } = await import('./validate-build-content.mjs');
  for (const body of [
    '',
    'import Figure from "@/components/mdx/Figure";\n\nText',
    '<p>Intro</p><Figure src={diagram} />',
    '<p>Intro</p><img src="/diagram.svg">',
    '<p><a href="../other/">Read more</a></p>',
    '<p>Intro</p><script>alert(1)</script>',
  ]) {
    const item = `<item><link>https://example.com/broken/</link><content:encoded><![CDATA[${body}]]></content:encoded></item>`;
    assert.throws(
      () => validateRss(validFeed.replace('</channel>', item + '</channel>')),
      /broken/
    );
  }
});

test('RSS accepts example imports in code blocks but rejects imports in article prose', async () => {
  const { validateRss } = await import('./validate-build-content.mjs');
  const example = '\nimport thing from "library";\n';
  const feed = body => validFeed.replace('&lt;p&gt;Article&lt;/p&gt;', `<![CDATA[${body}]]>`);
  assert.doesNotThrow(() => validateRss(feed(`<pre><code>${example}</code></pre>`)));
  assert.throws(() => validateRss(feed(`<p>Welcome</p>${example}`)), /Raw MDX/);
});

test('RSS requires external excerpts to link to the original article', async () => {
  const { validateRss } = await import('./validate-build-content.mjs');
  const externalFeed = validFeed.replace('example.com/post/', 'publisher.com/post/');
  assert.throws(() => validateRss(externalFeed), /publisher.com/);
  const fullExcerpt =
    '<![CDATA[<p>Excerpt</p><a href="https://publisher.com/post/">Original</a>]]>';
  assert.doesNotThrow(() =>
    validateRss(externalFeed.replace('&lt;p&gt;Article&lt;/p&gt;', fullExcerpt))
  );
});

test('feed articles preserve figures, code and links without shipping active markup or relative URLs', async () => {
  const { feedArticleHtml } = await import('../../src/lib/feed-html.ts');
  const html = feedArticleHtml(
    `<figure><img src="/_astro/photo.webp" alt="Diagram" onerror="fail()"><figcaption>Caption</figcaption></figure>
    <p><a href="../next/">Next</a> <a href="#section">Section</a> <a href="javascript:fail()">Bad</a></p>
    <pre><code>import pandas as pd</code></pre><style>html{color:red}</style><script>fail()</script>`,
    new URL('https://example.com/blog/first/')
  );
  assert.match(html, /src="https:\/\/example.com\/_astro\/photo.webp"/);
  assert.match(html, /alt="Diagram"/);
  assert.match(html, /<figcaption>Caption<\/figcaption>/);
  assert.match(html, /href="https:\/\/example.com\/blog\/next\/"/);
  assert.match(html, /href="https:\/\/example.com\/blog\/first\/#section"/);
  assert.match(html, /<pre><code>import pandas as pd<\/code><\/pre>/);
  assert.doesNotMatch(html, /javascript|onerror|fail\(\)|<style|color:red|<script/);
});

test('external feed excerpts preserve plain text and the complete destination URL', async () => {
  const { externalFeedHtml } = await import('../../src/lib/feed-html.ts');
  const html = externalFeedHtml('A & B <example>', new URL('https://example.org/article/?a=1&b=2'));
  assert.match(html, /A &amp; B &lt;example&gt;/);
  assert.match(html, /href="https:\/\/example.org\/article\/\?a=1&amp;b=2"/);
});

test('RSS readers without KaTeX see a single plain-text formula', async () => {
  const { default: katex } = await import('katex');
  const { feedArticleHtml } = await import('../../src/lib/feed-html.ts');
  const html = feedArticleHtml(katex.renderToString('x_i'), new URL('https://example.com/blog/'));
  assert.equal(html.replace(/<[^>]*>/g, ''), 'x_i');
});

test('collection search URLs must resolve to an existing ID in the expected archive', async () => {
  const { validateSearchAnchors } = await import('./validate-build-content.mjs');
  const html = new Map([['publications', '<li id="publication-example"></li>']]);
  const publication = {
    type: 'publication',
    title: 'Example paper',
    localizedUrl: '/publications/#publication-example',
  };
  assert.equal(validateSearchAnchors([publication], html), 1);
  for (const localizedUrl of [
    undefined,
    '/publications/',
    '/publications/#missing',
    '/talks/#publication-example',
  ]) {
    assert.throws(
      () => validateSearchAnchors([{ ...publication, localizedUrl }], html),
      /Example paper/
    );
  }
});

test('checkInternalLinks validates routes, trailing slashes, duplicate IDs, drafts, and malformed URIs', async () => {
  const { checkInternalLinks } = await import('./internal-links.mjs');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'internal-links-'));
  try {
    await fs.mkdir(path.join(dir, 'blog'), { recursive: true });
    await fs.mkdir(path.join(dir, 'drafts'), { recursive: true });
    await fs.writeFile(
      path.join(dir, 'index.html'),
      '<a href="/blog/#intro">Go</a><a href="/blog#top">Top</a>'
    );
    await fs.writeFile(path.join(dir, 'blog/index.html'), '<h1 id="intro">Blog</h1>');
    await fs.writeFile(path.join(dir, 'drafts/index.html'), '<p>Draft</p>');

    assert.equal(await checkInternalLinks(dir, new Set(['/drafts/'])), 3);

    await fs.writeFile(path.join(dir, 'index.html'), '<a href="/blog/#missing">Bad</a>');
    await assert.rejects(() => checkInternalLinks(dir), /\/blog\/#missing/);

    await fs.writeFile(path.join(dir, 'index.html'), '<a href="/drafts/">Secret</a>');
    await assert.rejects(() => checkInternalLinks(dir, new Set(['/drafts/'])), /links to draft/);

    await fs.writeFile(path.join(dir, 'index.html'), '<a href="/bad%ZZ">Bad URI</a>');
    await assert.rejects(() => checkInternalLinks(dir), /Malformed URI component/);

    await fs.writeFile(
      path.join(dir, 'index.html'),
      '<span id="dup">1</span><span id="dup">2</span>'
    );
    await assert.rejects(() => checkInternalLinks(dir), /duplicate id dup/);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
