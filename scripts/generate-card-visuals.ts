import { Buffer } from 'node:buffer';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

import { blogCardSources } from './validate-cover-assets.ts';

import {
  createContentImageHash,
  createContentImageInputHash,
  renderCoverWebp,
} from './content-image.ts';

import {
  cardVisualModes,
  getCardVisualPath,
  createCardVisualHash,
  renderCardVisualSvg,
  resolveCardVisualSpec,
  toProjectCardVisualInput,
  toPublicationCardVisualInput,
  toTalkCardVisualInput,
  type CardVisualManifest,
} from '../src/lib/card-visual/index.ts';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_FILE = path.join(ROOT, 'public', 'visual', 'cards', 'manifest.json');
const PROJECTS_FILE = path.join(ROOT, 'src', 'content', 'projects', 'projects.json');
const PUBLICATIONS_FILE = path.join(ROOT, 'src', 'content', 'publications', 'publications.json');
const TALKS_FILE = path.join(ROOT, 'src', 'content', 'talks', 'talks.json');

type ProjectJson = {
  title: string;
  tags: string[];
  type?: string | undefined;
  year: number;
};

type PublicationJson = {
  title: string;
  tags: string[];
  type: string;
  year: number;
};

type TalkJson = {
  date: string;
  title: string;
  tags: string[];
  mode?: string | undefined;
};

await generate();

async function generate() {
  const [projects, publications, talks, manifest] = await Promise.all([
    readJsonArray<ProjectJson>(PROJECTS_FILE),
    readJsonArray<PublicationJson>(PUBLICATIONS_FILE),
    readJsonArray<TalkJson>(TALKS_FILE),
    loadManifest(),
  ]);

  const specs = [
    ...(await blogCardSources()).map(entry => entry.spec),
    ...projects.map(item => resolveCardVisualSpec(toProjectCardVisualInput(item))),
    ...publications.map(item => resolveCardVisualSpec(toPublicationCardVisualInput(item))),
    ...talks.map(item => resolveCardVisualSpec(toTalkCardVisualInput(item))),
  ];

  const variants = specs.flatMap(spec =>
    cardVisualModes.map(mode => ({
      spec,
      mode,
      imagePath: getCardVisualPath(spec, mode),
      key: mode === 'dark' ? spec.manifestKey : spec.manifestKey + ':light',
    }))
  );

  // Preview all artwork without changing published images or cache entries.
  if (process.argv.includes('--export-svg')) {
    const directory = path.join(ROOT, 'output', 'card-visuals');
    for (const { spec, mode, imagePath } of variants) {
      const folder = path.join(directory, spec.collection);
      await fs.mkdir(folder, { recursive: true });
      await fs.writeFile(
        path.join(folder, path.basename(imagePath, '.webp') + '.svg'),
        renderCardVisualSvg(spec, mode)
      );
    }
    console.log(`Exported ${variants.length} SVGs to ${directory}`);
    return;
  }

  const updatedManifest: CardVisualManifest = {};
  let generatedCount = 0;
  let skippedCount = 0;

  for (const { spec, mode, imagePath, key } of variants) {
    const outPath = path.join(PUBLIC_DIR, imagePath.replace(/^\//, ''));
    const source = Buffer.from(renderCardVisualSvg(spec, mode));
    const hash = createContentImageHash(source, createCardVisualHash(spec));
    const inputHash = createContentImageInputHash(source, createCardVisualHash(spec));
    const fileExists = await exists(outPath);
    const previous = manifest[key];
    const unchangedInput = previous?.inputHash
      ? previous.inputHash === inputHash
      : (mode === 'dark' && previous?.hash === createCardVisualHash(spec)) ||
        previous?.hash === hash;
    const isStale = !fileExists || !unchangedInput || process.argv.includes('--refresh');
    const previousGeneratedAt = manifest[key]?.generatedAt;

    if (isStale) {
      await fs.mkdir(path.dirname(outPath), { recursive: true });
      await fs.writeFile(outPath, await renderCoverWebp(source, true));
      generatedCount += 1;
      console.log(`Card visual generated: ${path.relative(ROOT, outPath)}`);
    } else {
      skippedCount += 1;
      console.log(`Card visual skipped: ${path.relative(ROOT, outPath)}`);
    }

    updatedManifest[key] = {
      hash: !isStale && previous ? previous.hash : hash,
      inputHash,
      generatedAt: !isStale && previousGeneratedAt ? previousGeneratedAt : new Date().toISOString(),
    };
  }

  await fs.mkdir(path.dirname(MANIFEST_FILE), { recursive: true });
  await fs.writeFile(MANIFEST_FILE, JSON.stringify(updatedManifest, null, 2));

  console.log(
    `Card visual generation complete: ${generatedCount} generated, ${skippedCount} skipped`
  );
}

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  const content = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(content) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error(`${path.relative(ROOT, filePath)} must contain a JSON array.`);
  }

  return parsed as T[];
}

async function loadManifest(): Promise<CardVisualManifest> {
  try {
    const content = await fs.readFile(MANIFEST_FILE, 'utf8');
    return JSON.parse(content) as CardVisualManifest;
  } catch {
    return {};
  }
}

async function exists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
