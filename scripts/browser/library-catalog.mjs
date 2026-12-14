import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open, visit, button } from './library.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import components from '../../docs/app/src/components/catalog.json' with { type: 'json' };
import { screens } from '../../docs/app/src/screens/catalog.ts';
const dist = 'docs/app/dist';
test('catalog coverage, static links and anchors', () => {
  assert.equal(components.length, 35);
  assert.equal(new Set(components.map(c => c.category)).size, 9);
  assert.equal(screens.length, 21);
  assert.equal(readdirSync(dist + '/foundations').length, 10);
  assert.equal(readdirSync(dist + '/assets/screen-previews').length, 41);
  for (const c of components)
    assert.ok(existsSync(dist + '/components/' + c.id + '/index.html'), c.id);
  for (const s of screens) {
    for (const part of s.parts)
      assert.ok(
        components.some(c => c.id === part || c.subcomponents?.some(child => child.id === part)),
        part
      );
    for (const w of s.desktop ? [390, 1200] : [390])
      assert.ok(existsSync(dist + '/assets/screen-previews/' + s.id + '-' + w + '.jpg'), s.id);
  }
  for (const file of readdirSync(dist, { recursive: true }).filter(n => n.endsWith('index.html'))) {
    const html = readFileSync(dist + '/' + file, 'utf8');
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const { pathname, hash } = new URL(href, 'http://localhost');
      const target = dist + pathname + (pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), file + ' → ' + href);
      if (hash)
        assert.ok(readFileSync(target, 'utf8').includes('id="' + hash.slice(1) + '"'), href);
    }
  }
});
test('site component frames render production markup and fit their reference width', async t => {
  const page = await open(t, '/components/ArticleBody/?mode=new');
  assert.equal(new URL(page.url()).pathname, '/components/Prose/');
  const example = page.frameLocator('.site-example iframe');
  await example.locator('.article-body').waitFor();
  await button(page, 'Dark mode').click();
  await example.locator('html:not(.light) .article-body').waitFor();
  for (const entry of components.filter(c => c.previewWidth || c.galleryWidth)) {
    const width = entry.previewWidth ?? entry.galleryWidth;
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/preview/component/' + entry.id + '/?theme=light');
    await page.locator('#mock > :visible, #mock > astro-island > :visible').first().waitFor();
    assert.ok(
      await page.locator('#mock').evaluate(el => el.scrollWidth <= el.clientWidth + 1),
      entry.id
    );
  }
});

test('content controls render bilingual prose, notes, figures, formulas and section states', async t => {
  const page = await open(t, '/components/Prose/?mode=new');
  const frame = page.frameLocator('#comparison iframe');
  async function pick(group, value) {
    await button(page.getByRole('group', { name: group, exact: true }), value).click();
  }
  const go = id => visit(page, '/components/' + id + '/?mode=new');
  await pick('Language', 'ไทย');
  await frame.locator('html[lang="th"] h2').first().waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#comparison iframe[width="390"]').waitFor();
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.locator('#comparison iframe[width="800"]').waitFor();
  await pick('Viewport', 'Mobile');
  await frame.locator('html[lang="th"] .article-body').waitFor();
  assert.equal(
    await frame
      .locator('h2')
      .first()
      .evaluate(el => getComputedStyle(el).fontSize),
    '24px'
  );
  await pick('Example', 'Data');
  await frame.locator('#questions').waitFor({ state: 'detached' });
  await frame.locator('pre .code-copy-button').waitFor();
  await go('Callout');
  for (const [choice, tone] of [
    ['TL;DR', 'tldr'],
    ['Warning', 'warn'],
    ['Information', 'info'],
    ['Note', 'note'],
    ['Tip', 'tip'],
  ]) {
    await pick('Variant', choice);
    await frame.locator('.callout.' + tone + ' svg').waitFor();
  }
  await pick('Icon', 'Hidden');
  await frame.locator('.callout svg').waitFor({ state: 'detached' });
  await pick('Title', 'Hidden');
  await frame.locator('.callout:not([aria-label])').waitFor();
  await go('Figure');
  await pick('Ratio', '1:1');
  await frame.locator('img[style*="aspect-ratio"]').waitFor();
  await pick('Caption', 'Hidden');
  await frame.locator('figcaption').waitFor({ state: 'detached' });
  await go('Latex');
  await pick('Formula', 'Long');
  await frame.locator('.math-display .katex-display').waitFor();
  await page.waitForFunction(
    () => {
      const math = document
        .querySelector('#comparison iframe')
        .contentDocument.querySelector('.math-display');
      return math && math.scrollWidth > math.clientWidth;
    },
    null,
    { timeout: 4000 }
  );
  await pick('Placement', 'Inline');
  await frame.locator('.math-inline').waitFor();
  assert.ok(await frame.locator('#mock').evaluate(el => el.scrollWidth <= el.clientWidth));
  await go('TableOfContents');
  await pick('Section', 'Evaluation');
  await frame.locator('.toc-link--sub[aria-current]').waitFor();
  await pick('Layout', 'Flat');
  await frame.locator('.toc-link--main[href="#evaluation"][aria-current]').waitFor();
  await frame.locator('summary').press('Enter');
  await frame.locator('details:not([open])').waitFor();
});

