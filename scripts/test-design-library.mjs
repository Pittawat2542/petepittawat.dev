import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { preview } from 'astro';
import { chromium } from 'playwright';
import components from '../docs/app/src/components/catalog.json' with { type: 'json' };
import { screens } from '../docs/app/src/screens/catalog.ts';

let server, browser;
const dist = 'docs/app/dist';
before(async () => {
  server = await preview({
    root: 'docs/app',
    server: { host: '127.0.0.1', port: 0 },
    logLevel: 'silent',
  });
  browser = await chromium.launch(
    existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }
  );
});
after(async () => {
  await browser?.close();
  await server?.stop();
});
async function open(t, path, width = 1360) {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + server.port,
    viewport: { width, height: 900 },
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text().slice(0, 200));
  });
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.url());
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await visit(page, path);
  return page;
}
async function visit(page, path) {
  await page.goto(path);
  await page.waitForSelector('astro-island:not([ssr])', { state: 'attached' });
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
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
  assert.match((await download).suggestedFilename(), /redesign-light-1200-th.css/);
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

test('form previews support editing, variants and reset', async t => {
  const page = await open(t, '/components/Input/');
  const stage = page.locator('.stage.new');
  const sheet = page.locator('.state-sheet');
  const cell = name => sheet.getByRole('group', { name, exact: true });
  const input = stage.getByRole('textbox');
  const placeholderOpacity = field =>
    field.evaluate(el => getComputedStyle(el, '::placeholder').opacity);
  const border = field =>
    field.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const style = getComputedStyle(el);
      return [style.border, style.outlineStyle, style.boxShadow];
    });
  const frame = stage.locator('.field');
  const fill = field => field.evaluate(el => getComputedStyle(el).backgroundColor);
  const restFill = await fill(frame);
  await input.hover();
  const hover = await border(frame);
  assert.notEqual(await fill(frame), restFill);
  assert.equal(await fill(frame), await fill(cell('Default, Hover').locator('.field')));
  assert.deepEqual(hover.slice(1), ['none', 'none']);
  await input.click();
  assert.deepEqual(await border(frame), hover);
  await page.mouse.move(1, 1);
  assert.deepEqual(await border(frame), hover);
  assert.equal(await fill(frame), restFill);
  assert.deepEqual(await border(cell('Default, Focus').locator('.field')), hover);
  assert.deepEqual(await border(cell('Default, Hover').locator('.field')), hover);
  await input.clear();
  assert.equal(await placeholderOpacity(input), '0');
  await input.blur();
  assert.equal(await placeholderOpacity(input), '1');
  assert.equal(await placeholderOpacity(cell('Default, Focus').getByRole('textbox')), '0');
  await input.fill('pete@');
  assert.equal(await input.getAttribute('aria-invalid'), 'true');
  const modes = page.getByRole('group', { name: 'Input variant' });
  await button(modes, 'With icons').click();
  await button(sheet, 'Leading').click();
  assert.equal(await stage.locator('svg').count(), 1);
  await button(modes, 'Default').click();
  assert.equal(await stage.locator('svg').count(), 0);
  await button(sheet, 'Reset').click();
  assert.equal(await input.inputValue(), 'pete@example.com');
  assert.ok(await cell('Small, Disabled').getByRole('textbox').isDisabled());
  assert.ok(!(await cell('Large, Read only').getByRole('textbox').isEditable()));

  await button(modes, 'Search by tag').click();
  assert.equal(await stage.getByRole('searchbox').inputValue(), '#design');
  await button(modes, 'Search').click();
  await page.goto('/components/SearchInput/');
  await page.waitForURL('**/components/Input/?input=search');
  const search = stage.getByRole('searchbox');
  await search.fill('#design');
  await stage.locator('.lucide-tag').waitFor();
  await button(stage, 'Clear search').click();
  assert.ok(await search.evaluate(el => document.activeElement === el));
  assert.equal(await placeholderOpacity(search), '0');
  await search.fill('test');
  await search.press('Escape');
  assert.equal(await search.inputValue(), '');
  assert.equal(await sheet.getByRole('group', { name: 'Tone' }).count(), 0);
  assert.ok(await cell('Large, Tag').getByRole('searchbox').isVisible());

  await visit(page, '/components/Textarea/');
  await input.hover();
  assert.deepEqual(await border(frame), hover);
  await input.click();
  assert.deepEqual(await border(frame), hover);
  await page.mouse.move(1, 1);
  assert.deepEqual(await border(frame), hover);
  for (const variant of ['Fixed', 'Auto-grow', 'Limited']) {
    for (const state of ['Hover', 'Focus']) {
      assert.deepEqual(await border(cell(variant + ', ' + state).locator('.field')), hover);
    }
  }
  await input.fill('Hello');
  await stage.getByText('5 / 280').waitFor();
  const grow = cell('Auto-grow, Rest').getByRole('textbox');
  const height = (await grow.boundingBox()).height;
  await grow.fill('line\n'.repeat(6));
  assert.ok((await grow.boundingBox()).height > height);

  await visit(page, '/components/Label/');
  const required = cell('Required, Rest');
  assert.equal(await cell('Optional, Rest').locator('label').textContent(), 'Name');
  assert.equal(await required.locator('label').textContent(), 'Name*');
  assert.ok(
    await required.getByRole('textbox', { name: 'Name', exact: true }).evaluate(el => el.required)
  );
  await required.locator('sup').click();
  assert.ok(await required.getByRole('textbox').evaluate(el => document.activeElement === el));
  await page.keyboard.press('Tab');
  await required.getByText('Name is required').waitFor();

  await visit(page, '/components/Switch/');
  const toggle = stage.getByRole('switch').first();
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await button(sheet, 'Reset').click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  assert.ok(await cell('On, Disabled').getByRole('switch').isDisabled());

  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, '/components/Input/?input=search');
  for (const variant of ['Search', 'Search by tag', 'With icons', 'Default']) {
    await button(modes, variant).click();
    assert.ok(await modes.evaluate(el => el.scrollWidth <= el.clientWidth), variant);
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth), variant);
  }
  for (const c of components.filter(c => c.category === 'Forms')) {
    await visit(page, '/components/' + c.id + '/');
    assert.equal(await sheet.locator('h3').textContent(), c.id + ' states · Approved');
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth), c.id);
  }
});

test('read-only fields ignore the pointer and retain keyboard access', async t => {
  const page = await open(t, '/components/Input/');
  for (const path of ['Input/', 'Input/?input=search', 'Textarea/']) {
    await visit(page, '/components/' + path);
    const demos = page.locator('[data-preview="Read only"] .demo-field');
    assert.equal(
      await demos.locator('label .readonly-mark[aria-hidden="true"]').count(),
      await demos.count()
    );
    assert.equal(await page.locator('.readonly-mark').count(), await demos.count());
    const demo = demos.first();
    const control = demo.locator('input, textarea');
    const field = demo.locator('.field');
    const appearance = () =>
      field.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.borderColor, style.backgroundColor, style.boxShadow];
      });
    await demo.scrollIntoViewIfNeeded();
    await page.mouse.move(1, 1);
    const rest = await appearance();
    for (const target of await demo.locator('label, .field, input, textarea').all()) {
      const box = await target.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      assert.equal(await control.evaluate(el => el === document.activeElement), false, path);
      assert.deepEqual(await appearance(), rest);
    }
    await page.locator('[data-preview="Filled"] :is(input, textarea, button)').last().focus();
    await page.keyboard.press('Tab');
    assert.ok(await control.evaluate(el => el === document.activeElement), path);
    await page.keyboard.press('ControlOrMeta+a');
    assert.equal(
      await page.evaluate(() => window.getSelection().toString()),
      await control.inputValue(),
      path
    );
  }
});

test('form backgrounds blur in both themes and stay solid with reduced transparency', async t => {
  const page = await open(t, '/components/Input/');
  const surfaces = page.locator('.stage.new :is(.field, .glass-switch)');
  for (const c of components.filter(c => c.category === 'Forms')) {
    await visit(page, '/components/' + c.id + '/');
    const theme = button(page, 'Dark mode');
    for (const dark of [false, true]) {
      assert.equal(await theme.getAttribute('aria-pressed'), String(dark));
      const styles = await surfaces.evaluateAll(els =>
        els.map(el => {
          const style = getComputedStyle(el);
          return [style.backdropFilter, style.backgroundColor];
        })
      );
      assert.ok(styles.length);
      for (const [filter, color] of styles) {
        assert.match(filter, /blur\(/, c.id);
        assert.match(color, /\/ 0\.78\)/, c.id);
      }
      if (c.id === 'Textarea') {
        const fill = field =>
          field.evaluate(async el => {
            await Promise.all(el.getAnimations().map(animation => animation.finished));
            return getComputedStyle(el).backgroundColor;
          });
        for (const variant of ['Fixed', 'Auto-grow', 'Limited']) {
          const field = state =>
            page
              .getByRole('group', { name: variant + ', ' + state, exact: true })
              .locator('.field');
          const target = field('Rest');
          await page.mouse.move(1, 1);
          const rest = await fill(target);
          await target.hover();
          const hover = await fill(target);
          assert.notEqual(hover, rest);
          assert.equal(hover, await fill(field('Hover')));
        }
      }
      await theme.click();
    }
  }
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  assert.equal(await surfaces.first().evaluate(el => getComputedStyle(el).backdropFilter), 'none');
  assert.doesNotMatch(
    await surfaces.first().evaluate(el => getComputedStyle(el).backgroundColor),
    /\/ 0\./
  );
});

