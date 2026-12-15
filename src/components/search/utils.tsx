import { searchTypes } from '@/lib/search-contract';
import type { AugmentedSearchItem, SearchItem, SearchItemType, SearchLocale } from './types';
import type { ReactNode } from 'react';
import { getLangFromPathname } from '@/lib/locale';
import {
  getStoredBlogLocalePreference,
  resolveBlogLocalePreference,
} from '@/lib/blog-locale-preference';
import type { createSearch } from '@/lib/search-match';

function getOtherLocale(locale: SearchLocale): SearchLocale {
  return locale === 'th' ? 'en' : 'th';
}

export type MatchResult = {
  item: AugmentedSearchItem;
  score: number;
  titlePositions: number[] | undefined;
};

export function resolveSearchItem(
  item: SearchItem,
  activeLocale: SearchLocale,
  viewerLocale: SearchLocale = activeLocale
): AugmentedSearchItem {
  const activeVariant = item.locales?.[activeLocale];
  if (!activeVariant) {
    return {
      ...item,
      matchedLocale: item.locale,
      isFallback: item.locale !== viewerLocale,
    };
  }

  const alternateVariant = activeLocale === 'en' ? item.locales?.th : item.locales?.en;

  return {
    ...item,
    title: activeVariant.title,
    description: activeVariant.description,
    localizedUrl: activeVariant.localizedUrl,
    alternateUrl: alternateVariant?.localizedUrl,
    tags: activeVariant.tags,
    date: activeVariant.date ?? item.date,
    extra: activeVariant.extra ?? item.extra,
    locale: activeLocale,
    matchedLocale: activeLocale,
    isFallback: activeLocale !== viewerLocale,
  };
}

export function scoreItem(
  item: SearchItem,
  match: ReturnType<typeof createSearch>['match'],
  activeLocale: SearchLocale
): MatchResult | null {
  // Prefer a matching translation within each record, then compare records by relevance.
  const locales = item.locales ? [activeLocale, getOtherLocale(activeLocale)] : [activeLocale];
  for (const locale of locales) {
    if (item.locales && !item.locales[locale]) continue;
    const variant = resolveSearchItem(item, locale, activeLocale);
    const scored = match(variant);
    if (scored) return { item: variant, ...scored };
  }
  return null;
}

export function highlightTitle(title: string, positions?: number[]) {
  if (!positions || positions.length === 0) return title;
  const ranges: [number, number][] = [];
  let start = positions[0];
  let prev = positions[0];

  if (start === undefined || prev === undefined) return title;

  for (let i = 1; i < positions.length; i++) {
    const cur = positions[i];
    if (cur === undefined) continue;
    if (prev !== undefined && cur === prev + 1) {
      prev = cur;
    } else {
      ranges.push([start, prev]);
      start = prev = cur;
    }
  }
  if (start !== undefined && prev !== undefined) {
    ranges.push([start, prev]);
  }

  const nodes: ReactNode[] = [];
  let last = 0;
  for (const [s, e] of ranges) {
    if (last < s) nodes.push(title.slice(last, s));
    nodes.push(
      <mark key={`${s}-${e}`} className="search-highlight">
        {title.slice(s, e + 1)}
      </mark>
    );
    last = e + 1;
  }
  if (last < title.length) nodes.push(title.slice(last));
  return nodes;
}

export function buildHref(item: AugmentedSearchItem) {
  // Only individual archive records use the title to reveal their anchored card.
  if (
    typeof window === 'undefined' ||
    item.type === 'page' ||
    item.type === 'blog' ||
    item.localizedUrl.startsWith('#') ||
    !item.localizedUrl.includes('#')
  ) {
    return item.localizedUrl;
  }
  const url = new URL(item.localizedUrl, window.location.origin);
  if (url.origin !== window.location.origin) return item.localizedUrl;
  url.searchParams.set('q', item.title.trim());
  return url.pathname + url.search + url.hash;
}

export function ensureAllTypes(): Set<SearchItemType> {
  return new Set<SearchItemType>(searchTypes);
}

export function getActiveSearchLocale() {
  if (typeof window === 'undefined') return 'en' as const;
  const { pathname, search } = window.location;
  if (/^\/blog\/?$|^\/tags(?:\/|$)/.test(pathname)) {
    return resolveBlogLocalePreference({
      searchParams: search,
      storedLocale: getStoredBlogLocalePreference(),
    });
  }
  return getLangFromPathname(pathname);
}