test('Figure opens centered, uses the caption as its accessible name and restores focus', async t => {
  const page = await open(t, '/components/Figure/?mode=new');
  const frame = page.frameLocator('#comparison iframe');
  const trigger = frame.locator('.mdx-figure__link[aria-haspopup=dialog]');
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  assert.equal(
    await dialog.locator('h2').textContent(),
    await frame.locator('figcaption').textContent()
  );
  assert.equal(await dialog.locator('h2').isVisible(), false);
  const { width, height } = page.viewportSize();
  const image = dialog.locator('img');
  await image.evaluate(el => el.decode());
  const bounds = await image.boundingBox();
  assert.ok(Math.abs(bounds.x + bounds.width / 2 - width / 2) < 1);
  assert.ok(Math.abs(bounds.y + bounds.height / 2 - height / 2) < 1);
  const close = await button(dialog, 'Close image').boundingBox();
  assert.ok(close.y < 24 && width - close.x - close.width < 24);
  await page.keyboard.press('+');
  assert.ok((await image.boundingBox()).width > bounds.width);
  await page.keyboard.press('0');
  assert.equal((await image.boundingBox()).width, bounds.width);
  await page.keyboard.press('Escape');
  await frame.locator('.mdx-figure__link:focus').waitFor();
  await trigger.click();
  await button(dialog, 'Close image').click();
  await dialog.waitFor({ state: 'detached' });
});