test('Soft buttons take on the Primary surface during interaction', async t => {
  const page = await open(t, '/components/Button/');
  const primary = page.locator('.button-set .site-button--primary').first();
  const soft = page.locator('.button-set .site-button--soft').first();
  const surface = target =>
    target.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const { backgroundColor, backgroundImage, color } = getComputedStyle(el);
      return { backgroundColor, backgroundImage, color };
    });
  const rest = await surface(soft);
  assert.equal(rest.backgroundImage, 'none');
  await primary.hover();
  const hover = await surface(primary);
  assert.match(hover.backgroundImage, /gradient/);
  await soft.hover();
  assert.deepEqual(await surface(soft), hover);
  await page.mouse.move(1, 1);
  assert.deepEqual(await surface(soft), rest);
  for (const state of ['focus', 'pressed']) {
    const preview = variant =>
      page.locator(`.state-sheet .site-button--${variant}[data-preview="${state}"]`).first();
    assert.deepEqual(await surface(preview('soft')), await surface(preview('primary')));
  }
});

test('Core and Forms hover feedback reverses and respects reduced motion', async t => {
  const page = await open(t, '/components/Button/');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  async function settled(target, property, pseudo = null) {
    return target.evaluate(
      async (el, [key, part]) => {
        await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
        return getComputedStyle(el, part).getPropertyValue(key);
      },
      [property, pseudo]
    );
  }
  const cases = [
    ['Button', '.site-button', 'translate'],
    ['Badge', '.site-badge', 'box-shadow'],
    ['BrandIcon', '.brand-icon svg', 'translate'],
    ['Separator', '.site-rule', 'background-color'],
    ['Input', '.field', 'border-color'],
    ['Input', '.field', 'background-color'],
    ['Textarea', '.field', 'border-color'],
    ['Textarea', '.field', 'background-color'],
    ['Label', 'label', 'color'],
    ['Switch', '.switch-thumb', 'transform'],
  ];
  for (const [id, selector, property, pseudo] of cases) {
    await visit(page, '/components/' + id + '/');
    const target = page.locator('.stage.new ' + selector).first();
    const rest = await settled(target, property, pseudo);
    await target.hover();
    assert.notEqual(await settled(target, property, pseudo), rest, id);
    await page.mouse.move(1, 1);
    assert.equal(await settled(target, property, pseudo), rest, id);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const toggle = page.locator('.stage.new .switch-thumb').first();
  await toggle.hover();
  assert.equal(await settled(toggle, 'transform'), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visit(page, '/components/Tooltip/');
  const trigger = button(page, 'Preview tooltip');
  for (const side of ['Top', 'Left', 'Right', 'Bottom']) {
    await button(page, side).click();
    await trigger.hover();
    const hint = page.locator('[data-slot=tooltip-content][data-side=' + side.toLowerCase() + ']');
    assert.equal(await settled(hint, 'opacity'), '1');
    await page.keyboard.press('Escape');
    await hint.waitFor({ state: 'hidden' });
  }
});

test('switch tracks a drag, snaps to the nearest end and still accepts clicks', async t => {
  const page = await open(t, '/components/Switch/');
  const track = page.locator('.stage.new').getByRole('switch').last();
  const thumb = track.locator('.switch-thumb');
  const checked = () => track.getAttribute('aria-checked');
  const box = await thumb.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const bounds = await track.boundingBox();
  const travel = bounds.width - box.width - 2 * (box.x - bounds.x);
  assert.ok(box.width < box.height);
  const icon = track.locator('svg:visible');
  const offIcon = await icon.boundingBox();
  assert.ok(Math.abs(offIcon.x - box.x - box.width) < 1);
  const fill = () => thumb.evaluate(el => getComputedStyle(el).backgroundColor);
  const rest = await fill();
  assert.match(rest, /\/ 0\.88\)/);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 7, y);
  assert.notEqual(await fill(), rest);
  assert.ok(Math.abs((await thumb.boundingBox()).x - box.x - 7) < 1);
  await page.mouse.up();
  assert.equal(await checked(), 'false');
  await page.mouse.down();
  await page.mouse.move(x + travel + 45, y, { steps: 4 });
  assert.ok(Math.abs((await thumb.boundingBox()).x - box.x - travel) < 1);
  await page.mouse.up();
  assert.equal(await checked(), 'true');
  const onIcon = await icon.boundingBox();
  assert.ok(Math.abs(onIcon.x + onIcon.width - (await thumb.boundingBox()).x) < 1);
  await page.mouse.move(x + travel, y);
  await page.mouse.down();
  await page.mouse.move(x, y);
  await page.mouse.up();
  assert.equal(await checked(), 'false');
  await thumb.click();
  assert.equal(await checked(), 'true');
  await track.press('Space');
  assert.equal(await checked(), 'false');
});

test('touch switch drags can be cancelled without toggling', async t => {
  const page = await open(t, '/components/Switch/', 390);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const track = page.locator('.stage.new').getByRole('switch').last();
  await track.scrollIntoViewIfNeeded();
  const box = await track.locator('.switch-thumb').boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  async function touch(type, offset) {
    await session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: offset === undefined ? [] : [{ x: x + offset, y }],
    });
  }
  for (const end of ['touchCancel', 'touchEnd']) {
    await touch('touchStart', 0);
    await touch('touchMove', 26);
    await page.locator('.stage.new [data-dragging]').waitFor();
    await touch(end);
    await page.locator('.stage.new [data-dragging]').waitFor({ state: 'detached' });
    assert.equal(await track.getAttribute('aria-checked'), String(end === 'touchEnd'));
  }
  await touch('touchStart', 0);
  await touch('touchEnd');
  assert.equal(await track.getAttribute('aria-checked'), 'false');
});

test('legacy blog components lead to shared controls and artwork', async t => {
  const page = await open(t, '/components/BlogLanguageSwitcher/?mode=new');
  await page.waitForURL('**/components/SegmentedControl/?mode=new');
  const control = page.getByRole('group', { name: 'Select language' });
  await control.getByRole('button', { name: 'ภาษาไทย' }).click();
  assert.equal(await control.getByRole('button', { pressed: true }).innerText(), 'ไทย');
  for (const legacy of ['BlogCover', 'BlogCoverBackground', 'BlogCoverDecorations']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/Cover/?mode=new');
    await page.frameLocator('.stage.new iframe').locator('.card-cover img').waitFor();
  }
});

test('Layout and Cards have separate galleries and preserve old links', async t => {
  const page = await open(t, '/components/?category=Container', 390);
  const labels = [
    'Card',
    'Cover',
    'Blog card',
    'Collection card',
    'Project card',
    'Talk card',
    'Publication card',
  ];
  const captions = page.locator('article.card .caption a');
  assert.deepEqual(await captions.allTextContents(), labels);
  await visit(page, '/components/?category=Cards');
  assert.deepEqual(await captions.allTextContents(), labels);
  await visit(page, '/components/?category=Layout');
  assert.deepEqual(await captions.allTextContents(), ['Page container']);
  for (const [oldId, target] of Object.entries({
    EditorialPageHero: '/foundations/typography/',
    PageHeader: '/foundations/typography/',
    PageWithHero: '/screens/topics/',
    BaseLayout: '/screens/home/',
    BaseHead: '/screens/home/',
    PageBackdrop: '/foundations/layout/',
    RevealController: '/foundations/motion/',
  })) {
    await page.goto('/components/' + oldId + '/?mode=new');
    await page.waitForURL('**' + target + '?mode=new');
  }
  for (const legacy of ['GlassCard', 'Panel']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/Card/?mode=new#BasicCard');
    await page.locator('#BasicCard .stage.new').waitFor();
  }
  await page.locator('.links a[href^="/screens/about/"]').click();
  await page.locator('.links a[href^="/components/BasicCard/"]').waitFor();
});

