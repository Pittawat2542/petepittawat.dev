/**
 * useSearchController - Orchestrates search functionality
 * Refactored to follow Single Responsibility Principle (SRP)
 * by composing focused hooks instead of handling everything
 */

import type { SearchItemType } from './types';
import { ensureAllTypes, getActiveSearchLocale } from './utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SEARCH_OPEN_EVENT, consumeSearchReturnTarget } from '@/scripts/openSearch';
import { useSearchData, useRecentSearches, useSearchFiltering, useSearchNavigation } from './hooks';

const resultBatchSize = 50;

export function useSearchController() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const rememberOpener = useCallback(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !active.closest('[role="dialog"]'))
      opener.current = active;
  }, []);
  const restoreFocus = useCallback(() => {
    opener.current?.focus();
  }, []);
  const data = useSearchData(open);
  const history = useRecentSearches(open);
  const session = useSearchSession({ open, setOpen, restoreFocus, data, history });
  const { inputRef } = session.refs;

  // The header handles both Ctrl/Cmd+K and search button clicks.
  useEffect(() => {
    const openRequestedSearch = () => {
      const returnTarget = consumeSearchReturnTarget();
      if (returnTarget) opener.current = returnTarget;
      else rememberOpener();
      delete document.documentElement.dataset['searchRequested'];
      setOpen(true);
      inputRef.current?.focus();
    };

    window.addEventListener(SEARCH_OPEN_EVENT, openRequestedSearch);
    if (document.documentElement.dataset['searchRequested'] === 'true') {
      openRequestedSearch();
    }
    return () => {
      window.removeEventListener(SEARCH_OPEN_EVENT, openRequestedSearch);
    };
  }, [rememberOpener, inputRef]);

  return session;
}

type SearchSession = {
  open: boolean;
  setOpen: (open: boolean) => void;
  restoreFocus: () => void;
  data: Pick<ReturnType<typeof useSearchData>, 'items' | 'loaded' | 'failed' | 'retry'>;
  history: Pick<ReturnType<typeof useRecentSearches>, 'recent' | 'saveRecent' | 'clearRecent'>;
  initialQuery?: string;
  initialTypes?: Set<SearchItemType>;
};

export function useSearchSession({
  open,
  setOpen,
  restoreFocus,
  data,
  history,
  initialQuery = '',
  initialTypes,
}: SearchSession) {
  const { items, loaded, failed, retry } = data;
  const { recent, saveRecent, clearRecent } = history;
  const [query, setQueryValue] = useState(initialQuery);
  const [visibleLimit, setVisibleLimit] = useState(resultBatchSize);
  const [typeFilter, setTypeFilter] = useState<Set<SearchItemType>>(initialTypes ?? ensureAllTypes);
  const activeLocale = getActiveSearchLocale();

  const { filtered, countsByType, suggestions, tagSuggestions } = useSearchFiltering(
    items,
    query,
    typeFilter,
    activeLocale
  );

  // Handle item selection
  const handleItemSelected = useCallback(
    (item: { type: string; title: string }) => {
      saveRecent(item.type !== 'page' ? item.title : query);
      setOpen(false);
      setQueryValue('');
      setVisibleLimit(resultBatchSize);
    },
    [query, saveRecent, setOpen]
  );

  const visibleResults = loaded && query.trim() ? filtered.slice(0, visibleLimit) : [];
  const {
    select,
    activeIndex,
    setActiveIndex,
    navigating,
    listRef,
    inputRef,
    onResultKeyDown,
    getHref,
  } = useSearchNavigation(visibleResults, handleItemSelected);

  const resetResults = useCallback(() => {
    navigating.current = false;
    setVisibleLimit(resultBatchSize);
    setActiveIndex(0);
  }, [navigating, setActiveIndex]);

  const setQuery = useCallback(
    (next: string) => {
      setQueryValue(next);
      resetResults();
    },
    [resetResults]
  );

  const showMore = () => {
    setActiveIndex(visibleResults.length);
    setVisibleLimit(limit => limit + resultBatchSize);
    inputRef.current?.focus({ preventScroll: true });
  };

  const changeTypes = useCallback(
    (types: SearchItemType[]) => {
      resetResults();
      setTypeFilter(types.length ? new Set(types) : ensureAllTypes());
    },
    [resetResults]
  );

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next) setQuery('');
    },
    [setQuery, setOpen]
  );

  return {
    state: {
      open,
      query,
      loaded,
      failed,
      filtered,
      visibleResults,
      suggestions,
      recent,
      countsByType,
      typeFilter,
      activeIndex,
      tagSuggestions,
    },
    actions: {
      retry,
      showMore,
      onResultKeyDown,
      restoreFocus,
      setQuery,
      setActiveIndex,
      changeTypes,
      clearRecent,
      setQueryFromRecent: setQuery,
      handleOpenChange,
      getHref,
      handleResultClick: select,
    },
    refs: {
      listRef,
      inputRef,
    },
  };
}
