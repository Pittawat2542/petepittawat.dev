import { hashToUint32, dedupeTags } from '../artwork.ts';
import { slugify } from '../slug.ts';
import type { CSSProperties } from 'react';
import type {
  CardVisualCollection,
  CardVisualInput,
  CardVisualManifest,
  CardVisualMode,
  CardVisualSpec,
  CardVisualTheme,
} from './types.ts';

export type {
  CardVisualCollection,
  CardVisualInput,
  CardVisualManifest,
  CardVisualMode,
  CardVisualSpec,
  CardVisualTheme,
} from './types.ts';
export { renderCardVisualSvg } from './abstract.ts';

export const CARD_VISUAL_RENDER_VERSION = 'card-visual-v4';

type ThemeDefinition = CardVisualTheme & {
  readonly aliases: readonly string[];
};

const themes: readonly ThemeDefinition[] = [
  {
    id: 'ai',
    aliases: [
      'ai',
      'agent',
      'agents',
      'applied ai',
      'large language models',
      'llm',
      'llms',
      'reasoning',
      'typhoon',
    ],
    accent: '#b38cff',
    accentSoft: '#d7c4ff',
    baseStart: '#0f0d20',
    baseEnd: '#171230',
    spotPrimary: 'rgba(179, 140, 255, 0.34)',
    spotSecondary: 'rgba(83, 121, 255, 0.2)',
  },
  {
    id: 'medical',
    aliases: ['healthcare', 'medical', 'medicine', 'clinical'],
    accent: '#6ee7b7',
    accentSoft: '#b9f8dd',
    baseStart: '#061814',
    baseEnd: '#0b241f',
    spotPrimary: 'rgba(110, 231, 183, 0.28)',
    spotSecondary: 'rgba(29, 191, 143, 0.2)',
  },
  {
    id: 'evaluation',
    aliases: ['benchmark', 'evaluation', 'llm evaluation', 'metrics', 'rlhf'],
    accent: '#f7c66f',
    accentSoft: '#ffe2a6',
    baseStart: '#1b1308',
    baseEnd: '#281b0c',
    spotPrimary: 'rgba(247, 198, 111, 0.26)',
    spotSecondary: 'rgba(212, 150, 46, 0.2)',
  },
  {
    id: 'visualization',
    aliases: ['computer vision', 'data', 'open data', 'simulation', 'visualization'],
    accent: '#7dd3fc',
    accentSoft: '#bae6fd',
    baseStart: '#071521',
    baseEnd: '#0b2233',
    spotPrimary: 'rgba(125, 211, 252, 0.3)',
    spotSecondary: 'rgba(45, 156, 219, 0.2)',
  },
  {
    id: 'web',
    aliases: ['ar', 'frontend', 'javascript', 'typescript', 'web'],
    accent: '#ff9b63',
    accentSoft: '#ffd0b3',
    baseStart: '#1b1010',
    baseEnd: '#281515',
    spotPrimary: 'rgba(255, 155, 99, 0.3)',
    spotSecondary: 'rgba(243, 101, 43, 0.2)',
  },
  {
    id: 'open-source',
    aliases: ['framework', 'open source', 'tooling'],
    accent: '#9dc7ff',
    accentSoft: '#dcecff',
    baseStart: '#09111f',
    baseEnd: '#0d1729',
    spotPrimary: 'rgba(157, 199, 255, 0.26)',
    spotSecondary: 'rgba(95, 141, 221, 0.2)',
  },
  {
    id: 'publication',
    aliases: ['paper', 'preprint', 'publication', 'research paper', 'journal'],
    accent: '#d8b4fe',
    accentSoft: '#ead7ff',
    baseStart: '#130d1d',
    baseEnd: '#211331',
    spotPrimary: 'rgba(216, 180, 254, 0.28)',
    spotSecondary: 'rgba(168, 85, 247, 0.2)',
  },
  {
    id: 'talk',
    aliases: ['conference', 'lecture', 'session', 'talk', 'tutorial', 'workshop'],
    accent: '#fda4af',
    accentSoft: '#fecdd3',
    baseStart: '#1c0d12',
    baseEnd: '#2a1118',
    spotPrimary: 'rgba(253, 164, 175, 0.28)',
    spotSecondary: 'rgba(251, 113, 133, 0.2)',
  },
  {
    id: 'project',
    aliases: ['extracurricular', 'initiative', 'project', 'side project'],
    accent: '#a7f3d0',
    accentSoft: '#d1fae5',
    baseStart: '#071713',
    baseEnd: '#0d221c',
    spotPrimary: 'rgba(167, 243, 208, 0.24)',
    spotSecondary: 'rgba(52, 211, 153, 0.18)',
  },
];

export const cardVisualModes = ['dark', 'light'] as const;

export function getCardVisualPath(
  params: {
    readonly collection: CardVisualCollection;
    readonly slug: string;
  },
  mode: CardVisualMode = 'dark'
) {
  const suffix = mode === 'light' ? '.light' : '';
  return `/visual/cards/${params.collection}/${slugify(params.slug)}${suffix}.webp`;
}

export function getCardVisualManifestKey(params: {
  readonly collection: CardVisualCollection;
  readonly slug: string;
}) {
  return `${params.collection}:${slugify(params.slug)}`;
}

