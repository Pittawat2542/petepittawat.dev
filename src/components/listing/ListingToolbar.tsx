import { Badge } from '@/components/ui/core/badge';
import { Button } from '@/components/ui/navigation/Button';
import { Filter } from 'lucide-react';
import SearchInput from '@/components/ui/interaction/SearchInput';
import BlogLanguageSwitcher from '@/components/ui/blog/BlogLanguageSwitcher';
import { selectListing, readListingState } from '@/lib/listing';
import type { ListingItem } from '@/lib/listing';

export default function ListingToolbar({
  items,
  blog = false,
  fields,
  initialTags = [],
  placeholder,
}: {
  items: ListingItem[];
  blog?: boolean;
  fields: string[];
  initialTags?: readonly string[];
  placeholder: string;
}) {
  const initialCount = selectListing(
    items,
    readListingState(new URL('https://local.invalid'), initialTags)
  ).length;
  return (
    <div className="editorial-filter-panel flex flex-col gap-3" data-listing-toolbar>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1" data-listing-query>
            <SearchInput value="" onChange={() => {}} placeholder={placeholder} staticControls />
          </div>
          <Button
            type="button"
            variant="outline"
            className="editorial-filter-toggle"
            aria-expanded="false"
            aria-controls="listing-filters"
            aria-label="Toggle filters"
            data-toggle-filters
          >
            <Filter size={17} />
            Filters
            <Badge
              variant="primary"
              className="tabular-nums"
              data-active-count
              hidden={!initialTags.length}
            >
              {initialTags.length}
            </Badge>
          </Button>
        </div>
        <div className="static-toolbar-tools grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
          {blog && (
            <BlogLanguageSwitcher
              ariaLabel="Select blog language"
              variant="toolbar"
              tone="editorial"
              onSelect={() => {}}
              options={[
                {
                  locale: 'en',
                  label: 'English',
                  shortLabel: 'EN',
                  available: true,
                  isActive: true,
                },
                {
                  locale: 'th',
                  label: 'ภาษาไทย',
                  shortLabel: 'TH',
                  available: true,
                  isActive: false,
                },
              ]}
            />
          )}
          <div
            className="editorial-results-info"
            role="status"
            aria-live="polite"
            data-results-count
          >
            {initialCount} of {items.length} {initialTags.length ? 'matching' : 'total'} results
          </div>
        </div>
      </div>
      <div data-active-filters hidden={!initialTags.length} className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="editorial-control-label">Active filters</span>
          <Button type="button" variant="subtle" size="sm" data-clear-all>
            Clear all
          </Button>
        </div>
        <div data-active-chips className="flex flex-wrap gap-3">
          {initialTags.map(tag => (
            <Button
              key={tag}
              type="button"
              data-remove-key="tag"
              data-remove-value={tag}
              variant="outline"
              size="sm"
              aria-label={`Remove tag ${tag}`}
            >
              {tag} ×
            </Button>
          ))}
        </div>
      </div>
      <div
        id="listing-filters"
        data-filter-panel
        hidden
        className="editorial-filter-panel__body editorial-filter-panel__filters space-y-4"
        data-fields={JSON.stringify(fields)}
      />
      <p role="status" data-locale-status hidden />
    </div>
  );
}