test('Card shows static, linked and action states on desktop and mobile', async t => {
  const page = await open(t, '/components/Card/');
  const sheet = page.locator('#comparison .card-states.state-sheet');
  await sheet.getByRole('heading', { name: 'Card variants and states' }).waitFor();
  assert.equal(await sheet.locator('.state-cell[role=group]').count(), 9);
  assert.equal(
    await sheet.getByRole('group', { name: 'Basic, Focus' }).innerText(),
    'Not focusable'
  );
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const selector of [
      '[data-variant="Media"][data-state="Focus"]',
      '[data-state="Focus"] .site-button',
    ]) {
      const target = sheet.locator(selector);
      assert.equal(await target.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    }
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  await button(page, 'Dark mode').click();
  await sheet.getByRole('group', { name: 'Featured, Hover' }).waitFor();
  await visit(page, '/components/Card/?mode=current');
  await sheet.waitFor({ state: 'hidden' });
});

test('Top media fills the card to its inside edges and leaves the body inset', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  await page.getByText('Featured card', { exact: true }).click();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const mode of ['Image', 'Fallback']) {
      await button(page.getByRole('group', { name: 'Media cover' }), mode).click();
      const covers = page.locator('.new .card-surface > .art:visible');
      assert.equal(await covers.count(), 8);
      assert.ok(
        await covers.evaluateAll(images =>
          images.every(image => {
            const card = image.parentElement;
            const rect = card.getBoundingClientRect();
            const media = image.getBoundingClientRect();
            const title = card.querySelector('.title').getBoundingClientRect();
            const css = getComputedStyle(card);
            return (
              Math.abs(media.top - rect.top - parseFloat(css.borderTopWidth)) < 1 &&
              Math.abs(media.left - rect.left - parseFloat(css.borderLeftWidth)) < 1 &&
              Math.abs(rect.right - media.right - parseFloat(css.borderRightWidth)) < 1 &&
              media.height > 0 &&
              title.left > media.left &&
              title.top > media.bottom &&
              css.overflow === 'hidden'
            );
          })
        ),
        mode + ' at ' + width
      );
    }
  }
  await visit(page, '/components/?mode=new&category=Cards');
  const preview = page.locator('.gallery .stage.new:has(.card-copy)');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await preview.scrollIntoViewIfNeeded();
    assert.ok(await preview.evaluate(el => el.scrollHeight <= el.clientHeight));
  }
});

test('Horizontal cards fill the left edge and keep actions on the right', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const layout = page.getByRole('group', { name: 'Card layout' });
  assert.equal(await button(layout, 'Vertical').getAttribute('aria-pressed'), 'true');
  await button(layout, 'Horizontal').press('Space');
  const cards = page.locator('#comparison .card-surface:has(> .art)');
  assert.equal(await cards.count(), 7);
  for (const width of [390, 900, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const mode of ['Image', 'Fallback']) {
      await button(page.getByRole('group', { name: 'Media cover' }), mode).click();
      assert.ok(
        await cards.evaluateAll(items =>
          items.every(card => {
            const rect = card.getBoundingClientRect();
            const image = card.querySelector('.art').getBoundingClientRect();
            const title = card.querySelector('.title').getBoundingClientRect();
            const action = card.querySelector('button, .blue').getBoundingClientRect();
            return (
              Math.abs(image.left - rect.left - 1) < 1 &&
              Math.abs(image.top - rect.top - 1) < 1 &&
              Math.abs(rect.bottom - image.bottom - 1) < 1 &&
              image.width > 0 &&
              image.right < title.left &&
              image.right < action.left &&
              action.right <= rect.right &&
              card.scrollWidth <= card.clientWidth
            );
          })
        ),
        mode + ' at ' + width
      );
    }
  }
  await button(layout, 'Vertical').click();
  assert.equal(await page.locator('#comparison.horizontal-cards').count(), 0);
});

test('Media cover switches between image and fallback without resizing', async t => {
  const page = await open(t, '/components/CardVisualPanel/?mode=new', 390);
  await page.waitForURL('**/components/Card/?mode=new');
  const picker = page.getByRole('group', { name: 'Media cover' });
  await picker.waitFor();
  assert.equal(await page.getByText('Card artwork', { exact: true }).count(), 0);
  const covers = page.locator('#comparison a.card-surface .art');
  const sizes = () =>
    covers.evaluateAll(els =>
      els.map(el => {
        const { width, height } = el.getBoundingClientRect();
        return [width, height];
      })
    );
  assert.equal(await covers.count(), 4);
  await page.evaluate(() => document.fonts.ready);
  const initial = await sizes();
  await button(picker, 'Fallback').press('Space');
  assert.equal(await button(picker, 'Fallback').getAttribute('aria-pressed'), 'true');
  assert.ok(
    await covers.evaluateAll(els =>
      els.every(
        el =>
          getComputedStyle(el).backgroundImage.includes('radial-gradient') &&
          getComputedStyle(el.querySelector('use')).display === 'none'
      )
    )
  );
  assert.deepEqual(await sizes(), initial);
  assert.equal(await page.locator('[data-variant=Featured] .card-cover').count(), 0);
  await button(picker, 'Image').click();
  assert.equal(await page.locator('#comparison .card-cover').count(), 0);
  assert.deepEqual(await sizes(), initial);
});

test('Card matches Input fill, hover and focus in both themes', async t => {
  const page = await open(t, '/components/Input/?mode=new');
  const appearance = locator =>
    locator.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const css = getComputedStyle(el);
      return {
        fill: css.backgroundColor,
        border: css.borderColor,
        blur: css.backdropFilter,
        shadow: css.boxShadow,
      };
    });
  const state = (label, selector) =>
    page.getByRole('group', { name: label, exact: true }).locator(selector);
  for (const dark of [false, true]) {
    if (dark) {
      await visit(page, '/components/Input/?mode=new');
      await button(page, 'Dark mode').click();
    }
    await page.mouse.move(1, 1);
    const rest = { ...(await appearance(state('Default, Rest', '.field'))), shadow: 'none' };
    const hover = await appearance(state('Default, Hover', '.field'));
    const focus = await appearance(state('Default, Focus', '.field'));
    await visit(page, '/components/Card/?mode=new');
    const media = state('Media, Rest', 'a');
    assert.deepEqual(await appearance(media), rest);
    await media.hover();
    assert.deepEqual(await appearance(media), hover);
    await page.mouse.move(1, 1);
    await media.focus();
    assert.deepEqual(await appearance(media), focus);
    const featured = state('Featured, Rest', 'article');
    await featured.locator('button').hover();
    assert.deepEqual(await appearance(featured), hover);
    await page.mouse.move(1, 1);
    await featured.locator('button').focus();
    assert.deepEqual(await appearance(featured), focus);
    const basic = state('Basic, Rest', '.card-surface');
    await basic.hover();
    assert.deepEqual(await appearance(basic), rest);
  }
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  const solid = await appearance(state('Media, Rest', 'a'));
  assert.equal(solid.blur, 'none');
  assert.doesNotMatch(solid.fill, /\/ 0\./);
});

test('Featured card hover highlights View details without activating it', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const card = page.getByRole('group', { name: 'Featured, Rest' }).locator('article');
  const details = card.getByRole('button');
  const appearance = () =>
    details.evaluate(async el => {
      await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {})));
      const css = getComputedStyle(el);
      return [css.backgroundColor, css.color, css.boxShadow, css.translate];
    });
  const rest = await appearance();
  await card.locator('.art').hover();
  const grouped = await appearance();
  assert.notEqual(grouped[0], rest[0]);
  assert.notEqual(grouped[3], rest[3]);
  await details.hover();
  assert.deepEqual(await appearance(), grouped);
  await card.locator('.title').click();
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.mouse.move(1, 1);
  assert.deepEqual(await appearance(), rest);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.locator('.title').hover();
  const reduced = await appearance();
  assert.equal(reduced[0], grouped[0]);
  assert.equal(reduced[3], rest[3]);
});

test('Linked card highlight eases on hover and press without moving content', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const card = page.locator('#comparison .stage.new a.card-surface');
  const highlight = () =>
    card.evaluate(async el => {
      await Promise.all(
        el.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {}))
      );
      const style = getComputedStyle(el, '::before');
      return [style.opacity, style.transitionDuration];
    });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.mouse.move(1, 1);
  const title = card.locator('.title');
  const initial = await title.boundingBox();
  assert.deepEqual(await highlight(), ['0', '0.24s']);
  await title.hover();
  assert.deepEqual(await highlight(), ['0.12', '0.24s']);
  await page.mouse.down();
  assert.deepEqual(await highlight(), ['0.24', '0.09s']);
  assert.deepEqual(await title.boundingBox(), initial);
  await page.mouse.move(1, 1);
  await page.mouse.up();
  assert.deepEqual(await highlight(), ['0', '0.24s']);
  await page.keyboard.press('Tab');
  await card.focus();
  assert.equal(await card.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await title.hover();
  assert.equal(await card.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  assert.equal((await highlight())[0], '0.12');
});

