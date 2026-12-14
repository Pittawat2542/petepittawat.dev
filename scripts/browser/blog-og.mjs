import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { renderSocialImage, socialArtwork, socialTemplate } from '../blog-og.ts';
import { readIllustration } from '../read-illustration.ts';
import { fixture } from './site.mjs';

test('blog OG renders Thai and English offline and resets title sizing between posts', async t => {
  const page = await fixture.browser.newPage({
    offline: true,
    viewport: { width: 1200, height: 630 },
  });
  t.after(() => page.close());
  await page.setContent(socialTemplate().html);
  const art = Buffer.from(await readIllustration('wisdom'));
  const sizes = [];
  for (const [lang, title] of [
    ['th', 'แนวคิดที่เปลี่ยนชีวิต และขับเคลื่อนการเติบโตของผมทั้งในชีวิตและการงาน '.repeat(2).trim()],
    ['en', 'HTML: <wbr>'],
  ]) {
    const image = await renderSocialImage(
      page,
      socialArtwork({ title, lang, pubDate: '2025-10-18', tags: ['Web'] }, art, true)
    );
    const { width, height, format } = await sharp(image).metadata();
    assert.deepEqual([width, height, format], [1200, 630, 'png']);
    assert.equal(await page.locator('h1').textContent(), title);
    assert.equal(await page.locator('.site-tag').textContent(), '#Web');
    assert.equal(await page.locator('footer img').count(), 0);
    const date = page.locator('footer time');
    assert.equal(await date.textContent(), lang === 'th' ? '18 ต.ค. 2568' : 'Oct 18, 2025');
    const box = await date.boundingBox();
    assert.ok(box.x > width / 2 && box.y > height * 0.8);
    const { size, fonts, gap } = await page.evaluate(() => {
      const title = document.querySelector('h1');
      return {
        size: parseFloat(getComputedStyle(title).fontSize),
        fonts: [...document.fonts]
          .filter(face => face.status === 'loaded')
          .map(face => face.family),
        gap:
          document.querySelector('footer').getBoundingClientRect().top -
          title.getBoundingClientRect().bottom,
      };
    });
    assert.ok(fonts.includes('Anuphan') && fonts.includes('Krub'));
    assert.ok(gap > 0);
    sizes.push(size);
  }
  assert.ok(sizes[0] < sizes[1]);

  for (const identifier of ['VeryLongIdentifier'.repeat(3), 'runZonedGuarded']) {
    const title = `Flutter: ${identifier} เอาไว้ทำอะไรนะ?`;
    await renderSocialImage(
      page,
      socialArtwork({ title, lang: 'th', pubDate: '2025-10-18', tags: ['Flutter'] }, art, true)
    );
    const lines = await page.locator('h1').evaluate((heading, word) => {
      const start = heading.textContent.indexOf(word);
      const range = document.createRange();
      range.setStart(heading.firstChild, start);
      range.setEnd(heading.firstChild, start + word.length);
      return range.getClientRects().length;
    }, identifier);
    if (identifier === 'runZonedGuarded') assert.equal(lines, 1);
    else assert.ok(lines > 1);
  }
});
