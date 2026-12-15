import {
  realpathSync,
  statSync,
  rmSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { preview } from 'astro';
import pixelmatch from 'pixelmatch';
import sharp from 'sharp';
import { launch } from './fixture.mjs';

function comparePixels(a, b) {
  const { width, height } = a.info;
  if (width !== b.info.width || height !== b.info.height) return { count: 'dimensions' };
  const diff = Buffer.alloc(a.data.length);
  const count = pixelmatch(a.data, b.data, diff, width, height, { threshold: 0.08 });
  return { count, diff: count ? diff : undefined };
}

const output = 'output/playwright/compare';
mkdirSync(output, { recursive: true });
const roots = process.argv.slice(2).map(p => realpathSync(p));
if (roots.length !== 2) throw Error('Specify base and candidate build directories');
const names = ['base', 'candidate'];
if (process.env.CI && process.env.COMPARE_ROUTE) throw Error('CI must run all visual scenarios');
const results = {};

async function saveDiff(path, result, { info: { width, height } }) {
  if (result.count && result.diff)
    await sharp(result.diff, { raw: { width, height, channels: 4 } })
      .png()
      .toFile(path);
}

function inventory(dir) {
  const files = {};
  for (const path of readdirSync(dir, { recursive: true }).sort()) {
    if (!statSync(join(dir, path)).isFile()) continue;
    const bytes = readFileSync(join(dir, path));
    files[path] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }
  const destinations = JSON.parse(readFileSync(join(dir, 'search.json'))).items.map(
    ({ id, localizedUrl, alternateUrl }) => ({ id, localizedUrl, alternateUrl })
  );
  return { files, destinations };
}

const servers = [];
const browser = await launch();
const failures = [];

async function capture(origin, route, width, theme, state, path) {
  const page = await browser.newPage({
    baseURL: origin,
    viewport: { width, height: 844 },
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: theme,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
  try {
    await page.clock.setFixedTime(new Date('2026-12-14T06:00:00Z'));
    await page.addInitScript(value => localStorage.setItem('site-theme', value), theme);
    if (state === 'error') await page.route('**/search.json', r => r.fulfill({ status: 503 }));
    if (state === 'loading') await page.route('**/search.json', () => {});
    await page.goto(route);
    await page.locator('main').waitFor();
    await page.addStyleTag({
      content:
        '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}.skip-link:not(:focus){visibility:hidden}',
    });
    if (state === 'choice') {
      await page.getByRole('combobox', { name: 'Filter by year' }).click();
      await page.getByRole('listbox').first().waitFor();
    }
    if (['search', 'empty', 'loading', 'error'].includes(state)) {
      await page.locator('#navbar-search').click();
      await page
        .getByRole('combobox', { name: 'Universal search' })
        .fill(state === 'empty' ? 'z'.repeat(120) : 'Flutter');
      const dialog = page.getByRole('dialog');
      if (state === 'search') await dialog.getByRole('row').first().waitFor();
      if (state === 'empty') await dialog.getByRole('button', { name: 'Edit search' }).waitFor();
      if (state === 'loading') await dialog.getByText('Loading search results').waitFor();
      if (state === 'error') await dialog.getByRole('alert').waitFor();
    }
    if (state === 'hover') await page.locator('main a:has(picture)').first().hover();
    if (state === 'focus') await page.keyboard.press('Tab');
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map(img => {
          img.loading = 'eager';
          return img.decode().catch(() => {});
        })
      );
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    // A full-page capture can itself trigger responsive observers and lazy layout.
    if (state !== 'loading') await page.waitForLoadState('networkidle');
    await page.screenshot({ fullPage: state === 'full', animations: 'disabled' });
    await page.evaluate(() => document.fonts.ready);
    return await page.screenshot({ path, fullPage: state === 'full', animations: 'disabled' });
  } finally {
    await page.close();
  }
}

try {
  for (const [index, dir] of roots.entries()) {
    writeFileSync(output + '/' + names[index] + '.json', JSON.stringify(inventory(dir), null, 2));
    servers.push(
      await preview({ outDir: dir, server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' })
    );
  }
  const routes = [
    '/',
    '/th/',
    '/about/',
    '/blog/',
    '/blog/the-common-language-of-knowledge/',
    '/th/blog/the-common-language-of-knowledge/',
    '/projects/',
    '/talks/',
    '/publications/',
    '/tags/',
    '/series/',
    '/404.html',
  ];
  const jobs = routes.flatMap((route, i) => [
    [route, 390, 'dark', i < 3 ? 'full' : 'page'],
    [route, 1440, 'light', i < 3 ? 'full' : 'page'],
  ]);
  for (const width of [699, 700, 701, 759, 760, 761, 768, 1024])
    jobs.push(['/', width, 'dark', 'page']);
  jobs.push(
    ['/blog/', 1024, 'light', 'hover'],
    ['/projects/', 768, 'dark', 'focus'],
    ['/blog/', 1440, 'dark', 'search'],
    ['/blog/', 390, 'light', 'empty'],
    ['/blog/', 768, 'dark', 'loading'],
    ['/blog/', 1024, 'light', 'error'],
    ['/projects/', 1440, 'dark', 'choice'],
    ['/projects/?year=2025', 1440, 'dark', 'page'],
    ['/th/blog/the-common-language-of-knowledge/', 390, 'light', 'focus']
  );
  for (const job of jobs) {
    if (process.env.COMPARE_ROUTE && job[0] !== process.env.COMPARE_ROUTE) continue;
    const key = job.join('-').replace(/[^a-zA-Z0-9.-]/g, '_');
    if (Object.hasOwn(results, key)) throw Error('Duplicate visual scenario: ' + key);
    const captures = [servers[0], servers[1]];
    const prefix = join(output, key);
    rmSync(prefix + '-diff.png', { force: true });
    // Chrome may sample a scaled WebP differently on its first raster pass.
    for (let attempt = 0; attempt < 3; attempt++) {
      const [base, candidate] = await Promise.all(
        captures.map(async (s, i) =>
          sharp(
            await capture('http://127.0.0.1:' + s.port, ...job, prefix + '-' + names[i] + '.png')
          )
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true })
        )
      );
      const result = comparePixels(base, candidate);
      if (result.count && result.count !== 'dimensions' && attempt < 2) {
        console.warn(key, result.count, 'rechecking raster');
        continue;
      }
      if (result.count) {
        failures.push([key, result.count]);
        await saveDiff(prefix + '-diff.png', result, base);
      }
      results[key] = {
        dimensions: [
          [base.info.width, base.info.height],
          [candidate.info.width, candidate.info.height],
        ],
        difference: result.count,
      };
      console.log(key, result.count);
      break;
    }
  }
  if (!Object.keys(results).length) throw Error('No visual scenarios matched');
} finally {
  writeFileSync(join(output, 'results.json'), JSON.stringify({ results }, null, 2));
  await browser.close();
  await Promise.all(servers.map(s => s.stop()));
}
if (failures.length) throw Error(JSON.stringify(failures));