test('BlogCard compares three layouts with localized content, generated art and link states', async t => {
  const page = await open(t, '/components/BlogCard/?mode=new');
  const main = page.locator('.blog-preview .stage.new');
  const card = main.locator('a.blog-card');
  const choices = page.locator('.blog-options .blog-card');
  assert.equal(await choices.count(), 3);
  const tag = card.locator('.site-tag');
  assert.equal(await tag.innerText(), '#AI');
  const tagColor = () => tag.evaluate(el => getComputedStyle(el).color);
  const aiColor = await tagColor();
  const picker = main.getByRole('combobox', { name: 'Tag' });
  await picker.selectOption('Flutter');
  assert.equal(await tag.innerText(), '#Flutter');
  assert.notEqual(await tagColor(), aiColor);
  await picker.selectOption('AI');
  assert.equal(await card.locator('.lucide-calendar, .lucide-clock-3').count(), 2);
  assert.doesNotMatch(await card.innerText(), /English/);
  await card.locator('img').waitFor();
  const mask = () => card.locator('.card-art').evaluate(el => getComputedStyle(el).maskImage);
  assert.match(await mask(), /linear-gradient/);
  assert.equal(await card.getAttribute('href'), '/blog/the-common-language-of-knowledge/');
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of ['Standard', 'Featured', 'Compact']) {
      await button(main, name).click();
      assert.equal(await main.locator('ul').getAttribute('data-layout'), name);
      assert.equal(await card.locator('.media-card__media').count(), name === 'Compact' ? 0 : 1);
      if (name === 'Featured') assert.equal((await mask()).includes('to right'), width === 1360);
      await card.locator('.lucide-calendar').waitFor();
      if (name === 'Compact') {
        const calendar = await card.locator('.lucide-calendar').boundingBox();
        const clock = await card.locator('.lucide-clock-3').boundingBox();
        const action = await card.locator('.blog-card__action .blog-card__detail').boundingBox();
        assert.ok(Math.abs(action.y + action.height / 2 - calendar.y - calendar.height / 2) < 1);
        assert.ok(action.x > clock.x + clock.width);
        const label = await card
          .locator('.blog-card__action .blog-card__detail > span')
          .boundingBox();
        assert.equal(label.width > 1, width === 1360);
        if (width === 390) assert.equal(action.width, action.height);
        assert.ok(clock.x > calendar.x && Math.abs(clock.y - calendar.y) < 1);
        const badge = await card.locator('.site-badge').boundingBox();
        const box = await card.boundingBox();
        const heading = await card.locator('h3').boundingBox();
        assert.ok(box.x + box.width - badge.x - badge.width < 24);
        assert.ok(badge.y - box.y < 24);
        assert.ok(heading.x + heading.width <= badge.x);
      } else {
        const cover = await card.locator('.media-card__media').boundingBox();
        const badge = await card.locator('.media-card__badges .site-badge').boundingBox();
        assert.ok(Math.abs(cover.x + cover.width - badge.x - badge.width - 12) < 1);
        assert.ok(Math.abs(badge.y - cover.y - 12) < 1);
      }
      assert.ok(
        await main.evaluate(
          el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
        )
      );
    }
  }
  await button(main, 'Featured').click();
  await button(main, 'Fallback').click();
  assert.ok(await card.locator('.card-cover img').isHidden());
  assert.match(
    await card.locator('.card-cover').evaluate(el => getComputedStyle(el).backgroundImage),
    /gradient/
  );
  await button(main, 'ไทย').click();
  assert.equal(await card.getAttribute('href'), '/th/blog/the-common-language-of-knowledge/');
  await main.getByLabel('Series').check();
  await card.getByText(/2\/5/).waitFor();
  await main.getByLabel('External').check();
  assert.equal(await card.getAttribute('target'), '_blank');
  assert.match(await card.getAttribute('href'), /^https:\/\/opentyphoon\.ai\//);
  for (const state of ['Hover', 'Focus', 'Rest']) {
    await button(page.getByRole('group', { name: 'Card state' }), state).click();
    assert.equal(await page.locator('.blog-options [data-state="' + state + '"]').count(), 3);
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await card.locator('h3').hover();
  const arrow = card.locator('.blog-card__arrow');
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('.blog-preview .stage.new .blog-card__arrow'))
        .translate === '3px -3px' &&
      getComputedStyle(document.querySelector('.blog-preview .stage.new .card-cover')).scale ===
        '1.035'
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await arrow.evaluate(el => getComputedStyle(el).translate), 'none');
  await page.goto('/components/BlogCardImage/?mode=new');
  await page.waitForURL('**/components/BlogCard/?mode=new');
});

test('Library search respects active dialogs, nested Escape and saved input', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new', 390);
  const dialog = page.getByRole('dialog');
  for (const trigger of [
    button(page, 'Navigation'),
    page.locator('#comparison .media-card__details'),
  ]) {
    await trigger.click();
    await dialog.waitFor();
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('[data-slot="dialog-content"]').count(), 1);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  }
  await page.keyboard.press('Control+k');
  const field = dialog.getByRole('searchbox');
  await field.and(page.locator(':focus')).waitFor();
  await field.fill('button');
  const select = dialog.getByRole('combobox', { name: 'Collection' });
  await select.click();
  await page.keyboard.press('Escape');
  assert.equal(await select.getAttribute('aria-expanded'), 'false');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await button(page, 'Search').click();
  assert.equal(await field.inputValue(), 'button');
  await visit(page, '/components/SearchDialogContent/?mode=new');
  await page.waitForURL('**/components/SearchModal/?mode=new');
});

test('Dialog traps focus, dismisses outside and restores the opener', async t => {
  const page = await open(t, '/components/Dialog/?mode=new');
  const trigger = page.locator('#comparison').getByRole('button', { name: 'View details' });
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  const overlay = page.locator('.site-dialog-overlay');
  await trigger.click();
  await dialog.waitFor();
  for (const el of [dialog, overlay]) {
    assert.equal(await el.evaluate(node => getComputedStyle(node).backdropFilter), 'blur(14px)');
    assert.equal(await el.evaluate(node => getComputedStyle(node).animationName), 'none');
  }
  assert.match(
    await dialog.evaluate(node => getComputedStyle(node).backgroundImage),
    /linear-gradient/
  );
  const body = dialog.locator('.dialog-body');
  await body.locator('p').evaluate(p => {
    p.textContent = p.textContent.repeat(50);
  });
  assert.ok(await body.evaluate(el => el.scrollHeight > el.clientHeight));
  assert.ok(await dialog.evaluate(el => el.scrollHeight === el.clientHeight));
  const close = button(dialog, 'Close details');
  await close.focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(
    await dialog.getByRole('link', { name: 'Talks' }).evaluate(el => el === document.activeElement)
  );
  await page.keyboard.press('Tab');
  assert.ok(await close.evaluate(el => el === document.activeElement));
  await dialog.getByRole('heading', { name: 'Research tools' }).click();
  assert.ok(await dialog.isVisible());
  await page.mouse.click(12, 12);
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('aria-haspopup') === 'dialog'
  );
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await trigger.click();
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), 'dialog-in');
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  await overlay.waitFor({ state: 'hidden' });
});

test('Card links and details work with keyboard and pointer', async t => {
  const page = await open(t, '/components/Card/?mode=new');
  const sheet = page.locator('.state-sheet.card-states');
  const media = sheet.getByRole('group', { name: 'Media, Rest' }).getByRole('link');
  const border = () => media.evaluate(el => getComputedStyle(el).borderColor);
  const rest = await border();
  for (const link of [page.locator('#comparison .stage.new a.card-surface'), media]) {
    await link.getByText('Read more').hover();
    assert.equal(await link.evaluate(el => getComputedStyle(el).textDecorationLine), 'none');
  }
  assert.notEqual(await border(), rest);
  const trigger = sheet.getByRole('group', { name: 'Featured, Rest' }).getByRole('button');
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await trigger.and(page.locator(':focus')).waitFor();
  await trigger.click();
  await dialog.getByRole('button', { name: 'Close details' }).click();
  await dialog.waitFor({ state: 'hidden' });
  // Wait for the dialog to restore focus before sending a key to a different link.
  await trigger.and(page.locator(':focus')).waitFor();
  await media.press('Enter');
  await page.waitForURL('**/screens/publications/');
});

