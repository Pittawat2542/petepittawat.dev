/**
 * useSearchController - Orchestrates search functionality
 * Refactored to follow Single Responsibility Principle (SRP)
 * by composing focused hooks instead of handling everything
 */

import type { SearchItemType } from './types';
import { ensureAllTypes, getActiveSearchLocale } from './utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SEARCH_OPEN_EVENT, searchReturnTarget } from '@/scripts/openSearch';
import { useSearchData, useRecentSearches, useSearchFiltering, useSearchNavigation } from './hooks';

const resultBatchSize = 50;

type UseSearchControllerParams = {
  autoOpen?: boolean;
  openKey?: number;
};

export function useSearchController({ autoOpen = false, openKey }: UseSearchControllerParams) {
  const [open, setOpen] = useState(autoOpen);
  const opener = useRef<HTMLElement | null>(null);
  const rememberOpener = useCallback(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !active.closest('[role="dialog"]'))
      opener.current = active;
  }, []);
  const restoreFocus = useCallback(() => {
    opener.current?.focus();
  }, []);
  // Initialize auto-open
  useEffect(() => {
    if (autoOpen) setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle external open trigger
  useEffect(() => {
    if (openKey !== undefined) setOpen(true);
  }, [openKey]);

  const data = useSearchData(open);
  const history = useRecentSearches(open);
  const session = useSearchSession({ open, setOpen, restoreFocus, data, history });
  const { inputRef } = session.refs;

  // The header handles both Ctrl/Cmd+K and search button clicks.
  useEffect(() => {
    const openRequestedSearch = () => {
      if (searchReturnTarget) opener.current = searchReturnTarget;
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
  data: ReturnType<typeof useSearchData>;
  history: ReturnType<typeof useRecentSearches>;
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
  const { activeIndex, setActiveIndex, listRef, inputRef, onResultKeyDown, getHref } =
    useSearchNavigation(visibleResults, handleItemSelected);

  const resetResults = useCallback(() => {
    setVisibleLimit(resultBatchSize);
    setActiveIndex(0);
  }, [setActiveIndex]);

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

  const handleResultClick = useCallback(
    (item: { type: string; title: string }) => {
      saveRecent(item.type !== 'page' ? item.title : query);
      resetResults();
      setQueryValue('');
      setOpen(false);
    },
    [query, saveRecent, resetResults, setOpen]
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
      handleResultClick,
    },
    refs: {
      listRef,
      inputRef,
    },
  };
}
