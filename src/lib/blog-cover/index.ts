import { dedupeTags } from '../artwork.ts';

import type { Locale } from '../locale.ts';

export type BlogCoverLocale = Locale;

export interface BlogCoverTheme {
  id: string;
  accent: string;
}

export interface BlogCoverSpecInput {
  title: string;
  excerpt: string;
  lang: BlogCoverLocale;
  routeSlug: string;
  tags?: readonly string[] | undefined;
  pubDate?: Date | string | number | undefined;
}

export interface BlogCoverSpec {
  lang: BlogCoverLocale;
  routeSlug: string;
  tags: readonly string[];
  primaryTag?: string | undefined;
  theme: BlogCoverTheme;
  ogImagePath: string;
  manifestKey: string;
}

type ThemeDefinition = BlogCoverTheme & {
  aliases: readonly string[];
};

const coverThemes: readonly ThemeDefinition[] = [
  { id: 'flutter', aliases: ['flutter'], accent: '#6ac1ff' },
  { id: 'dart', aliases: ['dart'], accent: '#4fd1c5' },
  {
    id: 'ai',
    aliases: [
      'ai',
      'agents',
      'workflow',
      'tutorial',
      'mcp',
      'reasoning',
      'typhoon',
      'data science',
      'medical',
    ],
    accent: '#b38cff',
  },
  { id: 'web', aliases: ['web', 'html', 'javascript'], accent: '#ff9b63' },
  {
    id: 'systems',
    aliases: ['computer science', 'operating systems', 'product'],
    accent: '#8ab4ff',
  },
  { id: 'review', aliases: ['review', 'books', 'movie'], accent: '#f5a76a' },
  { id: 'default', aliases: ['general', 'philosophy'], accent: '#9dc7ff' },
];

export function getBlogOgImagePath(params: { lang: BlogCoverLocale; routeSlug: string }) {
  return `/og/blog/${params.lang}/${params.routeSlug}.png`;
}

export function getBlogOgManifestKey(params: { lang: BlogCoverLocale; routeSlug: string }) {
  return `${params.lang}:${params.routeSlug}`;
}

export function getBlogCoverTheme(primaryTag?: string | undefined): BlogCoverTheme {
  const normalizedTag = String(primaryTag ?? '')
    .trim()
    .toLowerCase();
  const matchedTheme =
    coverThemes.find(theme => theme.aliases.includes(normalizedTag)) ??
    coverThemes.find(theme => theme.id === 'default');

  if (!matchedTheme) {
    throw new Error('Missing default blog cover theme.');
  }

  return { id: matchedTheme.id, accent: matchedTheme.accent };
}

export function resolveBlogCoverSpec(input: BlogCoverSpecInput): BlogCoverSpec {
  const tags = dedupeTags(input.tags ?? []);
  const primaryTag = tags[0];
  const theme = getBlogCoverTheme(primaryTag);
  const routeSlug = input.routeSlug.trim().replace(/^\/+|\/+$/g, '');

  return {
    lang: input.lang,
    routeSlug,
    tags,
    primaryTag,
    theme,
    ogImagePath: getBlogOgImagePath({ lang: input.lang, routeSlug }),
    manifestKey: getBlogOgManifestKey({ lang: input.lang, routeSlug }),
  };
}

export function getBlogCoverCssVariables(theme: BlogCoverTheme) {
  return {
    '--blog-cover-accent': theme.accent,
    '--accent-blog': theme.accent,
    '--page-accent': theme.accent,
    '--card-accent': theme.accent,
  };
}

export function serializeCssVariables(variables: Record<string, string>) {
  return Object.entries(variables)
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
}