test('Card details keep the heading and resources visible while reading', async t => {
  const page = await open(t, '/components/CardDetailsTemplate/?mode=new', 390);
  await page.locator('#CardDetailsTemplate button').click();
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await dialog.waitFor();
  const body = dialog.locator('.card-details-modal__body');
  await body.locator('p').evaluate(p => {
    p.textContent = p.textContent.repeat(30);
  });
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const bounds = () =>
      dialog.evaluate(el =>
        ['header', 'footer'].map(selector => el.querySelector(selector).getBoundingClientRect().top)
      );
    const before = await bounds();
    assert.ok(
      await body.evaluate(el => {
        el.scrollTop = el.scrollHeight;
        return el.scrollTop > 0;
      })
    );
    assert.deepEqual(await bounds(), before);
    assert.ok(await dialog.evaluate(el => el.scrollWidth === el.clientWidth));
    await dialog.getByRole('link', { name: 'Talks' }).waitFor();
    await body.evaluate(el => {
      el.scrollTop = 0;
    });
  }
});

test('ItemList transitions reverse on pointer input and skip keyboard and reduced motion', async t => {
  const page = await open(t, '/components/ItemList/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const list = page.getByRole('group', { name: 'Inline, Resources' });
  const toggle = list.getByRole('button');
  const item = list.locator('[data-card-overflow-item]').nth(1);
  const properties = () =>
    item.evaluate(el =>
      el
        .getAnimations()
        .map(a => a.transitionProperty)
        .sort()
    );
  const settle = () =>
    item.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)));
  await toggle.click();
  assert.deepEqual(await properties(), ['opacity', 'transform']);
  await settle();
  await toggle.click();
  assert.deepEqual(await properties(), ['display', 'opacity', 'transform']);
  assert.ok(await item.evaluate(el => el.inert));
  await toggle.evaluate(el =>
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
  );
  await settle();
  assert.equal(await item.evaluate(el => getComputedStyle(el).opacity), '1');
  await toggle.press('Space');
  assert.deepEqual(await properties(), []);
  assert.ok(await item.isHidden());
  await toggle.press('Enter');
  assert.deepEqual(await properties(), []);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  assert.deepEqual(await properties(), []);
  assert.ok(await item.isHidden());
});

test('ItemList variants wrap, place ghost controls and expand independently', async t => {
  const page = await open(t, '/components/ItemList/?mode=new');
  const sheet = page.locator('.item-states');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const type of ['Badges', 'Resources']) {
      const group = variant => sheet.getByRole('group', { name: variant + ', ' + type });
      assert.equal(await group('Wrap').getByRole('button').count(), 0);
      for (const variant of ['Inline', 'Pinned']) {
        const list = group(variant);
        const more = button(list, '+2 more');
        assert.ok(await more.evaluate(el => el.classList.contains('site-button--subtle')));
        if (width === 1280) {
          const gap = await more.evaluate(
            el =>
              el.closest('.item-list-demo').getBoundingClientRect().right -
              el.getBoundingClientRect().right
          );
          assert.equal(gap < 1, variant === 'Pinned');
        }
        await more.click();
        const less = button(list, 'Show less');
        await less.waitFor();
        await list.getByText(type === 'Resources' ? 'Talks' : 'Data', { exact: true }).waitFor();
        assert.equal(await sheet.locator('[aria-expanded=true]').count(), 1);
        assert.ok(await list.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await less.press('Space');
        await more.waitFor();
      }
    }
  }
});

test('Link buttons keep hover on the whole control across the label and icon', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const card = page.locator('#comparison .collection-card');
  const link = card.locator('.collection-card__resources a').first();
  const feedback = () =>
    link.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.backgroundColor, css.color, css.textDecorationLine];
    });
  const rest = await feedback();
  await link.scrollIntoViewIfNeeded();
  const label = await link.getByText('Paper', { exact: true }).boundingBox();
  const icon = await link.locator('svg').first().boundingBox();
  await page.mouse.move(label.x + label.width / 2, label.y + label.height / 2);
  const hover = await feedback();
  assert.notEqual(hover[0], rest[0]);
  assert.equal(hover[2], 'none');
  await page.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2);
  assert.deepEqual(await feedback(), hover);
  assert.equal(await link.locator(':hover').count(), 0);
  await link.focus();
  assert.ok(await link.evaluate(el => el === document.activeElement));
});

test('Preview theme selects card and dialog artwork independently of the system', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const theme = button(page, 'Dark mode');
  const main = page.locator('#comparison');
  async function checkCover(image, dark) {
    await image.evaluate(img => img.decode());
    const src = await image.evaluate(img => new URL(img.currentSrc).pathname);
    assert.match(src, /\.webp$/);
    assert.equal(src.endsWith('.light.webp'), !dark, src);
    return src;
  }
  for (const kind of ['Project', 'Publication', 'Talk', 'Blog']) {
    if (kind === 'Blog') await visit(page, '/components/BlogCard/?mode=new');
    else await button(main, kind).click();
    for (const dark of [true, false]) {
      await page.emulateMedia({ colorScheme: dark ? 'light' : 'dark' });
      await theme.click();
      if (kind === 'Blog') {
        await checkCover(main.locator('.stage.new .blog-card img'), dark);
      } else {
        const src = await checkCover(main.locator('.collection-card .card-cover img'), dark);
        await main.locator('.media-card__details').click();
        assert.equal(await checkCover(page.getByRole('dialog').locator('img'), dark), src);
        await page.keyboard.press('Escape');
      }
    }
  }
});

test('Collection cards default to direct links with topics and cover in details', async t => {
  const page = await open(t, '/components/CollectionCard/?mode=new');
  const main = page.locator('#comparison');
  const card = main.locator('.collection-card');
  const dialog = page.getByRole('dialog');
  for (const kind of ['Project', 'Publication', 'Talk']) {
    await button(main, kind).click();
    await button(main, 'Standard').click();
    assert.equal(await card.locator('.media-card__badges').innerText(), kind);
    assert.equal(await button(main, 'Direct links').getAttribute('aria-pressed'), 'true');
    assert.equal(await card.locator('.site-tag').count(), 0);
    assert.ok(await card.locator('.collection-card__resources a:visible').count());
    await card.locator('.media-card__details').click();
    await dialog.waitFor();
    assert.equal(
      await dialog.locator('.card-details-modal__tags:first-child .site-tag').count(),
      4
    );
    assert.equal(await dialog.locator('header').innerText(), await card.locator('h3').innerText());
    await dialog.locator('header img').evaluate(img => img.decode());
    assert.ok(await dialog.locator('footer a.site-button--soft').count());
    if (kind === 'Talk') {
      const venue = 'Grande Centre Point Lumphini';
      assert.equal(await card.locator('.collection-card__meta span').last().innerText(), venue);
      const facts = dialog.locator('.collection-card__meta span');
      assert.equal(await facts.last().innerText(), venue);
      assert.equal(
        await facts.first().innerText(),
        await card.locator('.collection-card__meta span').first().innerText()
      );
      assert.equal((await facts.first().boundingBox()).y, (await facts.last().boundingBox()).y);
    }
    if (kind === 'Publication') {
      await dialog.getByText('Abstract', { exact: true }).waitFor();
      assert.equal(
        await card.locator('.publication-byline').innerText(),
        'Pakhapoom Sarapat … Pittawat Taveekitworachai'
      );
      assert.equal(await card.locator('[data-card-overflow-more]').count(), 0);
      const meta = dialog.locator('.collection-card__meta');
      assert.match(await meta.innerText(), /2026.*arXiv.*Preprint/s);
      assert.equal(
        await dialog.locator('.publication-byline').innerText(),
        'Pakhapoom Sarapat, Saksorn Ruangtanusak, Kunat Pipatanakul, Pittawat Taveekitworachai'
      );
      const owner = dialog.locator('.publication-byline strong');
      assert.equal(await owner.innerText(), 'Pittawat Taveekitworachai');
      assert.ok(await owner.evaluate(el => Number(getComputedStyle(el).fontWeight) >= 700));
    }
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await button(main, 'Featured Hover').click();
    assert.equal(await card.locator('.site-tag').count(), 0);
    assert.equal(await card.locator('[data-adaptive-overflow] button:visible').count(), 0);
    assert.ok(await card.evaluate(el => el.classList.contains('media-card--featured')));
    await button(main, 'Featured Focus').click();
    await card.locator('.media-card__details').click();
    await dialog.getByRole('button', { name: 'Close details' }).click();
    await dialog.waitFor({ state: 'hidden' });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const kind of ['Project', 'Publication', 'Talk']) {
    await visit(page, '/components/' + kind + 'Card/?mode=new');
    await main.getByLabel('Cover image').uncheck();
    assert.equal(await card.locator('img').isVisible(), false);
    assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await card.locator('.media-card__details').click();
    await dialog.waitFor();
    await page.keyboard.press('Escape');
  }
});

