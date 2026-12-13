// This React root mounts outside Astro islands. Run the React Refresh preamble first.
import 'astro:scripts/before-hydration.js';
import { createRoot } from 'react-dom/client';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/core/badge';
import { Combobox, Select, SelectItem } from '@/components/ui/forms/select';
import { Button } from '@/components/ui/navigation/Button';
import {
  listingOptions,
  listingTagCounts,
  type ListingItem,
  type ListingState,
} from '@/lib/listing';

export function mountFilters(
  panel: HTMLElement,
  fields: string[],
  blog: boolean,
  state: ListingState,
  getItems: () => ListingItem[],
  render: () => void
) {
  const root = createRoot(panel);
  return () => {
    const items = getItems();
    const options = listingOptions(items, fields);
    const counts = listingTagCounts(items);
    const selectedTags = state.tags.filter(Boolean);
    root.render(
      <>
        <div className="editorial-filter-groups">
          <div className="editorial-filter-group">
            <div className="editorial-filter-group__heading">
              <label className="editorial-control-label" htmlFor="listing-sort">
                Sort
              </label>
            </div>
            <Select
              id="listing-sort"
              aria-label="Sort results"
              value={state.sort}
              onValueChange={(value: string) => {
                state.sort = value;
                render();
              }}
            >
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              {!blog && <SelectItem value="title-az">Title A→Z</SelectItem>}
              {!blog && <SelectItem value="title-za">Title Z→A</SelectItem>}
            </Select>
          </div>
          {Object.entries(options).map(([key, values], index) => (
            <div className="editorial-filter-group" key={key}>
              <div className="editorial-filter-group__heading">
                <label className="editorial-control-label" htmlFor={'listing-' + key}>
                  {key[0]?.toUpperCase()}
                  {key.slice(1)}
                </label>
                {index === 0 && (
                  <Button type="button" variant="subtle" size="sm" data-clear-all>
                    Clear all
                  </Button>
                )}
              </div>
              <Select
                id={'listing-' + key}
                aria-label={'Filter by ' + key}
                value={state.filters[key]?.length ? state.filters[key] : 'all'}
                onValueChange={(value: string) => {
                  state.filters[key] = value;
                  render();
                }}
              >
                <SelectItem value="all" icon={key === 'year' && <Calendar />}>
                  {`All ${key === 'series' ? 'series' : key + 's'}`}
                </SelectItem>
                {values.map(value => (
                  <SelectItem key={value} value={value} icon={key === 'year' && <Calendar />}>
                    {value === 'standalone' ? 'Standalone' : value}
                  </SelectItem>
                ))}
              </Select>
            </div>
          ))}
        </div>
        <div className="editorial-filter-group editorial-filter-group--tags">
          <div className="editorial-filter-group__heading">
            <label className="editorial-control-label" htmlFor="listing-tags">
              Tags
            </label>
            {selectedTags.length > 0 && (
              <Button type="button" variant="subtle" size="sm" data-clear-tags>
                Clear tags
              </Button>
            )}
          </div>
          <Combobox
            id="listing-tags"
            multiple
            aria-label="Search tags"
            placeholder="Search tags"
            value={selectedTags}
            onValueChange={tags => {
              state.tags = tags;
              render();
            }}
          >
            {Object.keys(counts)
              .sort((a, b) => a.localeCompare(b))
              .map(tag => (
                <SelectItem
                  key={tag}
                  value={tag}
                  trailing={<Badge className="tabular-nums">{counts[tag]}</Badge>}
                >
                  {tag}
                </SelectItem>
              ))}
          </Combobox>
        </div>
      </>
    );
  };
}