test('reader motion follows pointer input and leaves keyboard actions and zoom immediate', async t => {
  const page = await open(t, '/components/Figure/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const frame = page.frameLocator('#comparison iframe');
  const trigger = frame.locator('.mdx-figure__link[aria-haspopup]');
  const dialog = page.locator('.figure-lightbox');
  const image = dialog.locator('img');
  await page.evaluate(() => {
    window.figureMotion = [];
    document.addEventListener('transitionrun', event => {
      if (event.target.matches('.figure-lightbox img'))
        window.figureMotion.push(event.propertyName);
    });
    document.addEventListener('animationstart', event => {
      if (event.target.matches('.figure-lightbox')) window.figureMotion.push(event.animationName);
    });
  });
  await trigger.press('Enter');
  await image.waitFor();
  assert.equal(await image.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.deepEqual(await page.evaluate(() => window.figureMotion), []);
  await trigger.click();
  await page.waitForFunction(() => window.figureMotion.includes('scale'), null, { timeout: 3000 });
  await button(dialog, 'Close image').click();
  await dialog.waitFor({ state: 'detached' });
  assert.ok(await page.evaluate(() => window.figureMotion.includes('figure-return')));
  await frame.locator('.mdx-figure__link:not([data-expanded])').waitFor();
  await trigger.click();
  await image.waitFor();
  await page.mouse.move(500, 400);
  await page.mouse.wheel(0, -300);
  await dialog.locator('img[data-zoomed]').waitFor();
  assert.equal(await image.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await button(dialog, 'Close image').click();
  await dialog.waitFor({ state: 'detached' });
  assert.ok(await page.evaluate(() => window.figureMotion.includes('overlay-out')));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  await image.waitFor();
  assert.equal(await image.evaluate(el => el.getAnimations().length), 0);
  await page.keyboard.press('Escape');

  await page.goto('/preview/component/TableOfContents/');
  const summary = page.locator('summary');
  const duration = () =>
    page.locator('.toc-summary__chevron').evaluate(el => getComputedStyle(el).transitionDuration);
  await summary.click();
  assert.equal(await duration(), '0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await summary.click();
  assert.notEqual(await duration(), '0s');
  await summary.press('Enter');
  assert.equal(await duration(), '0s');
  await page.locator('details:not([open])').waitFor();
});

test('highlighted code copies only the source and signals success or failure with icons', async t => {
  const page = await open(t, '/components/Prose/?mode=new');
  const palettes = [];
  for (const theme of ['light', 'dark']) {
    await page.goto('/preview/component/Prose/?Example=Data&theme=' + theme);
    const block = page.locator('pre.astro-code');
    const lines = block.locator('code > .line');
    assert.equal(await lines.count(), 6);
    assert.ok(
      await lines.evaluateAll(rows =>
        rows.every(row => getComputedStyle(row, '::before').content.includes('counter(code-line)'))
      )
    );
    const colors = await block
      .locator('code span[style]')
      .evaluateAll(tokens => [...new Set(tokens.map(token => getComputedStyle(token).color))]);
    assert.ok(colors.length >= 3);
    palettes.push(colors);
  }
  assert.notDeepEqual(palettes[0], palettes[1]);
  const copy = button(page, 'Copy code to clipboard');
  await copy.locator('svg[data-icon="copy"]').waitFor();
  assert.equal(await copy.textContent(), '');
  const code = await page.locator('pre code').textContent();
  assert.match(code, /^function accuracy/);
  assert.ok(code.includes('}\n\naccuracy(7, 10)'));
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text) {
          if (window.copiedCode) throw new Error('Denied');
          window.copiedCode = text;
        },
      },
    });
  });
  await copy.press('Enter');
  await copy.locator('svg[data-icon="copied"]').waitFor();
  assert.equal(await page.evaluate(() => window.copiedCode), code);
  assert.equal(await page.locator('[data-copy-status]').textContent(), 'Code copied');
  await copy.click();
  await copy.locator('svg[data-icon="error"]').waitFor();
  await copy.locator('svg[data-icon="copy"]').waitFor();
});

test('reading controls respond to scroll inside the isolated preview', async t => {
  const page = await open(t, '/components/ScrollTop/?mode=new');
  const frame = page.frameLocator('#comparison iframe');
  const progress = frame.getByRole('progressbar');
  await frame.locator('#mock').evaluate(el => el.ownerDocument.defaultView.scrollTo(0, 300));
  await frame.locator('[data-scroll-top][data-visible=true]').waitFor();
  assert.ok(Number(await progress.getAttribute('aria-valuenow')) > 0);
  await button(frame, 'Back to top').click();
  // At zero the progress bar has scaleX(0), so it has no visible width.
  await frame.locator('[data-reading-progress][aria-valuenow="0"]').waitFor({ state: 'attached' });
  assert.equal(
    await frame.locator('#mock').evaluate(el => el.ownerDocument.defaultView.scrollY),
    0
  );
});

