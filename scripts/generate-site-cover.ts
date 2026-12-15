import fs from 'node:fs/promises';
import path from 'node:path';

import { SITE_CONFIG } from '../src/lib/constants.ts';
import { chromium } from 'playwright';
import { readJsonManifest } from './asset-manifest.ts';
import {
  COVER_WIDTH,
  COVER_HEIGHT,
  createContentImageHash,
  renderCoverJpeg,
  renderCoverPng,
} from './content-image.ts';

const root = process.cwd();
const sourcePath = path.join(root, 'public/visual/site/home-cover.png');
const outputPath = path.join(root, 'public/home-og-image.jpeg');
const manifestPath = path.join(root, 'public/visual/site/manifest.json');

if (process.argv.includes('--prompt')) {
  console.log(`Draw a ${COVER_WIDTH}×${COVER_HEIGHT} navy night sky over mountain ridges and a lit observatory.
Use stars to draw a neural network on the left and a processor on the right.
Shade the scenery with #010519 at 35% opacity. Above the shade, center the
Browline icon, ${SITE_CONFIG.title.toLowerCase()} in Anuphan, and “Research. Build. Understand.”
in smaller Noto Serif. Center ${SITE_CONFIG.author} near the bottom.`);
} else {
  await generate();
}

async function generate() {
  // SVG images cannot load external fonts. Embed the same local faces as the approved preview.
  const [svg, heading, serif] = await Promise.all([
    fs.readFile('src/assets/og/home.svg', 'utf8'),
    fs.readFile('node_modules/@fontsource/anuphan/files/anuphan-latin-600-normal.woff2', 'base64'),
    fs.readFile(
      'node_modules/@fontsource/noto-serif/files/noto-serif-latin-400-normal.woff2',
      'base64'
    ),
  ]);
  if (!svg.includes('<defs>')) {
    throw new Error('Expected <defs> in src/assets/og/home.svg.');
  }
  const artwork = Buffer.from(
    svg.replace(
      '<defs>',
      `<defs><style>
    @font-face{font-family:"Anuphan";font-weight:600;src:url(data:font/woff2;base64,${heading}) format("woff2")}
    @font-face{font-family:"Noto Serif";font-weight:400;src:url(data:font/woff2;base64,${serif}) format("woff2")}
  </style>`
    )
  );
  const hash = createContentImageHash(artwork, 'site-cover-jpeg-94-444');
  const previous = await readJsonManifest<{ hash?: string }>(manifestPath);
  const outputExists = await Promise.all([fs.access(sourcePath), fs.access(outputPath)]).then(
    () => true,
    () => false
  );

  if (outputExists && previous.hash === hash) {
    console.log('Site cover skipped: public/home-og-image.jpeg');
    return;
  }

  const browser = await chromium.launch();
  let source: Buffer;
  try {
    const page = await browser.newPage({
      viewport: { width: COVER_WIDTH, height: COVER_HEIGHT },
      offline: true,
    });
    await page.setContent(
      `<body style="margin:0"><img src="data:image/svg+xml;base64,${artwork.toString('base64')}">`
    );
    await page.evaluate(() => document.images[0]?.decode());
    source = await renderCoverPng(await page.screenshot());
  } finally {
    await browser.close();
  }
  await Promise.all([
    fs.mkdir(path.dirname(sourcePath), { recursive: true }),
    fs.mkdir(path.dirname(outputPath), { recursive: true }),
    fs.mkdir(path.dirname(manifestPath), { recursive: true }),
  ]);
  await fs.writeFile(sourcePath, source);
  await fs.writeFile(outputPath, await renderCoverJpeg(source));
  await fs.writeFile(
    manifestPath,
    JSON.stringify({ hash, generatedAt: new Date().toISOString() }, null, 2) + '\n'
  );
  console.log('Site cover generated: public/home-og-image.jpeg');
}
