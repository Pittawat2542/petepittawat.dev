import type { Locale } from './locale.ts';

export const searchTypes = ['blog', 'project', 'publication', 'talk', 'page'] as const;
export type SearchItemType = (typeof searchTypes)[number];
export type SearchLocale = Locale;
export type SearchItemLocale = SearchLocale;

export type SearchExtra = Record<string, string | number | boolean | null | undefined>;

export type SearchItemVariant = {
  title: string;
  description?: string | undefined;
  localizedUrl: string;
  tags?: string[] | undefined;
  date?: string | number | undefined;
  extra?: SearchExtra | undefined;
};

export type SearchItem = {
  id: string;
  type: SearchItemType;
  locale: SearchItemLocale;
  translationId?: string | undefined;
  availableLocales: SearchLocale[];
  title: string;
  description?: string | undefined;
  localizedUrl: string;
  alternateUrl?: string | undefined;
  tags?: string[] | undefined;
  date?: string | number | undefined;
  extra?: SearchExtra | undefined;
  locales?: Partial<Record<SearchLocale, SearchItemVariant>> | undefined;
};
