import { Buffer } from 'node:buffer';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { cardArtwork } from './blog-illustration.ts';
import {
  cardVariants,
  mapWithConcurrency,
  pathExists,
  readJsonManifest,
} from './asset-manifest.ts';

import {
  createContentImageHash,
  createContentImageInputHash,
  renderCoverWebp,
} from './content-image.ts';

import {
  createCardVisualHash,
  isCardVisualStale,
  type CardVisualManifest,
} from '../src/lib/card-visual/index.ts';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_FILE = path.join(ROOT, 'public', 'visual', 'cards', 'manifest.json');

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  await generate();
}

export async function generate() {
  const verbose = process.argv.includes('--verbose');
  const refresh = process.argv.includes('--refresh');
  const [manifest, variants] = await Promise.all([
    readJsonManifest<CardVisualManifest>(MANIFEST_FILE),
    cardVariants(),
  ]);

  // Preview all artwork without changing published images or cache entries.
  if (process.argv.includes('--export-svg')) {
    const directory = path.join(ROOT, 'output', 'card-visuals');
    await mapWithConcurrency(variants, 6, async ({ spec, tags, mode, imagePath }) => {
      const folder = path.join(directory, spec.collection);
      await fs.mkdir(folder, { recursive: true });
      await fs.writeFile(
        path.join(folder, path.basename(imagePath, '.webp') + '.svg'),
        await cardArtwork(spec, mode, tags)
      );
    });
    console.log(`Exported ${variants.length} SVGs to ${directory}`);
    return;
  }

  let generatedCount = 0;
  let skippedCount = 0;
  const manifestEntries = await mapWithConcurrency(
    variants,
    4,
    async ({ spec, tags, mode, imagePath, key }) => {
      const outPath = path.join(PUBLIC_DIR, imagePath.replace(/^\//, ''));
      const source = Buffer.from(await cardArtwork(spec, mode, tags));
      const hash = createContentImageHash(source, createCardVisualHash(spec));
      const inputHash = createContentImageInputHash(source, createCardVisualHash(spec));
      const fileExists = await pathExists(outPath);
      const previous = manifest[key];
      const stale =
        refresh || isCardVisualStale(spec, manifest, fileExists, { key, hash, inputHash, mode });

      if (stale) {
        await fs.mkdir(path.dirname(outPath), { recursive: true });
        await fs.writeFile(outPath, await renderCoverWebp(source, true));
        generatedCount += 1;
        console.log(`Card visual generated: ${path.relative(ROOT, outPath)}`);
      } else {
        skippedCount += 1;
        if (verbose) console.log(`Card visual skipped: ${path.relative(ROOT, outPath)}`);
      }

      return [
        key,
        {
          hash: !stale && previous ? previous.hash : hash,
          inputHash,
          generatedAt:
            !stale && previous?.generatedAt ? previous.generatedAt : new Date().toISOString(),
        },
      ] as const;
    }
  );

  const updatedManifest: CardVisualManifest = Object.fromEntries(manifestEntries);
  await fs.mkdir(path.dirname(MANIFEST_FILE), { recursive: true });
  await fs.writeFile(MANIFEST_FILE, JSON.stringify(updatedManifest, null, 2));

  console.log(
    `Card visual generation complete: ${generatedCount} generated, ${skippedCount} skipped`
  );
}
