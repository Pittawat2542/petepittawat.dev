import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { preview } from 'astro';
import pixelmatch from 'pixelmatch';
import sharp from 'sharp';
import { launch } from './fixture.mjs';
const output = 'output/playwright/compare';
mkdirSync(output, { recursive: true });
const roots = process.argv.slice(2).map(p => resolve(p));
if (roots.length !== 2) throw Error('Specify base and candidate build directories');
const names = ['base', 'candidate'];
function inventory(dir) {
  const files = {};
  for (const path of readdirSync(dir, { recursive: true }).sort()) {
    if (!/\.(?:html|css|js|png|webp|svg|jpg)$/.test(path)) continue;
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
    await page.goto(route);
    await page.locator('main').waitFor();
    await page.addStyleTag({
      content:
        '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}.skip-link:not(:focus){visibility:hidden}',
    });
    if (state === 'search') {
      await page.locator('#navbar-search').click();
      await page.getByRole('combobox', { name: 'Universal search' }).fill('Flutter');
      await page.getByRole('dialog').getByRole('link').first().waitFor();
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
    await page.waitForLoadState('networkidle');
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
    ['/blog/', 1440, 'dark', 'search']
  );
  for (const job of jobs) {
    if (process.env.COMPARE_ROUTE && job[0] !== process.env.COMPARE_ROUTE) continue;
    const key = job.join('-').replaceAll('/', '_');
    // Chrome may sample a scaled WebP differently on its first raster pass.
    for (let attempt = 0; attempt < 3; attempt++) {
      const images = await Promise.all(
        servers.map(async (s, i) =>
          sharp(
            await capture(
              'http://127.0.0.1:' + s.port,
              ...job,
              output + '/' + key + '-' + names[i] + '.png'
            )
          )
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true })
        )
      );
      const [
        {
          info: { width, height },
          data: a,
        },
        { info, data: b },
      ] = images;
      if (width !== info.width || height !== info.height) {
        failures.push([key, 'dimensions']);
        break;
      }
      const diff = Buffer.alloc(a.length);
      const count = pixelmatch(a, b, diff, width, height, { threshold: 0.08 });
      if (count) {
        if (attempt < 2) {
          console.warn(key, count, 'rechecking raster');
          continue;
        }
        failures.push([key, count]);
        await sharp(diff, { raw: { width, height, channels: 4 } })
          .png()
          .toFile(output + '/' + key + '-diff.png');
      }
      console.log(key, count);
      break;
    }
  }
} finally {
  await browser.close();
  await Promise.all(servers.map(s => s.stop()));
}
if (failures.length) throw Error(JSON.stringify(failures));
