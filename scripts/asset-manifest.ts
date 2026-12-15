import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { readArticle } from './frontmatter.ts';

import type { Locale } from '../src/lib/locale.ts';
import {
  blogCardSpec,
  cardVisualModes,
  getCardVisualPath,
  resolveCardVisualSpec,
  toProjectCardVisualInput,
  toPublicationCardVisualInput,
  toTalkCardVisualInput,
} from '../src/lib/card-visual/index.ts';

const ROOT = process.cwd();
const PROJECTS_FILE = path.join(ROOT, 'src', 'content', 'projects', 'projects.json');
const PUBLICATIONS_FILE = path.join(ROOT, 'src', 'content', 'publications', 'publications.json');
const TALKS_FILE = path.join(ROOT, 'src', 'content', 'talks', 'talks.json');

export type BlogFrontmatter = {
  draft: boolean;
  pubDate: string | Date;
  title: string;
  translationKey: string;
  tags: string[];
  lang: Locale;
  routeSlug: string;
  coverImage: string;
};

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

export async function blogCardSources(root = ROOT) {
  const sources = new Map<string, { source: string; tags: string[] }>();
  for await (const file of fs.glob('src/content/blog/**/*.{md,mdx}', { cwd: root })) {
    const post = extractBlogFrontmatter(await fs.readFile(path.join(root, file), 'utf8'));
    if (!post) throw new Error(`Missing blog cover metadata in ${file}`);
    if (post.draft) continue;
    const source = path.resolve(root, path.dirname(file), post.coverImage);
    if (!sources.has(post.translationKey) || post.lang === 'en')
      sources.set(post.translationKey, { source, tags: post.tags });
  }
  return [...sources.keys()].sort().map(key => {
    const entry = sources.get(key);
    if (!entry) throw new Error(`Missing blog source entry for ${key}`);
    return { key, spec: blogCardSpec(key), ...entry };
  });
}

export async function cardVariants() {
  const [projects, publications, talks] = await Promise.all([
    readJsonArray<ProjectJson>(PROJECTS_FILE),
    readJsonArray<PublicationJson>(PUBLICATIONS_FILE),
    readJsonArray<TalkJson>(TALKS_FILE),
  ]);

  const otherSpecs = [
    ...projects.map(item => resolveCardVisualSpec(toProjectCardVisualInput(item))),
    ...publications.map(item => resolveCardVisualSpec(toPublicationCardVisualInput(item))),
    ...talks.map(item => resolveCardVisualSpec(toTalkCardVisualInput(item))),
  ];

  const entries = [
    ...(await blogCardSources()),
    ...otherSpecs.map(spec => ({ spec, tags: spec.tags })),
  ];
  return entries.flatMap(({ spec, tags }) =>
    cardVisualModes.map(mode => ({
      spec,
      tags,
      mode,
      imagePath: getCardVisualPath(spec, mode),
      key: mode === 'dark' ? spec.manifestKey : spec.manifestKey + ':light',
    }))
  );
}
export function extractBlogFrontmatter(content: string): BlogFrontmatter | undefined {
  if (!content.startsWith('---')) return;
  const { data } = readArticle(content);
  const { title, pubDate, lang, routeSlug, coverImage, translationId, slug, tags } = data;
  if (
    (typeof pubDate !== 'string' && !(pubDate instanceof Date)) ||
    !Number.isFinite(new Date(pubDate).getTime()) ||
    typeof title !== 'string' ||
    !title ||
    typeof routeSlug !== 'string' ||
    !routeSlug ||
    typeof coverImage !== 'string' ||
    !coverImage ||
    (lang !== 'en' && lang !== 'th')
  )
    return;
  return {
    draft: data['draft'] === true,
    title,
    pubDate,
    lang,
    routeSlug,
    coverImage,
    tags: Array.isArray(tags) ? tags.filter((tag): tag is string => typeof tag === 'string') : [],
    translationKey:
      typeof translationId === 'string'
        ? translationId
        : typeof slug === 'string'
          ? slug
          : routeSlug,
  };
}
export async function collectBlogFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries.map(async entry => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return collectBlogFiles(fullPath);
      }
      return /\.(md|mdx)$/i.test(entry.name) ? [fullPath] : [];
    })
  );
  return nestedFiles.flat();
}

export async function readJsonManifest<T extends Record<string, unknown>>(
  filePath: string
): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8')) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {} as T;
    throw error;
  }
}

export async function pathExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function sha256Hex(...parts: Array<string | Buffer>) {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part);
  return hash.digest('hex');
}

export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const current = next++;
      const item = items[current];
      if (item !== undefined) results[current] = await fn(item, current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, worker));
  return results;
}

async function readJsonArray<T>(filePath: string): Promise<T[]> {
  const content = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(content) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error(`${path.relative(ROOT, filePath)} must contain a JSON array.`);
  }

  return parsed as T[];
}