test('keyboard search, filters, bookmarks, history and component variants', async t => {
  const page = await open(t, '/');
  await button(page, 'Search').focus();
  await page.keyboard.press('Control+k');
  const field = page.getByRole('searchbox');
  await field.fill('nonsensequery');
  await page.getByText('No matches.', { exact: false }).waitFor();
  await field.fill('button');
  await page.getByRole('combobox', { name: 'Collection' }).click();
  await page.getByRole('option', { name: 'Components', exact: true }).click();
  await page.keyboard.press('Escape');
  await button(page, 'Search').and(page.locator(':focus')).waitFor();
  await visit(page, '/components/');
  assert.equal(await page.locator('article.card').count(), components.length);
  await page.getByRole('combobox', { name: 'Category' }).click();
  await page.getByRole('option', { name: 'Core UI' }).click();
  await page.getByRole('searchbox').fill('Button');
  await button(page, 'Save Button').click();
  await button(page, 'list view').click();
  await page.locator('a[href^="/components/Button/"]:visible').first().click();
  await page.locator('.state-row').first().waitFor();
  await button(page, 'Large').click();
  await button(page, 'Before').click();
  assert.equal(await page.locator('.stage.new').isVisible(), false);
  await page.goBack();
  await page.locator('.state-row').first().waitFor();
  await page.goForward();
  await page.waitForURL(/mode=current/);
  await page.getByLabel('Saved components').click();
  await page.getByText(`1 of ${components.length} components`, { exact: true }).waitFor();
  assert.equal(await page.locator('article.card').count(), 1);
});
test('legacy links, screen sync and relationships', async t => {
  const page = await open(t, '/screen-layouts.html#screen=home&layout=both');
  await page.waitForURL(/screens\/home/);
  await page.waitForFunction(() => {
    const preview = document.querySelectorAll('.scroll')[1];
    return preview && preview.scrollHeight > preview.clientHeight;
  });
  await page
    .locator('.scroll')
    .first()
    .evaluate(el => {
      el.scrollTop = 400;
    });
  await page.waitForFunction(() => document.querySelectorAll('.scroll')[1].scrollTop > 100);
  await button(page, 'Sync scroll').click();
  await page.locator('.links a[href^="/components/Navbar/"]').click();
  await page.locator('.links a[href^="/screens/home/"]').waitFor();
  await visit(page, '/shared-components.html#item=Chip');
  await page.waitForURL(/components\/Badge/);
  await visit(page, '/screens/menu/');
  assert.equal(await button(page, 'Desktop').count(), 0);
  assert.equal(await page.locator('.scroll img').getAttribute('width'), '390');
});
test('Orbit article screens share the production reading controls', async t => {
  const page = await open(t, '/screens/article/?mode=new');
  const frame = page.frameLocator('.scaled iframe');
  await frame.locator('.toc-root summary').click();
  await frame.locator('.toc-root .toc-link').nth(1).click();
  await frame.locator('.reading-bar.pinned summary').click();
  await frame.locator('.reading-bar [href="#writing"]').click();
  assert.equal(await frame.locator('.article-related-list .blog-card').count(), 3);
});
test('foundation export, motion and Thai text', async t => {
  const page = await open(t, '/design-system.html#typography');
  await page.waitForURL(/foundations\/typography/);
  await button(page, 'ไทย').click();
  const frame = page.frameLocator('iframe[title="Redesign Typography"]');
  await frame.locator('#type [lang=th]').first().waitFor();
  await frame.locator('#tokens').click();
  const download = page.waitForEvent('download');
  await frame.locator('#download').click();
  const file = await download;
  assert.match(file.suggestedFilename(), /redesign-light-1200-th.css/);
  const css = readFileSync(await file.path(), 'utf8');
  for (const role of ['error', 'warning', 'success', 'info']) {
    for (const key of [role, 'on-' + role, role + '-text', role + '-wash', role + '-border']) {
      assert.match(css, new RegExp('--ds-' + key + ': #[0-9a-f]{6};', 'i'));
    }
  }
  await visit(page, '/foundations/motion/');
  await page.frameLocator('.foundation').getByText('Reduced motion', { exact: true }).waitFor();
});
test('mobile and tablet navigation, themes and viewport fit', async t => {
  const page = await open(t, '/', 390);
  await button(page, 'Navigation').click();
  await page.getByRole('dialog').getByText('Screens').click();
  await button(page, 'Filters').click();
  await button(page, 'Mobile').click();
  await page.keyboard.press('Escape');
  await page.waitForURL(/device=mobile/);
  for (const width of [390, 820, 1360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/',
      '/philosophy/',
      '/philosophy/decisions/',
      '/foundations/',
      '/components/Button/',
      '/screens/thai/?device=mobile',
    ]) {
      await visit(page, path);
      for (let n = 0; n < 2; n++) {
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          width + ' ' + path
        );
        await button(page, 'Dark mode').click();
      }
    }
  }
});
test('all screen widths, reference frames and approved component examples', async t => {
  const page = await open(t, '/screens/');
  for (const screen of screens) {
    for (const device of screen.desktop ? ['desktop', 'mobile'] : ['mobile']) {
      await page.goto('/preview/screen/' + screen.id + '/?device=' + device);
      await page.locator('#mock #site-nav').waitFor();
      assert.equal(
        await page.locator('#mock').evaluate(el => el.offsetWidth),
        device === 'mobile' ? 390 : 1200
      );
      assert.equal(
        await page.evaluate(
          () => Array.from(document.images).filter(img => !img.naturalWidth).length
        ),
        0,
        screen.id
      );
    }
  }
  for (const name of readdirSync(dist + '/foundations').filter(s => s !== 'index.html')) {
    await visit(page, '/foundations/' + name + '/');
    const frame = page.frameLocator('.foundation').last();
    await frame.locator('#' + name).waitFor();
    await frame.locator('#tokens').click();
    assert.ok((await frame.locator('#code').textContent()).includes('--ds-'), name);
    await frame.getByRole('button', { name: 'Close CSS tokens' }).click();
    await frame.getByRole('dialog').waitFor({ state: 'hidden' });
    for (const link of await frame
      .locator('#' + name + ' a')
      .evaluateAll(links => links.map(a => a.pathname))) {
      assert.ok(existsSync(dist + link), link);
    }
  }
  for (const c of components.filter(c => c.reference)) {
    await visit(page, '/components/' + c.id + '/');
    if (c.id === 'Dialog') await page.locator('#comparison [data-dialog-trigger] button').waitFor();
    else await page.locator('.state-row').first().waitFor();
  }
});

test('approved form, archive, footer and search decisions link to the interactive components', async t => {
  const page = await open(t, '/philosophy/decisions/');
  for (const [index, name] of [
    'Input',
    'Textarea',
    'Label',
    'Switch',
    'Select',
    'Combobox',
    'Archive',
    'ArchiveToolbar',
    'Footer',
    'SearchModal',
  ].entries()) {
    const heading = page.locator('[id="' + (13 + index) + '--' + name.toLowerCase() + '"]');
    assert.equal(
      await heading.locator('+ p a[href^="/components/"]').getAttribute('href'),
      '/components/' + name + '/'
    );
  }
});

test('Thai long-form fixture renders real MDX, figures and outline anchors', () => {
  const html = readFileSync(dist + '/preview/thai-article/index.html', 'utf8');
  assert.ok((html.match(/<figure\b/g) ?? []).length >= 5);
  assert.ok((html.match(/<p>/g) ?? []).length >= 20);
  const headings = Array.from(html.matchAll(/<h2 id="([^"]+)"/g), match => match[1]);
  assert.ok(headings.length >= 5);
  for (const id of headings) assert.ok(html.includes('data-heading-id="' + id + '"'));
});
