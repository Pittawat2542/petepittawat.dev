import assert from 'node:assert/strict';

export function srgbLuminance(pixels) {
  return pixels
    .map(v => v / 255)
    .reduce(
      (sum, c, i) =>
        sum +
        [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4),
      0
    );
}

export function contrastRatio(fg, bg) {
  const [a, b] = [srgbLuminance(fg), srgbLuminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// Resolve CSS Color 4 tints in the browser, including alpha compositing over the page.
export async function checkColors(page, library = false) {
  const report = await page.evaluate(library => {
    const root = document.documentElement;
    const css = getComputedStyle(root);
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const token = name => {
      const value = css.getPropertyValue('--' + name).trim();
      if (!value || !CSS.supports('color', value)) throw Error('Missing color role: ' + name);
      return value;
    };
    function rgb(...layers) {
      ctx.clearRect(0, 0, 1, 1);
      for (const layer of layers) {
        ctx.fillStyle = layer;
        ctx.fillRect(0, 0, 1, 1);
      }
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    }
    const luminance = pixels =>
      pixels
        .map(v => v / 255)
        .reduce(
          (sum, c, i) =>
            sum +
            [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4),
          0
        );
    const ratio = (fg, bg) => {
      const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    };
    const results = [];
    for (const tone of ['success', 'warning', 'error', 'info']) {
      const text = token('text-' + tone),
        wash = token('surface-' + tone);
      const canvas = token('surface-page');
      const expected = rgb(text);
      const row = {
        tone,
        expected,
        contrast: ratio(expected, rgb(canvas, wash)),
        solid: ratio(rgb(token('text-on-' + tone)), rgb(token('fill-' + tone))),
        border: ratio(rgb(token('border-' + tone)), rgb(canvas)),
      };
      if (tone !== 'info') {
        const badge = library
          ? document.querySelector('.stage.new .site-badge--subtle.site-badge--' + tone)
          : document.createElement('span');
        if (!badge) throw Error('Missing live ' + tone + ' badge');
        if (!library) {
          badge.className = 'site-badge site-badge--subtle site-badge--' + tone;
          document.body.append(badge);
        }
        const style = getComputedStyle(badge);
        row.actual = rgb(style.color);
        row.background = rgb(canvas, style.backgroundColor);
        row.wash = rgb(canvas, wash);
        if (!library) badge.remove();
      }
      results.push(row);
    }
    return results;
  }, library);
  for (const row of report) {
    assert.ok(row.contrast >= 4.5 && row.solid >= 4.5 && row.border >= 3, JSON.stringify(row));
    if (row.actual) {
      assert.deepEqual(row.actual, row.expected, row.tone + ' text');
      assert.deepEqual(row.background, row.wash, row.tone + ' tint');
    }
  }
}
