import { existsSync } from 'node:fs';
import { before, after } from 'node:test';
import { preview } from 'astro';
import { chromium, firefox, webkit } from 'playwright';
export function launch() {
  if (process.env.SITE_BROWSER === 'firefox') return firefox.launch();
  if (process.env.SITE_BROWSER === 'webkit') return webkit.launch();
  return chromium.launch(
    existsSync(chromium.executablePath()) || process.env.CI ? {} : { channel: 'chrome' }
  );
}
export function start(library) {
  const fixture = {};
  before(async () => {
    fixture.server = await preview({
      ...(library ? { root: 'docs/app' } : { outDir: process.env.BUILD_DIR ?? 'dist' }),
      server: { host: '127.0.0.1', port: 0 },
      logLevel: 'silent',
    });
    fixture.origin = 'http://127.0.0.1:' + fixture.server.port;
    fixture.browser = await launch();
  });
  after(async () => {
    await fixture.browser?.close();
    await fixture.server?.stop();
  });
  return fixture;
}

export async function testPage(fixture, t, library, width, options = {}) {
  const page = await fixture.browser.newPage({
    baseURL: fixture.origin,
    viewport: { width, height: library ? 900 : 844 },
    reducedMotion: 'reduce',
    ...options,
  });
  page.setDefaultTimeout(library ? 6000 : 5000);
  if (process.env.CI) await page.context().tracing.start({ screenshots: true, snapshots: true });
  t.after(async () => {
    try {
      if (process.env.CI)
        await page
          .context()
          .tracing.stop(
            t.passed
              ? {}
              : { path: 'output/playwright/traces/' + t.name.replace(/[^a-z0-9-]/gi, '_') + '.zip' }
          );
    } finally {
      await page.close();
    }
  });
  return page;
}
