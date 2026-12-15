import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { getBlogOgImagePath } from '../src/lib/blog-cover/index.ts';
import { pageOgEntries, pageOgImagePath } from '../src/lib/page-og.ts';
import { cardVariants, extractBlogFrontmatter } from './asset-manifest.ts';
const ROOT = process.cwd();
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');
const PUBLIC_DIR = path.join(ROOT, 'public');
const errors: string[] = [];

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMain) {
  await validate();

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(error);
    }
    process.exitCode = 1;
  } else {
    console.log('Cover asset validation complete.');
  }
}

async function validate() {
  await assertImageDimensions(
    path.join(PUBLIC_DIR, 'home-og-image.jpeg'),
    1200,
    630,
    'Site cover invalid'
  );
  const tags = await validateBlogCoverReferences();
  for (const [route] of pageOgEntries(tags)) {
    await assertImageDimensions(
      path.join(PUBLIC_DIR, pageOgImagePath(route)),
      1200,
      630,
      `Page OG image invalid for /${route}`
    );
  }
  await validateCardVisualReferences();
}

async function validateBlogCoverReferences() {
  const files = await collectContentFiles(BLOG_DIR);
  const tags = new Set<string>();

  for (const file of files) {
    const content = await fs.readFile(file, 'utf8');
    const frontmatter = extractBlogFrontmatter(content);
    const relativeFile = path.relative(ROOT, file);

    if (!frontmatter) {
      errors.push(`Missing required blog image frontmatter: ${relativeFile}`);
      continue;
    }

    if (!frontmatter.draft) for (const tag of frontmatter.tags) tags.add(tag);
    const sourcePath = path.resolve(path.dirname(file), frontmatter.coverImage);
    await assertFileExists(sourcePath, `Blog cover source missing for ${relativeFile}`);

    const ogPath = path.join(
      PUBLIC_DIR,
      getBlogOgImagePath({ lang: frontmatter.lang, routeSlug: frontmatter.routeSlug }).replace(
        /^\//,
        ''
      )
    );
    await assertImageDimensions(ogPath, 1200, 630, `Blog OG image invalid for ${relativeFile}`);
  }
  return [...tags];
}

async function validateCardVisualReferences() {
  for (const { spec, mode, imagePath } of await cardVariants()) {
    await assertImageDimensions(
      path.join(PUBLIC_DIR, imagePath),
      1200,
      630,
      `Card visual invalid for ${spec.manifestKey} (${mode})`
    );
  }
}
async function collectContentFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries.map(async entry => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return collectContentFiles(fullPath);
      }
      return /\.(md|mdx)$/i.test(entry.name) ? [fullPath] : [];
    })
  );

  return nestedFiles.flat();
}

async function assertFileExists(filePath: string, message: string) {
  try {
    await fs.access(filePath);
  } catch {
    errors.push(`${message}: ${path.relative(ROOT, filePath)}`);
  }
}

async function assertImageDimensions(
  filePath: string,
  width: number,
  height: number,
  message: string
) {
  try {
    const metadata = await sharp(filePath).metadata();
    if (metadata.width !== width || metadata.height !== height) {
      errors.push(
        `${message}: ${path.relative(ROOT, filePath)} is ${metadata.width ?? 0}x${metadata.height ?? 0}, expected ${width}x${height}`
      );
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    errors.push(`${message}: ${path.relative(ROOT, filePath)} (${detail})`);
  }
}
