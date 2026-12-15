import type { Locale } from '../locale.ts';

export type CardVisualLocale = Locale;
export type CardVisualCollection = 'projects' | 'publications' | 'talks' | 'blog';
export type CardVisualMode = 'dark' | 'light';

export interface CardVisualInput {
  readonly collection: CardVisualCollection;
  readonly id: string;
  readonly title: string;
  readonly tags?: readonly string[] | undefined;
  readonly type?: string | undefined;
  readonly year?: number | undefined;
  readonly date?: Date | string | number | undefined;
}

export interface CardVisualTheme {
  readonly id: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly baseStart: string;
  readonly baseEnd: string;
  readonly spotPrimary: string;
  readonly spotSecondary: string;
}

export interface CardVisualSpec {
  readonly collection: CardVisualCollection;
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly tags: readonly string[];
  readonly primaryTag?: string | undefined;
  readonly type?: string | undefined;
  readonly year?: number | undefined;
  readonly date?: string | undefined;
  readonly theme: CardVisualTheme;
  readonly seed: number;
  readonly imagePath: string;
  readonly manifestKey: string;
  readonly renderVersion: string;
}

export type CardVisualManifest = Record<
  string,
  { hash: string; generatedAt: string; inputHash?: string }
>;

export type CardShapeName =
  | 'tile'
  | 'hex'
  | 'elbow'
  | 'lens'
  | 'crescent'
  | 'fan'
  | 'burst'
  | 'disc'
  | 'ring'
  | 'arch'
  | 'peak'
  | 'steps'
  | 'pill'
  | 'quadrant'
  | 'leaf'
  | 'star'
  | 'wave'
  | 'bloom';

export type Placement = readonly [
  shape: CardShapeName,
  x: number,
  y: number,
  radius: number,
  rotation: number,
];

export type Template = readonly [
  name: string,
  angle: number,
  stripe: Placement,
  primary: Placement,
  secondary: Placement,
  accent: Placement,
  satellite: Placement,
];
