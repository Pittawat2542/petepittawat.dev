import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { pageOgEntries, pageOgImagePath } from '../src/lib/page-og.ts';
import { pageArtwork } from './page-artwork.ts';
import { readIllustration } from './read-illustration.ts';
import { createSocialRenderer, socialArtwork } from './blog-og.ts';
import { CONTENT_IMAGE_VERSION } from './content-image.ts';

import {
  extractBlogFrontmatter,
  readJsonManifest,
  type BlogFrontmatter,
} from './asset-manifest.ts';
import { getBlogOgImagePath, getBlogOgManifestKey } from '../src/lib/blog-cover/index.ts';
import { collectBlogFiles, pathExists, sha256Hex } from './asset-manifest.ts';

const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_FILE = path.join(ROOT, 'public', 'og', 'manifest.json');
const RENDER_VERSION = `blog-og-v3:${CONTENT_IMAGE_VERSION}`;
type OgManifest = Record<string, { hash: string; generatedAt: string; inputHash?: string }>;
const verbose = process.argv.includes('--verbose');

const renderer = createSocialRenderer();
try {
  await generate();
} finally {
  await renderer.close();
}

async function generate() {
  const [files, manifest] = await Promise.all([
    collectBlogFiles(BLOG_DIR),
    readJsonManifest<OgManifest>(MANIFEST_FILE),
  ]);
  const posts = await Promise.all(
    files.map(async file => {
      const frontmatter = extractBlogFrontmatter(await fs.readFile(file, 'utf8'));
      if (!frontmatter)
        throw new Error(`Invalid blog cover metadata in ${path.relative(ROOT, file)}`);
      return { file, frontmatter };
    })
  );

  const pagesOnly = process.argv.includes('--pages-only');
  const updatedManifest: OgManifest = pagesOnly
    ? Object.fromEntries(Object.entries(manifest).filter(([key]) => !key.startsWith('page:')))
    : {};
  let generatedCount = 0;
  let skippedCount = 0;

  for (const { file, frontmatter } of pagesOnly ? [] : posts) {
    const coverPath = path.resolve(path.dirname(file), frontmatter.coverImage);
    const art = await readIllustration(frontmatter.translationKey);
    const source = art === undefined ? await fs.readFile(coverPath) : Buffer.from(art);
    const social = socialArtwork(frontmatter, source, art !== undefined, coverPath);
    const sourceHash = sha256Hex(renderer.hash, JSON.stringify(social));
    const manifestKey = getBlogOgManifestKey({
      lang: frontmatter.lang,
      routeSlug: frontmatter.routeSlug,
    });
    const outPath = path.join(
      PUBLIC_DIR,
      getBlogOgImagePath({ lang: frontmatter.lang, routeSlug: frontmatter.routeSlug }).replace(
        /^\//,
        ''
      )
    );
    const currentHash = createPostHash(frontmatter, sourceHash);
    const inputHash = createPostHash(frontmatter, sourceHash, 'blog-input-v1');
    await sync(manifestKey, outPath, social, currentHash, inputHash);
  }

  const tags = posts.flatMap(({ frontmatter }) => (frontmatter.draft ? [] : frontmatter.tags));
  for (const [route, title] of pageOgEntries(tags)) {
    const svg = await pageArtwork(route);
    const social: ReturnType<typeof socialArtwork> = {
      title,
      lang: route === 'th' ? 'th' : 'en',
      published: '',
      tags: [],
      vector: true,
      src: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'),
    };
    const hash = sha256Hex(RENDER_VERSION, renderer.hash, JSON.stringify(social));
    await sync(`page:${route}`, path.join(PUBLIC_DIR, pageOgImagePath(route)), social, hash, hash);
  }

  async function sync(
    manifestKey: string,
    outPath: string,
    social: ReturnType<typeof socialArtwork>,
    currentHash: string,
    inputHash: string
  ) {
    const previous = manifest[manifestKey];
    const unchangedInput = previous?.inputHash === inputHash;
    const fileExists = await pathExists(outPath);
    const isUnchanged = fileExists && unchangedInput && !process.argv.includes('--refresh');

    if (!isUnchanged) {
      await fs.mkdir(path.dirname(outPath), { recursive: true });
      await fs.writeFile(outPath, await renderer.render(social));
      generatedCount += 1;
      console.log(`OG synced: ${path.relative(ROOT, outPath)}`);
    } else {
      skippedCount += 1;
      if (verbose) console.log(`OG skipped: ${path.relative(ROOT, outPath)}`);
    }

    updatedManifest[manifestKey] = {
      hash: isUnchanged && previous ? previous.hash : currentHash,
      inputHash,
      generatedAt:
        isUnchanged && manifest[manifestKey]?.generatedAt
          ? manifest[manifestKey].generatedAt
          : new Date().toISOString(),
    };
  }

  await fs.mkdir(path.dirname(MANIFEST_FILE), { recursive: true });
  await fs.writeFile(MANIFEST_FILE, JSON.stringify(updatedManifest, null, 2));

  console.log(`OG sync complete: ${generatedCount} generated, ${skippedCount} skipped`);
}

function createPostHash(
  frontmatter: BlogFrontmatter,
  sourceHash: string,
  version = RENDER_VERSION
) {
  return crypto
    .createHash('sha1')
    .update(
      JSON.stringify({
        version,
        title: frontmatter.title,
        lang: frontmatter.lang,
        routeSlug: frontmatter.routeSlug,
        coverImage: frontmatter.coverImage,
        sourceHash,
      })
    )
    .digest('hex');
}
