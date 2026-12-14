import { forwardRef } from 'react';
import { CornerDownLeft, ExternalLink } from 'lucide-react';
import { searchResultId, searchResultsId } from './hooks/useSearchNavigation';
import { highlightTitle } from './utils';
import { SEARCH_TYPE_META_MAP, type AugmentedSearchItem } from './types';

type SearchResultListProps = {
  items: AugmentedSearchItem[];
  activeIndex: number;
  getHref: (item: AugmentedSearchItem) => string;
  onItemClick: (item: AugmentedSearchItem) => void;
  onActiveIndexChange: (index: number) => void;
};

export const SearchResultList = forwardRef<HTMLDivElement, SearchResultListProps>(
  ({ items, activeIndex, getHref, onItemClick, onActiveIndexChange }, ref) => (
    <div
      ref={ref}
      className="search-results"
      id={searchResultsId}
      role="grid"
      aria-label="Search results"
    >
      {items.map((item, index) => {
        const { Icon, label } = SEARCH_TYPE_META_MAP[item.type];
        const active = index === activeIndex;
        return (
          <div
            id={searchResultId(index)}
            key={item.id}
            role="row"
            aria-selected={active}
            onMouseMove={() => {
              if (!active) onActiveIndexChange(index);
            }}
          >
            <div role="gridcell">
              <a
                href={getHref(item)}
                onClick={() => {
                  onItemClick(item);
                }}
                className="search-result"
              >
                <span
                  className="search-result__icon glass-surface"
                  data-type={item.type}
                  aria-hidden="true"
                >
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 lang={item.locale}>{highlightTitle(item.title, item.__titlePositions)}</h3>
                  <div className="search-result__meta">
                    {label}
                    {(item.locale === 'th' || item.isFallback) && (
                      <> · {item.locale.toUpperCase()}</>
                    )}
                    {item.date && (
                      <>
                        {' '}
                        · <time>{String(item.date).slice(0, 10)}</time>
                      </>
                    )}
                  </div>
                </div>
                {item.localizedUrl.startsWith('https://') && (
                  <ExternalLink size={14} aria-label="External article" />
                )}
                {active && (
                  <CornerDownLeft className="search-result__enter" size={16} aria-hidden="true" />
                )}
              </a>
            </div>
          </div>
        );
      })}
    </div>
  )
);
SearchResultList.displayName = 'SearchResultList';