test('ItemList mixes children and expands overflow in Core', async t => {
  const page = await open(t, '/components/ItemList/?mode=new', 390);
  const part = page.locator('#comparison .stage.new');
  await part.getByRole('link', { name: 'Publications' }).waitFor();
  await part.getByText('AI', { exact: true }).waitFor();
  const toggle = part.getByRole('button');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await part.getByText('Data', { exact: true }).waitFor();
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  await part.getByText('Data', { exact: true }).waitFor({ state: 'hidden' });
  for (const legacy of ['CardTagList', 'MeasuredOverflowRow', 'CardActions']) {
    await page.goto('/components/' + legacy + '/?mode=new');
    await page.waitForURL('**/components/ItemList/?mode=new');
  }
});

test('Card actions open details on touch screens', async t => {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + server.port,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  t.after(() => page.close());
  await visit(page, '/components/Card/?mode=new');
  await button(page.getByRole('group', { name: 'Media cover' }), 'Fallback').tap();
  await page.locator('.card-states .card-cover').first().waitFor();
  await button(page.getByRole('group', { name: 'Featured, Rest' }), 'View details').tap();
  const dialog = page.getByRole('dialog', { name: 'Research tools' });
  await dialog.getByRole('button', { name: 'Close details' }).tap();
  await button(page.getByRole('group', { name: 'Featured, Rest' }), 'View details').tap();
  await dialog.getByRole('link', { name: 'Projects' }).tap();
  await page.waitForURL('**/screens/projects/');
});

test('component part links open the corresponding parent example', async t => {
  const page = await open(t, '/components/Card/');
  await page.goto('/components/MediaContentCard/?mode=new#CardDetailsTemplate');
  await page.waitForURL('**/components/Card/?mode=new#CardDetailsTemplate');
  await page.locator('#CardDetailsTemplate .stage.new').waitFor();
  await page.goto('/components/CardHeader/');
  await page.waitForURL('**/components/Card/');
  for (const [parent, part, count] of [
    ['Dialog', 'DialogTitle', 8],
    ['Dialog', 'DialogBody', 8],
    ['Dialog', 'DialogFooter', 8],
    ['Card', 'CardDetailsTemplate', 3],
    ['Select', 'SelectItem', 2],
    ['Select', 'SelectItemGroup', 2],
  ]) {
    await page.goto('/components/' + part + '/?mode=new');
    await page.waitForURL('**/components/' + parent + '/?mode=new#' + part);
    await page.locator('#' + part + ' .stage.new').waitFor();
    assert.equal(await page.locator('.component-parts details').count(), count);
    assert.equal(await page.locator('#comparison').count(), 1);
  }
});

test('Select supports floating choices, validation, disabled state and reset', async t => {
  const page = await open(t, '/components/Select/', 390);
  const select = page.locator('.stage.new select');
  const appearance = (variant, state) =>
    page
      .getByRole('group', { name: variant + ', ' + state, exact: true })
      .getByRole('combobox')
      .evaluate(el => ({
        opacity: getComputedStyle(el.closest('.demo-field')).opacity,
        cursor: getComputedStyle(el).cursor,
        fill: getComputedStyle(el.closest('.field')).backgroundColor,
      }));
  const rest = await appearance('Required', 'Rest');
  assert.deepEqual(rest, await appearance('Default', 'Rest'));
  assert.equal(rest.opacity, '1');
  assert.equal(rest.cursor, 'pointer');
  const disabled = await appearance('Required', 'Disabled');
  assert.equal(disabled.cursor, 'not-allowed');
  assert.ok(Number(disabled.opacity) < 1);
  assert.equal(await select.evaluate(el => el.validity.valueMissing), true);
  await page.locator('.stage.new .choice-trigger').click();
  await page
    .locator('.stage.new')
    .getByRole('option', { name: /Most posts/ })
    .click();
  assert.equal(await select.inputValue(), 'count');
  assert.equal(await select.evaluate(el => el.validity.valid), true);
  assert.ok(await page.locator('[data-preview="Disabled"] select').first().isDisabled());
  await button(page, 'Reset').click();
  assert.equal(await select.inputValue(), '');
});

test('required Select and Label share the same raised error-colored marker', async t => {
  const page = await open(t, '/components/Label/');
  const marker = () =>
    page
      .getByRole('group', { name: 'Required, Rest', exact: true })
      .locator('label sup.required-mark[aria-hidden=true]')
      .evaluate(el => {
        const style = getComputedStyle(el);
        return [el.textContent, style.color, style.verticalAlign, style.marginInlineStart];
      });
  const label = await marker();
  assert.equal(label[0], '*');
  assert.ok(parseFloat(label[2]) > 0);
  await visit(page, '/components/Select/');
  assert.deepEqual(await marker(), label);
  assert.equal(
    await page
      .locator('.stage.new')
      .getByRole('combobox', { name: 'Sort by', exact: true })
      .count(),
    1
  );
  assert.equal(
    await page.locator('[data-preview="Rest"] select:not(:required, [multiple])').count(),
    1
  );
});

test('secondary controls cannot change the primary field state', async t => {
  const page = await open(t, '/components/Input/');
  for (const name of ['Input', 'Textarea', 'Select']) {
    await visit(page, '/components/' + name + '/');
    const field = page.locator('.stage.new .glass-input');
    const styles = () =>
      field.evaluate(el => {
        const style = getComputedStyle(el);
        return [
          style.borderColor,
          style.backgroundColor,
          style.pointerEvents,
          style.opacity,
          getComputedStyle(el.parentElement).opacity,
        ];
      });
    await page.mouse.move(1, 1);
    const rest = await styles();
    await field.hover();
    const hover = await styles();
    assert.notEqual(rest[0], hover[0], name);
    await field.evaluate(el => {
      const action = document.createElement('button');
      action.disabled = true;
      action.setAttribute('aria-invalid', 'true');
      el.append(action);
    });
    assert.deepEqual(await styles(), hover, name);
    await page.mouse.move(1, 1);
    assert.deepEqual(await styles(), rest, name);
  }
});

test('field hover and keyboard focus use one shared border', async t => {
  const page = await open(t, '/components/Select/');
  for (const name of ['Select', 'Input', 'Textarea']) {
    await visit(page, '/components/' + name + '/');
    const control = page.locator('.stage.new .glass-input > :is(input, textarea, .choice-trigger)');
    const border = () =>
      control.evaluate(el => {
        const field = getComputedStyle(el.parentElement);
        const inner = getComputedStyle(el);
        return {
          color: field.borderColor,
          width: field.borderWidth,
          outline: field.outlineStyle,
          shadow: field.boxShadow,
          innerBorder: inner.borderWidth,
          innerOutline: inner.outlineStyle,
        };
      });
    await page.mouse.move(1, 1);
    const rest = await border();
    await control.hover();
    const hover = await border();
    assert.notEqual(hover.color, rest.color, name);
    assert.equal(hover.width, '1px');
    assert.equal(hover.innerBorder, '0px');
    assert.equal(hover.innerOutline, 'none');
    assert.equal(hover.outline, 'none');
    assert.equal(hover.shadow, 'none');
    await control.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    assert.ok(await control.evaluate(el => el.matches(':focus-visible')), name);
    assert.deepEqual(await border(), hover, name);
    await page.mouse.move(1, 1);
    assert.deepEqual(await border(), hover, name);
  }
});

const selectedCorners = list =>
  list.locator('[aria-selected=true]').evaluateAll(rows =>
    rows.map(row => {
      const style = getComputedStyle(row);
      return [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
      ].map(r => parseFloat(r) > 0);
    })
  );
const isolated = [true, true, true, true];
const firstInRun = [true, true, false, false];
const lastInRun = [false, false, true, true];

test('multiple Select retains separate choices and resets to the example', async t => {
  const page = await open(t, '/components/Select/');
  const group = page.getByRole('group', { name: 'Multiple, Filled' });
  const trigger = group.getByRole('combobox');
  await trigger.click();
  const list = group.getByRole('listbox');
  const selected = () => list.locator('[aria-selected=true] [data-option-label]').allTextContents();
  assert.deepEqual(await selected(), ['Design', 'Writing']);
  assert.deepEqual(await selectedCorners(list), [isolated, isolated]);
  await list.getByRole('option', { name: /Research/ }).click();
  assert.deepEqual(await selectedCorners(list), [
    firstInRun,
    [false, false, false, false],
    lastInRun,
  ]);
  await list.getByRole('option', { name: /Research/ }).click();
  assert.deepEqual(await selectedCorners(list), [isolated, isolated]);
  await list.getByRole('option', { name: /Research/ }).click();
  await list.getByRole('option', { name: /Writing/ }).click();
  assert.deepEqual(await selectedCorners(list), [firstInRun, lastInRun]);
  assert.deepEqual(await selected(), ['Design', 'Research']);
  assert.ok(await list.getByRole('option', { name: /Archived/ }).isDisabled());
  await trigger.press('Escape');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  assert.ok(
    await page.getByRole('group', { name: 'Multiple, Disabled' }).getByRole('combobox').isDisabled()
  );
  await button(page, 'Reset').click();
  assert.deepEqual(await trigger.locator('.choice-chip').allTextContents(), ['Design', 'Writing']);
  assert.equal(await trigger.locator('.choice-chip svg').count(), 2);
});

