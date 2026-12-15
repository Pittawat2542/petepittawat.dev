import {
  type LucideIcon,
  CloudOff,
  FilterX,
  Pencil,
  RotateCw,
  Search,
  SearchX,
} from 'lucide-react';
import { RecentSearches } from '@/components/search/RecentSearches';
import { Separator } from '@/components/ui/core/separator';
import { Button } from '@/components/ui/navigation/Button';
import {
  Dialog,
  DialogContent,
  DialogBody,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/core/dialog';
import { useMemo, type ReactNode } from 'react';
import { SearchHeader } from '@/components/search/SearchHeader';
import { SearchResultList } from '@/components/search/SearchResultList';
import { SearchSkeleton } from '@/components/search/SearchSkeleton';
import { SearchSuggestions } from '@/components/search/SearchSuggestions';

import { SearchFooter } from '@/components/search/SearchFooter';
import { SearchTagSuggestions } from '@/components/search/SearchTagSuggestions';
import { searchResultId, searchResultsId } from '@/components/search/hooks/useSearchNavigation';
import { useSearchController } from '@/components/search/useSearchController';

function SearchFeedback({
  error = false,
  title,
  message,
  action,
  actionIcon: ActionIcon,
  onAction,
}: {
  error?: boolean;
  title: ReactNode;
  message: ReactNode;
  action: string;
  actionIcon: LucideIcon;
  onAction: () => void;
}) {
  const Icon = error ? CloudOff : SearchX;
  return (
    <div className="search-feedback">
      <div role={error ? 'alert' : 'status'}>
        <span className="search-feedback__icon glass-surface">
          <Icon size={22} aria-hidden="true" />
        </span>
        <h3>{title}</h3>
        <p>{message}</p>
      </div>
      <Button variant={error ? 'default' : 'soft'} onClick={onAction}>
        <ActionIcon size={16} aria-hidden="true" />
        {action}
      </Button>
    </div>
  );
}

export function SearchModal() {
  const session = useSearchController();
  return <SearchDialog session={session} />;
}
export function SearchDialog({ session }: { session: ReturnType<typeof useSearchController> }) {
  const {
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
      setQueryFromRecent,
      handleOpenChange,
      getHref,
      handleResultClick,
    },
    refs: { listRef, inputRef },
  } = session;

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const isTagSearch = trimmedQuery.startsWith('#');

  const showSuggestions = loaded && !hasQuery;
  const showTagSuggestions = loaded && isTagSearch && tagSuggestions.length > 0;
  const showResults = visibleResults.length > 0;
  const hasMore = showResults && visibleResults.length < filtered.length;
  const showEmpty = loaded && hasQuery && filtered.length === 0 && !showTagSuggestions;

  const fieldProps = useMemo(
    () => ({
      ref: inputRef,
      role: 'combobox' as const,
      'aria-haspopup': 'grid' as const,
      'aria-expanded': showResults,
      'aria-controls': showResults ? searchResultsId : undefined,
      'aria-activedescendant': showResults ? searchResultId(activeIndex) : undefined,
      onKeyDown: onResultKeyDown,
    }),
    [inputRef, showResults, activeIndex, onResultKeyDown]
  );

  function feedback() {
    function focusSearch() {
      inputRef.current?.focus({ preventScroll: true });
    }
    if (failed) {
      return (
        <SearchFeedback
          error
          title="Search couldn’t load"
          message="Check your connection and try again."
          action="Retry"
          actionIcon={RotateCw}
          onAction={() => {
            retry();
            focusSearch();
          }}
        />
      );
    }
    // A bare # lists topics. Its counts describe the entire index.
    const hidden =
      trimmedQuery === '#'
        ? 0
        : Array.from(countsByType.values()).reduce((sum, count) => sum + count, 0);
    const term = <bdi>“{trimmedQuery}”</bdi>;
    if (hidden) {
      return (
        <SearchFeedback
          title="No matches with these filters"
          message={
            <>
              {hidden === 1 ? '1 result' : `${hidden} results`} for {term} in other content types.
            </>
          }
          action="Clear filters"
          actionIcon={FilterX}
          onAction={() => {
            changeTypes([]);
            focusSearch();
          }}
        />
      );
    }
    if (isTagSearch) {
      const keyword = trimmedQuery.slice(1).trim();
      return (
        <SearchFeedback
          title={keyword ? <>No matching tags for {term}</> : 'No tags to show'}
          message={
            keyword
              ? 'Try searching titles and descriptions instead.'
              : 'Try another content type or search by keyword.'
          }
          action={keyword ? 'Search without #' : 'Search by keyword'}
          actionIcon={Search}
          onAction={() => {
            setQuery(keyword);
            focusSearch();
          }}
        />
      );
    }
    return (
      <SearchFeedback
        title={<>No matches for {term}</>}
        message="Check the spelling or try fewer words."
        action="Edit search"
        actionIcon={Pencil}
        onAction={() => {
          focusSearch();
          inputRef.current?.select();
        }}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="search-modal"
        lang="en"
        onEscapeKeyDown={event => {
          // Radix handles Escape in capture, before Select dismisses its own popover.
          if (document.activeElement?.closest('[data-choice-open]')) event.preventDefault();
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          restoreFocus();
        }}
      >
        <DialogTitle className="sr-only">Site Search</DialogTitle>
        <DialogDescription className="sr-only">
          Type to search posts, projects, publications, talks, and pages. Use arrow keys to navigate
          results.
        </DialogDescription>
        <SearchHeader
          fieldProps={fieldProps}
          query={query}
          onQueryChange={setQuery}
          typeFilter={typeFilter}
          filtersDisabled={!loaded}
          countsByType={countsByType}
          onTypesChange={changeTypes}
        />
        <Separator />
        <DialogBody className="search-modal__content" role="presentation">
          {(failed || showEmpty) && feedback()}
          {!loaded && !failed && <SearchSkeleton />}
          {showSuggestions && (
            <>
              <RecentSearches recent={recent} onSelect={setQueryFromRecent} onClear={clearRecent} />
              <SearchSuggestions suggestions={suggestions} />
            </>
          )}
          {showTagSuggestions && (
            <SearchTagSuggestions
              tags={tagSuggestions}
              onTagSelect={setQuery}
              query={trimmedQuery}
            />
          )}
          {showResults && (
            <SearchResultList
              ref={listRef}
              items={visibleResults}
              activeIndex={activeIndex}
              getHref={getHref}
              onItemClick={handleResultClick}
              onActiveIndexChange={setActiveIndex}
            />
          )}
        </DialogBody>
        {loaded && !showEmpty && (
          <SearchFooter
            resultCount={hasQuery ? filtered.length : 0}
            visibleCount={visibleResults.length}
            {...(hasMore && { onShowMore: showMore })}
            hasQuery={hasQuery}
            isTagSearch={isTagSearch}
            tagCount={tagSuggestions.length}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export default SearchModal;
