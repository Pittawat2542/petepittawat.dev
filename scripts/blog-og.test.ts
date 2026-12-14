import assert from 'node:assert/strict';
import test from 'node:test';
import { socialArtwork, socialTemplate } from './blog-og.ts';

test('blog social previews embed the shared theme, local fonts and literal code titles', () => {
  const { html, hash } = socialTemplate();
  assert.equal(socialTemplate().hash, hash);
  assert.match(html, /--pittawat-blue:/);
  assert.match(html, /var\(--font-heading\)/);
  assert.match(html, /data:font\/woff2;base64/);
  assert.doesNotMatch(html, /url\(\.\//);
  const input = socialArtwork(
    { title: 'HTML: `<wbr>`', lang: 'th', pubDate: '2025-10-18', tags: ['HTML'] },
    Buffer.from('cover'),
    false
  );
  assert.equal(input.title, 'HTML: <wbr>');
  assert.match(input.src, /^data:image\/png/);
  assert.equal(input.tags[0]?.hue, 36);
});