test('SelectItem examples are expanded and independently selectable', async t => {
  const page = await open(t, '/components/Select/');
  const states = page.getByRole('region', { name: 'SelectItem states' });
  const single = states.getByRole('listbox', { name: 'Single selection' });
  const multi = states.getByRole('listbox', { name: 'Multiple selections' });
  const values = list => list.locator('[aria-selected=true] [data-option-label]').allTextContents();
  assert.ok(await states.isVisible());
  assert.deepEqual(await values(single), ['Design']);
  assert.deepEqual(await values(multi), ['Design', 'Web development', 'Photography']);
  for (const list of [single, multi]) {
    assert.ok(await list.getByRole('option', { name: /Archived/ }).isDisabled());
    assert.equal(await list.locator('[data-example]').count(), 2);
  }
  await single.focus();
  await single.press('ArrowDown');
  await single.press('Enter');
  assert.deepEqual(await values(single), ['Research']);
  assert.equal(await single.locator('[data-example]').count(), 0);
  for (const topic of ['Design', 'Web development', 'Writing'])
    await multi.getByRole('option', { name: new RegExp(topic) }).click();
  assert.deepEqual(await values(multi), ['Writing', 'Photography']);
  assert.deepEqual(await values(single), ['Research']);
  await button(states, 'Reset items').click();
  assert.deepEqual(await values(single), ['Design']);
  assert.deepEqual(await values(multi), ['Design', 'Web development', 'Photography']);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await states.evaluate(el => el.scrollWidth <= el.clientWidth));
});

test('Combobox searches labels and descriptions and supports keyboard selection', async t => {
  const page = await open(t, '/components/Combobox/', 390);
  const input = page.locator('.stage.new').getByRole('combobox');
  await input.fill('no match here');
  await page.getByRole('status').filter({ hasText: 'No matches' }).waitFor();
  await input.fill('engineering');
  assert.equal(await input.getAttribute('aria-activedescendant'), null);
  assert.equal(await page.getByRole('option').count(), 1);
  await input.press('Enter');
  assert.equal(await input.inputValue(), 'Web development');
  await input.fill('Design');
  await input.press('Escape');
  assert.equal(await input.inputValue(), 'Web development');
  const multiple = page.getByRole('group', { name: 'Multiple, Rest' }).getByRole('combobox');
  await multiple.fill('Design');
  await multiple.press('Enter');
  await multiple.fill('Writing');
  await multiple.press('Enter');
  await multiple.press('Tab');
  assert.equal(await multiple.inputValue(), 'Design, Writing');
});

test('touch choices fit the viewport and commit without a modifier', async t => {
  const page = await open(t, '/components/Select/?mode=new', 390);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  const field = page.getByRole('group', { name: 'Multiple, Rest' });
  const trigger = field.getByRole('combobox');
  async function tap(target) {
    await target.scrollIntoViewIfNeeded();
    const box = await target.boundingBox();
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await tap(trigger);
  const panel = field.getByRole('listbox');
  await panel.waitFor();
  const box = await panel.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 900);
  await tap(panel.getByRole('option', { name: /Design/ }));
  await tap(panel.getByRole('option', { name: /Research/ }));
  assert.deepEqual(await trigger.locator('.choice-chip').allTextContents(), ['Design', 'Research']);
  await tap(trigger);
  await panel.waitFor({ state: 'hidden' });
});

test('SelectItemGroup keeps native optgroups and filters out empty groups', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const demos = page.getByRole('region', { name: 'Groups and submenus' });
  const trigger = demos.getByRole('combobox', { name: 'Grouped choices' });
  const native = demos.locator('select[name=topic]');
  assert.deepEqual(
    await native.locator('optgroup').evaluateAll(groups => groups.map(g => g.label)),
    ['Creative', 'Engineering', 'Archive']
  );
  assert.ok(await native.locator('optgroup[label=Archive]').isDisabled());
  await trigger.click();
  assert.equal(await demos.getByRole('group').count(), 3);
  assert.ok(await demos.getByRole('option', { name: 'Legacy projects' }).isDisabled());
  await trigger.press('End');
  await trigger.press('Enter');
  assert.equal(await native.inputValue(), 'research');
  const search = demos.getByRole('combobox', { name: 'Search groups' });
  await search.fill('creative');
  assert.equal(await demos.getByRole('group').count(), 1);
  assert.equal(await demos.getByRole('option').count(), 2);
  await search.press('Enter');
  await search.fill('web');
  await search.press('Enter');
  await search.press('Escape');
  assert.equal(await search.inputValue(), 'Interfaces, Web development');
  await search.click();
  await demos.getByRole('option', { name: 'Photography' }).click();
  assert.deepEqual(await selectedCorners(demos.getByRole('listbox')), [
    firstInRun,
    lastInRun,
    isolated,
  ]);
});

test('hovering a category opens an aligned flyout without moving the parent menu', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const trigger = page.getByRole('combobox', { name: 'Submenu' });
  await trigger.click();
  const tree = page.getByRole('tree');
  const before = await tree.boundingBox();
  const engineering = tree.getByRole('treeitem', { name: 'Engineering' });
  await engineering.hover();
  const web = tree.getByRole('treeitem', { name: 'Web development' });
  await web.waitFor();
  assert.deepEqual(await tree.boundingBox(), before);
  const row = await engineering.boundingBox();
  const child = await web.boundingBox();
  assert.ok(Math.abs(row.y - child.y) <= 1);
  assert.ok(child.x >= before.x + before.width || child.x + child.width <= before.x);
  assert.ok(child.x >= 0 && child.x + child.width <= page.viewportSize().width);
  assert.equal(await tree.getByRole('button', { name: /Back from/ }).count(), 0);
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await tree.getByRole('treeitem', { name: 'Creative' }).hover();
  const photo = tree.getByRole('treeitem', { name: 'Photography' });
  await photo.waitFor();
  assert.equal(await web.count(), 0);
  await photo.click();
  assert.equal(await trigger.textContent(), 'Photography');
  assert.equal(await tree.isVisible(), false);
});

test('nested Select navigates between levels and submits the chosen leaf', async t => {
  const page = await open(t, '/components/Select/?mode=new#select-groups');
  const demos = page.getByRole('region', { name: 'Groups and submenus' });
  const trigger = demos.getByRole('combobox', { name: 'Submenu' });
  const value = demos.locator('select[name=category]');
  await trigger.click();
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await trigger.press('ArrowDown');
  await trigger.press('ArrowDown');
  await trigger.press('ArrowRight');
  const tree = demos.getByRole('tree');
  assert.equal(await tree.getAttribute('data-split'), 'true');
  await tree.getByRole('treeitem', { name: 'Web development' }).waitFor();
  await trigger.press('Escape');
  assert.ok(await tree.isVisible());
  assert.equal(await value.inputValue(), '');
  await trigger.press('ArrowRight');
  assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
  await trigger.press('ArrowDown');
  await trigger.press('ArrowDown');
  await trigger.press('Enter');
  assert.equal(await value.inputValue(), 'research');
  assert.equal(await trigger.textContent(), 'Research');
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger.click();
  await tree.getByRole('treeitem', { name: 'Creative' }).click();
  assert.equal(await tree.getAttribute('data-split'), 'false');
  const box = await tree.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390);
  await tree.getByRole('button', { name: 'Back from Creative' }).click();
  await tree.getByRole('treeitem', { name: 'Engineering' }).click();
  await tree.getByRole('treeitem', { name: 'Web development' }).click();
  assert.equal(await value.inputValue(), 'web');
});

