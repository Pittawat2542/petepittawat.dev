import { DialogFooter } from '@/components/ui/core/dialog';
import { Button } from '@/components/ui/navigation/Button';
import type { FC } from 'react';
import { memo } from 'react';
import { CornerDownLeft, ArrowUp, ArrowDown } from 'lucide-react';

interface SearchFooterProps {
  readonly onShowMore?: () => void;
  readonly visibleCount: number;
  readonly hasQuery: boolean;
  readonly resultCount: number;
  readonly isTagSearch?: boolean;
  readonly tagCount?: number;
}

const SearchFooterComponent: FC<SearchFooterProps> = ({
  resultCount,
  onShowMore,
  visibleCount,
  hasQuery,
  isTagSearch = false,
  tagCount = 0,
}) => {
  const showTagCount = isTagSearch && resultCount === 0;

  return (
    <DialogFooter className="search-modal__footer" aria-label="Search navigation help">
      <div className="flex items-center gap-3">
        {onShowMore && (
          <Button type="button" variant="subtle" size="sm" onClick={onShowMore}>
            Show more
          </Button>
        )}
        <span role="status" className="text-muted-foreground font-medium tabular-nums">
          {hasQuery &&
            (showTagCount
              ? `${tagCount} ${tagCount === 1 ? 'tag' : 'tags'}`
              : visibleCount < resultCount
                ? `${visibleCount} of ${resultCount} results`
                : `${resultCount} ${resultCount === 1 ? 'result' : 'results'}`)}
        </span>
      </div>
      <div className="ml-auto hidden flex-wrap items-center gap-4 sm:flex">
        <span className="flex items-center gap-2">
          <kbd className="type-micro border-border glass-surface text-muted-foreground inline-flex h-5 items-center justify-center rounded border px-2 font-mono font-medium">
            <ArrowUp size={10} aria-hidden="true" />
            <span className="sr-only">Up Arrow</span>
          </kbd>
          <kbd className="type-micro border-border glass-surface text-muted-foreground inline-flex h-5 items-center justify-center rounded border px-2 font-mono font-medium">
            <ArrowDown size={10} aria-hidden="true" />
            <span className="sr-only">Down Arrow</span>
          </kbd>
          <span className="text-muted-foreground">Move</span>
        </span>
        <span className="flex items-center gap-2">
          <kbd className="type-micro border-border glass-surface text-muted-foreground inline-flex h-5 items-center justify-center rounded border px-2 font-mono font-medium">
            <CornerDownLeft size={10} aria-hidden="true" />
            <span className="sr-only">Enter</span>
          </kbd>
          <span className="text-muted-foreground">Open</span>
        </span>
        <span className="flex items-center gap-2">
          <kbd className="type-micro border-border glass-surface text-muted-foreground inline-flex h-5 items-center justify-center rounded border px-2 font-mono font-medium">
            Esc
          </kbd>
          <span className="text-muted-foreground">Close</span>
        </span>
      </div>
    </DialogFooter>
  );
};

export const SearchFooter = memo(SearchFooterComponent);
SearchFooter.displayName = 'SearchFooter';
export default SearchFooter;
