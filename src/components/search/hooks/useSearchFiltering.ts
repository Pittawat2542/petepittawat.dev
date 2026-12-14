/**
 * useSearchFiltering - Responsible for search filtering and scoring
 * Follows Single Responsibility Principle (SRP)
 */

import { createSearch } from '@/lib/search-match';
import { useMemo } from 'react';
import { resolveSearchItem, scoreItem, type MatchResult } from '../utils';
import type { AugmentedSearchItem, SearchItem, SearchItemType, SearchLocale } from '../types';

export function useSearchFiltering(
  items: SearchItem[],
  query: string,
  typeFilter: Set<SearchItemType>,
  activeLocale: SearchLocale
) {
  const trimmed = query.trim();
  const ranked = useMemo<AugmentedSearchItem[]>(() => {
    if (trimmed === '#') return [];
    if (!trimmed) {
      return items.map(item => resolveSearchItem(item, activeLocale));
    }

    const { match } = createSearch(trimmed);
    const matches: MatchResult[] = [];
    for (const item of items) {
      const result = scoreItem(item, match, activeLocale);
      if (result) matches.push(result);
    }

    const term = trimmed.toLowerCase();
    const exactTitle = (match: MatchResult) => Number(match.item.title.toLowerCase() === term);
    matches.sort(
      (a, b) =>
        exactTitle(b) - exactTitle(a) ||
        b.score - a.score ||
        Number(a.item.isFallback) - Number(b.item.isFallback)
    );
    return matches.map(match => ({ ...match.item, __titlePositions: match.titlePositions }));
  }, [activeLocale, items, trimmed]);

  const filtered = useMemo(
    () => ranked.filter(item => typeFilter.has(item.type)),
    [ranked, typeFilter]
  );

  const countsByType = useMemo(() => {
    const map = new Map<SearchItemType, number>();
    for (const item of trimmed === '#' ? items : ranked) {
      map.set(item.type, (map.get(item.type) ?? 0) + 1);
    }
    return map;
  }, [items, ranked, trimmed]);

  const suggestions = useMemo(
    () =>
      items.filter(item => item.type === 'page').map(item => resolveSearchItem(item, activeLocale)),
    [activeLocale, items]
  );

  const tagSuggestions = useMemo(() => {
    if (!trimmed.startsWith('#')) return [];
    const term = trimmed.slice(1).trim();
    const { matchTag } = createSearch(trimmed);
    const candidates = term
      ? filtered
      : items
          .filter(item => typeFilter.has(item.type))
          .map(item => resolveSearchItem(item, activeLocale));
    const counts = new Map<string, number>();
    for (const item of candidates) {
      for (const tag of item.tags ?? []) {
        const name = tag.trim();
        if (!name) continue;
        if (term && !matchTag(name)) continue;
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
    }
    return Array.from(counts, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 15);
  }, [activeLocale, items, typeFilter, filtered, trimmed]);

  return {
    filtered,
    countsByType,
    suggestions,
    tagSuggestions,
  };
}