test('pointer opening leaves focus on the trigger and nests the selected corners', async t => {
  const page = await open(t, '/components/Select/?mode=new', 390);
  for (const pageName of ['Select', 'Combobox']) {
    await visit(page, '/components/' + pageName + '/?mode=new');
    const group = page.getByRole('group', { name: 'Multiple, Filled' });
    const trigger = group.getByRole('combobox');
    assert.equal(await group.locator('.choice-chip svg').count(), 2);
    await trigger.click();
    const list = group.getByRole('listbox');
    assert.ok(await trigger.evaluate(el => document.activeElement === el));
    assert.equal(await trigger.getAttribute('aria-activedescendant'), null);
    assert.equal(await list.locator('[data-active=true]').count(), 0);
    const [outer, inner, padding] = await list.evaluate(el => {
      const panel = getComputedStyle(el);
      const item = getComputedStyle(el.querySelector('[aria-selected=true]'));
      return [panel.borderTopLeftRadius, item.borderTopLeftRadius, panel.paddingLeft].map(
        parseFloat
      );
    });
    assert.ok(inner > 0);
    assert.equal(outer, inner + padding);
    assert.equal(await list.locator('[aria-selected=true] .choice-mark').count(), 2);
    for (const selected of [true, false]) {
      const mark = list.locator(`[aria-selected=${selected}] .choice-mark`).first();
      const [radius, shape] = await mark.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.borderTopLeftRadius, style.getPropertyValue('corner-top-left-shape')];
      });
      assert.equal(radius, '7px');
      if (shape) assert.match(shape, /^(squircle|superellipse\(2\))$/);
    }
    await trigger.press('ArrowDown');
    assert.equal(await list.locator('[data-active=true]').count(), 1);
    await trigger.press('Escape');
    assert.ok(await group.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
});

test('Select animates pointer transitions and keeps keyboard and reduced motion immediate', async t => {
  const page = await open(t, '/components/Select/?mode=new');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const stage = page.locator('.stage.new');
  const trigger = stage.getByRole('combobox');
  const panel = stage.locator('.choice-panel');
  const duration = () => panel.evaluate(el => getComputedStyle(el).transitionDuration);
  await trigger.click();
  assert.match(await duration(), /0\.18s/);
  await trigger.click();
  await panel.waitFor({ state: 'hidden' });
  await trigger.press('Enter');
  assert.equal(await duration(), '0s');
  await trigger.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  assert.equal(await panel.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
});

test('archive preview filters, recovers and fits a phone', async t => {
  const page = await open(t, '/components/Archive/', 390);
  const preview = page.frameLocator('.archive-preview iframe');
  const lead = preview.locator('[data-featured-list]');
  await lead.waitFor();
  await preview.locator('[data-toggle-filters]').click();
  await preview.getByRole('searchbox', { name: 'Search topics' }).fill('web');
  await preview.locator('[data-topic="Web"]').click();
  assert.equal(await lead.isVisible(), false);
  assert.equal(await preview.locator('[data-grid-list] > li:visible').count(), 8);
  await preview.getByRole('searchbox').fill('missing-nonexistent');
  await preview.getByRole('button', { name: 'Clear search and filters' }).click();
  await lead.waitFor();
  assert.ok(await preview.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
});

test('Navbar consolidates old links and previews the mobile menu', async t => {
  const page = await open(t, '/components/Header/?mode=new');
  await page.waitForURL('**/components/Navbar/?mode=new');
  const preview = page.locator('.navbar-preview .new');
  const mobile = page.frameLocator('iframe[title="Mobile navbar"]');
  const desktop = page.frameLocator('iframe[title="Desktop navbar"]');
  const menu = mobile.locator('#mobile-menu');
  await menu.waitFor();
  assert.equal(await menu.locator('[aria-current]').innerText(), 'Blog');
  await desktop.locator('#nav-list a').nth(1).click();
  assert.equal(await desktop.locator('#nav-list [aria-current]').innerText(), 'Projects');
  await desktop.locator('#navbar-theme').click();
  assert.equal(
    await desktop.locator('html').evaluate(el => getComputedStyle(el).colorScheme),
    'dark'
  );
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await preview.evaluate(
        stage =>
          stage.scrollHeight <= stage.clientHeight + 1 && stage.scrollWidth <= stage.clientWidth + 1
      ),
      'All navbar states fit at ' + width
    );
  }
  await mobile.locator('#menu-toggle').click();
  await menu.waitFor({ state: 'hidden' });
  await mobile.locator('#menu-toggle').click();
  await menu.waitFor();
  for (const id of ['MobileMenu', 'SearchButton', 'SiteLogo']) {
    await visit(page, '/components/' + id + '/');
    await page.waitForURL('**/components/Navbar/');
  }
});

test('Footer previews both layouts and languages from legacy links', async t => {
  const page = await open(t, '/components/FooterSocialLink/?mode=new');
  await page.waitForURL('**/components/Footer/?mode=new');
  const previews = ['Desktop', 'Mobile'].map(size =>
    page.frameLocator('iframe[title="' + size + ' Footer"]')
  );
  for (const preview of previews) {
    await preview.getByRole('link', { name: 'Back to top' }).waitFor();
    assert.equal(await preview.getByRole('link', { name: 'Get in touch' }).count(), 0);
  }
  await button(page, 'ไทย').click();
  for (const preview of previews) {
    await preview.getByRole('link', { name: 'กลับขึ้นด้านบน' }).waitFor();
    assert.equal(await preview.getByRole('link', { name: 'ติดต่อผม' }).count(), 0);
  }
  await visit(page, '/components/FooterWebringLink/');
  await page.waitForURL('**/components/Footer/');
});

test('SearchModal shares the site dialog across eight example states', async t => {
  const page = await open(t, '/components/SearchHeader/?mode=new');
  await page.waitForURL('**/components/SearchModal/?mode=new');
  const controls = page.getByRole('group', { name: 'Search state' });
  const demo = page.frameLocator('iframe[title="Interactive site search"]');
  const input = demo.getByRole('combobox', { name: 'Universal search' });
  await demo.getByText('Suggested pages').waitFor();
  await button(controls, 'With history').click();
  await button(demo, 'Use recent search AI').click();
  await demo.getByRole('row').first().waitFor();
  await button(demo, 'Clear search').click();
  await button(demo, 'Clear recent searches').click();
  await button(demo, 'Use recent search AI').waitFor({ state: 'hidden' });
  await button(controls, 'Results').click();
  await demo.getByRole('row').nth(3).waitFor();
  await input.press('ArrowDown');
  const second = demo.getByRole('row').nth(1);
  assert.equal(await input.getAttribute('aria-activedescendant'), await second.getAttribute('id'));
  const title = await second.getByRole('heading').textContent();
  await input.press('Enter');
  await demo.getByText('Opened ' + title).waitFor();
  await button(controls, 'Filtered').click();
  await demo.getByText('2 results').waitFor();
  await demo.getByRole('combobox', { name: 'Filters, 2 selected' }).click();
  assert.equal(await demo.getByRole('option').locator('.choice-icon svg').count(), 6);
  await demo.getByRole('option', { name: 'All 5' }).click();
  await demo.getByText('5 results').waitFor();
  const blog = demo.getByRole('option', { name: 'Blog 1' });
  await blog.click();
  assert.equal(await blog.getAttribute('aria-selected'), 'true');
  await demo.getByRole('option', { name: 'Talks 1' }).click();
  await page.keyboard.press('Escape');
  await demo.getByRole('combobox', { name: 'Filters, 2 selected' }).waitFor();
  await demo.getByText('2 results').waitFor();
  await button(controls, 'Tag search').click();
  await demo.getByRole('button', { name: /^#Agents / }).click();
  assert.equal(await input.inputValue(), '#Agents');
  await button(controls, 'No matches').click();
  await demo.getByRole('status').filter({ hasText: '1 result for “Flutter”' }).waitFor();
  await button(demo, 'Clear filters').click();
  await demo.getByText('1 result').waitFor();
  assert.equal(await input.inputValue(), 'Flutter');
  await input.fill('#evaluation');
  await button(demo, 'Search without #').click();
  assert.equal(await input.inputValue(), 'evaluation');
  await demo.getByRole('row').first().waitFor();
  await input.fill('nonesuchzzz');
  await button(demo, 'Edit search').click();
  assert.ok(
    await input.evaluate(
      el =>
        el === document.activeElement &&
        el.selectionStart === 0 &&
        el.selectionEnd === el.value.length
    )
  );
  await button(controls, 'Loading').click();
  await demo.getByText('Loading search results').waitFor({ state: 'attached' });
  await button(controls, 'Error').click();
  await demo.getByRole('alert').filter({ hasText: 'Search couldn’t load' }).waitFor();
  assert.ok(await demo.getByRole('combobox', { name: 'Filters' }).isDisabled());
  await button(demo, 'Retry').click();
  await demo.getByText('5 results').waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  const dialog = demo.getByRole('dialog');
  assert.equal(await dialog.locator('.glass-input').evaluate(el => el.offsetHeight), 46);
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  await input.press('Escape');
  await button(demo, 'Open search').click();
  await dialog.waitFor();
  await visit(page, '/components/SearchResultList/');
  await page.waitForURL('**/components/SearchModal/#SearchResultList');
  await page.locator('#SearchResultList').waitFor();
});
