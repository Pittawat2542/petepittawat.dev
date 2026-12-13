import { Separator } from '@/components/ui/core/separator';
import { Button } from '@/components/ui/navigation/Button';
import {
  Dialog,
  DialogContent,
  DialogBody,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/core/dialog';
import type { FC } from 'react';
import { SearchEmptyState } from '@/components/search/SearchEmptyState';
import { SearchHeader } from '@/components/search/SearchHeader';
import { SearchResultList } from '@/components/search/SearchResultList';
import { SearchSkeleton } from '@/components/search/SearchSkeleton';
import { SearchSuggestions } from '@/components/search/SearchSuggestions';
import { SearchTriggers } from '@/components/search/SearchTriggers';
import { memo } from 'react';
import { SearchFooter } from '@/components/search/SearchFooter';
import { SearchTagSuggestions } from '@/components/search/SearchTagSuggestions';
import { searchResultId, searchResultsId } from '@/components/search/hooks/useSearchNavigation';
import { useSearchController } from '@/components/search/useSearchController';

interface SearchModalProps {
  readonly autoOpen?: boolean;
  readonly hideTriggers?: boolean;
  readonly openKey?: number;
}

const SearchModalComponent: FC<SearchModalProps> = ({
  autoOpen = false,
  hideTriggers = false,
  openKey,
}) => {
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
      toggleType,
      selectAllTypes,
      clearRecent,
      setQueryFromRecent,
      handleOpenChange,
      getHref,
      handleResultClick,
    },
    refs: { listRef, inputRef },
  } = useSearchController({ autoOpen, ...(openKey !== undefined && { openKey }) });

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const isTagSearch = trimmedQuery.startsWith('#');
  const showRecent = open && loaded && !hasQuery && recent.length > 0;
  const showSuggestions = loaded && !hasQuery;
  const showTagSuggestions = loaded && isTagSearch;
  const showResults = visibleResults.length > 0;
  const hasMore = showResults && visibleResults.length < filtered.length;
  const showEmpty = loaded && hasQuery && filtered.length === 0 && !showTagSuggestions;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <SearchTriggers hideTriggers={hideTriggers} />
      <DialogContent
        className="search-modal"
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
          fieldProps={{
            ref: inputRef,
            role: 'combobox',
            'aria-haspopup': 'grid',
            'aria-expanded': showResults,
            'aria-controls': showResults ? searchResultsId : undefined,
            'aria-activedescendant': showResults ? searchResultId(activeIndex) : undefined,
            onKeyDown: onResultKeyDown,
          }}
          query={query}
          onQueryChange={setQuery}
          typeFilter={typeFilter}
          countsByType={countsByType}
          onToggleType={toggleType}
          onSelectAllTypes={selectAllTypes}
          showRecent={showRecent}
          recent={recent}
          onSelectFromRecent={setQueryFromRecent}
          onClearRecent={clearRecent}
        />
        <Separator />
        <DialogBody className="search-modal__content" role="presentation">
          {failed ? (
            <p role="alert" className="p-6 text-white">
              Search could not load.{' '}
              <Button type="button" onClick={retry} variant="subtle" size="sm">
                Retry
              </Button>
            </p>
          ) : (
            !loaded && <SearchSkeleton />
          )}
          {showSuggestions && <SearchSuggestions suggestions={suggestions} />}
          {showTagSuggestions && (
            <SearchTagSuggestions
              tags={tagSuggestions}
              onTagSelect={setQuery}
              query={trimmedQuery}
            />
          )}
          {showEmpty && <SearchEmptyState suggestions={suggestions} />}
          {showResults && (
            <SearchResultList
              ref={listRef}
              items={visibleResults}
              activeIndex={activeIndex}
              getHref={getHref}
              onItemClick={handleResultClick}
              onActiveIndexChange={setActiveIndex}
              query={query}
              onTagClick={tag => {
                setQuery('#' + tag);
              }}
            />
          )}
        </DialogBody>
        {loaded && (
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
};

// Memoize the component with custom comparison
export const SearchModal = memo(SearchModalComponent, (prevProps, nextProps) => {
  return (
    prevProps.autoOpen === nextProps.autoOpen &&
    prevProps.hideTriggers === nextProps.hideTriggers &&
    prevProps.openKey === nextProps.openKey
  );
});

SearchModal.displayName = 'SearchModal';
export default SearchModal;
