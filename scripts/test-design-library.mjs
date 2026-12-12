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
  assert.equal(components.length, 103);
  assert.equal(new Set(components.map(c => c.category)).size, 11);
  assert.equal(screens.length, 22);
  assert.equal(readdirSync(dist + '/foundations').length, 10);
  assert.equal(readdirSync(dist + '/assets/screen-previews').length, 43);
  for (const c of components)
    assert.ok(existsSync(dist + '/components/' + c.id + '/index.html'), c.id);
  for (const s of screens) {
    for (const part of s.parts)
      assert.ok(
        components.some(c => c.id === part),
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
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute('aria-label')),
    'Search'
  );
  await visit(page, '/components/');
  assert.equal(await page.locator('article.card').count(), 103);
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
  await page.getByText('1 of 103 components', { exact: true }).waitFor();
  assert.equal(await page.locator('article.card').count(), 1);
});
test('legacy links, screen sync and relationships', async t => {
  const page = await open(t, '/screen-layouts.html#screen=home&layout=both');
  await page.waitForURL(/screens\/home/);
  await page.waitForFunction(() => document.querySelector('.scaled')?.offsetHeight > 1000);
  await page
    .locator('.scroll')
    .first()
    .evaluate(el => {
      el.scrollTop = 400;
    });
  await page.waitForFunction(() => document.querySelectorAll('.scroll')[1].scrollTop > 100);
  await button(page, 'Sync scroll').click();
  await page.locator('.links a[href^="/components/Header/"]').click();
  await page.locator('.links a[href^="/screens/home/"]').waitFor();
  await visit(page, '/shared-components.html#item=Chip');
  await page.waitForURL(/components\/Badge/);
  await visit(page, '/screens/menu/');
  assert.equal(await button(page, 'Desktop').count(), 0);
  assert.equal(await page.locator('.scroll img').getAttribute('width'), '390');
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
      await page.goto('/preview/screen/?id=' + screen.id + '&device=' + device);
      await page.locator('#mock > *').first().waitFor({ state: 'attached' });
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
    assert.ok((await frame.locator('#code').textContent()).includes('--ds-'), name);
    for (const link of await frame
      .locator('#' + name + ' a')
      .evaluateAll(links => links.map(a => a.pathname))) {
      assert.ok(existsSync(dist + link), link);
    }
  }
  for (const c of components.filter(c => c.reference)) {
    await visit(page, '/components/' + c.id + '/');
    await page.locator('.state-row').first().waitFor();
  }
});

test('approved form decisions link to the interactive components', async t => {
  const page = await open(t, '/philosophy/decisions/');
  for (const [index, name] of [
    'Input',
    'Textarea',
    'Label',
    'Switch',
    'Select',
    'Combobox',
  ].entries()) {
    const heading = page.locator('[id="' + (13 + index) + '--' + name.toLowerCase() + '"]');
    assert.equal(await heading.locator('+ p a').getAttribute('href'), '/components/' + name + '/');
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
    const hint = page.locator('.stage.new .site-tip.' + side.toLowerCase());
    assert.equal(await settled(hint, 'opacity'), '1');
    await page.keyboard.press('Escape');
    assert.equal(await settled(hint, 'opacity'), '0');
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

test('component part links open the corresponding parent example', async t => {
  const page = await open(t, '/components/DropdownMenu/');
  for (const [parent, part, count] of [
    ['DropdownMenu', 'DropdownMenuRadioItem', 14],
    ['Dialog', 'DialogTitle', 6],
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