export function resolveCardVisualSpec(input: CardVisualInput): CardVisualSpec {
  const tags = dedupeTags(input.tags ?? []);
  const id = slugify(input.id);
  const slug = id.length > 0 ? id : slugify(input.title);
  const date = formatDateKey(input.date);
  const type = input.type?.trim();
  const primaryTag = tags[0];
  const theme = getCardVisualTheme({
    collection: input.collection,
    primaryTag,
    type,
    tags,
  });

  return {
    collection: input.collection,
    id,
    slug,
    title: input.title.trim(),
    tags,
    primaryTag,
    type: type && type.length > 0 ? type : undefined,
    year: input.year,
    date,
    theme,
    seed: hashToUint32(`${input.collection}:${slug}:${theme.id}`),
    imagePath: getCardVisualPath({ collection: input.collection, slug }),
    manifestKey: getCardVisualManifestKey({ collection: input.collection, slug }),
    renderVersion: CARD_VISUAL_RENDER_VERSION,
  };
}

export function createCardVisualHash(spec: CardVisualSpec) {
  return hashToHex40(
    JSON.stringify({
      collection: spec.collection,
      date: spec.date,
      id: spec.id,
      renderVersion: spec.renderVersion,
      seed: spec.seed,
      slug: spec.slug,
      tags: spec.tags,
      theme: spec.theme.id,
      title: spec.title,
      type: spec.type,
      year: spec.year,
    })
  );
}

export function isCardVisualStale(
  spec: CardVisualSpec,
  manifest: CardVisualManifest,
  fileExists: boolean,
  options?: {
    readonly key?: string;
    readonly hash?: string;
    readonly inputHash?: string;
    readonly mode?: CardVisualMode;
  }
) {
  if (!fileExists) {
    return true;
  }

  const entry = manifest[options?.key ?? spec.manifestKey];
  if (!entry) {
    return true;
  }

  if (options?.inputHash !== undefined) {
    if (entry.inputHash) {
      return entry.inputHash !== options.inputHash;
    }
    return !(
      (options.mode === 'dark' && entry.hash === createCardVisualHash(spec)) ||
      (options.hash !== undefined && entry.hash === options.hash)
    );
  }

  return entry.hash !== createCardVisualHash(spec);
}

export function getCardVisualFallbackStyle(spec: Pick<CardVisualSpec, 'theme'>) {
  return {
    '--card-visual-accent': spec.theme.accent,
    '--card-visual-accent-soft': spec.theme.accentSoft,
    '--card-visual-base-start': spec.theme.baseStart,
    '--card-visual-base-end': spec.theme.baseEnd,
    '--card-visual-spot-primary': spec.theme.spotPrimary,
    '--card-visual-spot-secondary': spec.theme.spotSecondary,
  } as CSSProperties;
}

export function blogCardSpec(translationKey: string) {
  return resolveCardVisualSpec({ collection: 'blog', id: translationKey, title: translationKey });
}

export function toProjectCardVisualInput(item: {
  readonly title: string;
  readonly tags: readonly string[];
  readonly type?: string | undefined;
  readonly year: number;
}): CardVisualInput {
  return {
    collection: 'projects',
    id: getYearTitleId(item),
    title: item.title,
    tags: item.tags,
    type: item.type,
    year: item.year,
  };
}

export function toPublicationCardVisualInput(item: {
  readonly title: string;
  readonly tags: readonly string[];
  readonly type: string;
  readonly year: number;
}): CardVisualInput {
  return {
    collection: 'publications',
    id: getYearTitleId(item),
    title: item.title,
    tags: item.tags,
    type: item.type,
    year: item.year,
  };
}

export function toTalkCardVisualInput(item: {
  readonly date: Date | string | number;
  readonly title: string;
  readonly tags: readonly string[];
  readonly mode?: string | undefined;
}): CardVisualInput {
  return {
    collection: 'talks',
    id: `${formatDateKey(item.date) ?? 'undated'}-${slugify(item.title)}`,
    title: item.title,
    tags: item.tags,
    type: item.mode,
    date: item.date,
  };
}

function getCardVisualTheme(params: {
  readonly collection: CardVisualCollection;
  readonly primaryTag?: string | undefined;
  readonly tags: readonly string[];
  readonly type?: string | undefined;
}): CardVisualTheme {
  const candidates = [
    params.primaryTag,
    params.type,
    ...params.tags,
    params.collection === 'projects'
      ? 'project'
      : params.collection === 'publications'
        ? 'publication'
        : params.collection === 'talks'
          ? 'talk'
          : 'blog',
  ].map(normalizeToken);

  const matched =
    themes.find(theme => candidates.some(candidate => theme.aliases.includes(candidate))) ??
    themes.find(theme => theme.id === 'project');

  if (!matched) {
    throw new Error('Missing card visual fallback theme.');
  }

  return stripThemeAliases(matched);
}

function getYearTitleId(item: { readonly year: number; readonly title: string }) {
  return `${item.year}-${slugify(item.title)}`;
}

function normalizeToken(value?: string | undefined) {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}

function formatDateKey(date: CardVisualInput['date']) {
  if (!date) {
    return undefined;
  }

  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString().split('T')[0];
}

function stripThemeAliases(theme: ThemeDefinition): CardVisualTheme {
  const { aliases, ...themeWithoutAliases } = theme;
  void aliases;
  return themeWithoutAliases;
}

function hashToHex40(value: string) {
  return Array.from({ length: 5 }, (_, index) =>
    hashToUint32(`${index}:${value}:${value.length}`).toString(16).padStart(8, '0')
  ).join('');
}
