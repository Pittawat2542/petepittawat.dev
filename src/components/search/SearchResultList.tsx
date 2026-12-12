import { Button } from '@/components/ui/navigation/Button';
import { forwardRef } from 'react';
import { searchResultId, searchResultsId } from './hooks/useSearchNavigation';
import { Badge } from '@/components/ui/core/badge';
import { CornerDownLeft, Command, ArrowRight, ExternalLink } from 'lucide-react';

import { cn } from '@/lib/utils';
import { highlightTitle } from './utils';
import {
  SEARCH_TYPE_META_MAP,
  type AugmentedSearchItem,
  type SearchItemType,
  typeAccentClasses,
} from './types';

type SearchResultListProps = {
  items: AugmentedSearchItem[];
  activeIndex: number;
  getHref: (item: AugmentedSearchItem) => string;
  onItemClick: (item: AugmentedSearchItem) => void;
  onActiveIndexChange: (index: number) => void;
  query?: string;
  onTagClick?: (tag: string) => void;
};

export const SearchResultList = forwardRef<HTMLDivElement, SearchResultListProps>(
  (
    { items, activeIndex, getHref, onItemClick, onActiveIndexChange, query = '', onTagClick },
    ref
  ) => {
    const renderTypeIcon = (type: SearchItemType) => {
      const meta = SEARCH_TYPE_META_MAP[type];
      const Icon = meta.Icon;
      return <Icon size={14} />;
    };

    return (
      <div
        ref={ref}
        className="divide-border divide-y"
        id={searchResultsId}
        role="grid"
        aria-label="Search results"
      >
        {items.map((item, index) => (
          <div
            id={searchResultId(index)}
            key={item.id}
            role="row"
            aria-selected={index === activeIndex}
            className={cn(
              'search-result-item-wrapper flex flex-col transition-colors hover:bg-white/5',
              index === activeIndex && 'search-result-item-wrapper--active'
            )}
            onMouseEnter={() => {
              onActiveIndexChange(index);
            }}
          >
            <div role="gridcell">
              <a
                href={getHref(item)}
                className={cn(
                  'grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-4 pt-3 pb-2 transition-colors sm:grid-cols-[var(--result-meta-width)_minmax(0,1fr)_auto]',
                  'focus-visible:ring-ring/40 focus-visible:ring-2 focus-visible:outline-none'
                )}
                onClick={() => {
                  onItemClick(item);
                }}
              >
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div
                    className={cn(
                      'rounded-md border border-white/10 p-2',
                      typeAccentClasses(item.type)
                    )}
                  >
                    {renderTypeIcon(item.type)}
                  </div>
                  <Badge className={cn('capitalize', typeAccentClasses(item.type))}>
                    {item.type}
                  </Badge>
                  {(item.locale === 'th' ||
                    (item.isFallback && item.availableLocales.length > 1)) && (
                    <Badge className="type-meta bg-white/10 text-white/75">
                      {item.locale.toUpperCase()}
                    </Badge>
                  )}
                  {item.date && (
                    <time className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
                      {String(item.date).slice(0, 10)}
                    </time>
                  )}
                </div>
                <div className="col-span-full row-start-2 min-w-0 sm:col-span-1 sm:row-start-auto">
                  <h3
                    lang={item.locale}
                    className="type-card-title line-clamp-2 font-semibold text-white"
                  >
                    {highlightTitle(item.title, item.__titlePositions)}
                  </h3>
                  {item.description && (
                    <p className="text-muted-foreground line-clamp-2 text-xs">{item.description}</p>
                  )}
                </div>
                <div className="text-muted-foreground type-caption col-start-2 row-start-1 mt-1 flex items-center gap-2 sm:col-start-3">
                  {index === activeIndex && (
                    <>
                      <span className="hidden items-center gap-1 sm:inline-flex">
                        <CornerDownLeft size={12} /> Open
                      </span>
                      <span className="hidden items-center gap-1 lg:inline-flex">
                        <Command size={12} /> + Enter new tab
                      </span>
                    </>
                  )}
                  {item.localizedUrl.startsWith('https://') ? (
                    <ExternalLink size={14} aria-label="External article" />
                  ) : (
                    <ArrowRight size={14} aria-hidden="true" />
                  )}
                </div>
              </a>
            </div>
            {item.tags && item.tags.length > 0 && (
              <div
                className="mt-1 flex flex-wrap gap-3 px-4 pb-3 sm:ml-[calc(var(--result-meta-width)+var(--space-3))]"
                role="gridcell"
              >
                {item.tags.slice(0, 5).map(tag => {
                  const cleanQuery = query.startsWith('#') ? query.slice(1).trim() : query.trim();
                  const isMatched =
                    cleanQuery && tag.toLowerCase().includes(cleanQuery.toLowerCase());
                  return (
                    <Button
                      size="sm"
                      key={tag}
                      type="button"
                      onClick={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        onTagClick?.(tag);
                      }}
                      variant={isMatched ? 'outline' : 'subtle'}
                      className="min-w-0 wrap-anywhere"
                    >
                      #{tag}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }
);

SearchResultList.displayName = 'SearchResultList';
