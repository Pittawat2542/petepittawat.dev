import { existsSync } from 'node:fs';
import { before, after } from 'node:test';
import { preview } from 'astro';
import { chromium } from 'playwright';
export function launch() {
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
