import { listingPolicy } from '@/lib/listing';
import { Badge } from '@/components/ui/core/badge';
import { Button } from '@/components/ui/navigation/Button';
import ArchiveSelect from './ArchiveSelect';
import {
  ArrowDownWideNarrow,
  CalendarDays,
  Languages,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import SearchInput from '@/components/ui/interaction/SearchInput';
import { SegmentedControl } from '@/components/ui/core/SegmentedControl';
import { allowsMultiple, dateOrder, listingOptions } from '@/lib/listing';
import type { ListingItem } from '@/lib/listing';

export default function ArchiveToolbar({
  items,
  kind,
  fields,
  initialTags = [],
  placeholder,
}: {
  items: ListingItem[];
  kind: string;
  fields: string[];
  initialTags?: readonly string[];
  placeholder: string;
}) {
  const { noun } = listingPolicy(kind);
  return (
    <div data-listing-toolbar className="archive-toolbar">
      <div className="archive-switches">
        {kind === 'blog' ? (
          <div className="archive-switch">
            <Languages aria-hidden="true" size={16} />
            <SegmentedControl
              ariaLabel="Select blog language"
              dataAttribute="data-locale"
              value="en"
              options={[
                { value: 'en', label: 'EN', lang: 'en', ariaLabel: 'English' },
                { value: 'th', label: 'ไทย', lang: 'th', ariaLabel: 'ภาษาไทย' },
              ]}
            />
          </div>
        ) : (
          <div className="archive-switch archive-sort-field">
            <span className="archive-sort-label" aria-hidden="true">
              Sort
            </span>
            <CalendarDays aria-hidden="true" size={16} />
            <Type aria-hidden="true" size={16} />
            <SegmentedControl
              ariaLabel="Sort by"
              value="date"
              dataAttribute="data-sort-by"
              options={[
                { value: 'date', label: 'Date' },
                { value: 'title', label: 'Title' },
              ]}
            />
          </div>
        )}

        <div className="archive-switch">
          <ArrowDownWideNarrow aria-hidden="true" size={16} />
          <SegmentedControl
            className="archive-sort"
            ariaLabel="Sort results"
            value="newest"
            dataAttribute="data-order"
            options={dateOrder}
          />
        </div>
      </div>
      <Button
        type="button"
        variant="subtle"
        className="editorial-filter-toggle"
        aria-expanded="false"
        aria-controls="listing-filters"
        data-toggle-filters
      >
        <SlidersHorizontal size={16} /> <span data-filter-label>Filters</span>
        <Badge variant="minimal" data-active-count hidden={!initialTags.length}>
          {initialTags.length}
        </Badge>
      </Button>
      <div data-listing-query>
        <SearchInput
          value=""
          ariaLabel={'Search ' + noun}
          onChange={() => {}}
          placeholder={placeholder}
          staticControls
        />
      </div>
      <div className="archive-summary">
        <div data-active-chips hidden className="flex flex-wrap gap-2" />
        <Button type="button" variant="subtle" size="sm" hidden data-clear-all>
          Clear all
        </Button>
        <p role="status" data-locale-status hidden />
        <p role="status" data-select-error hidden>
          Could not load this menu. Select it again to retry.
        </p>
      </div>
      <aside id="listing-filters" className="archive-rail" aria-label="Archive filters">
        <h2 className="sr-only">Topics</h2>
        <div data-topic-query>
          <SearchInput
            value=""
            onChange={() => {}}
            ariaLabel="Search topics"
            placeholder="Search topics"
            staticControls
          />
        </div>
        <div id="archive-tags" data-topics role="group" aria-label="Topics" />
        <p hidden role="status" data-no-topics>
          No matching topics
        </p>
        <Button
          type="button"
          variant="subtle"
          size="sm"
          data-more-topics
          aria-expanded="false"
          aria-controls="archive-tags"
        >
          + All topics
        </Button>

        <div className="editorial-filter-groups">
          {Object.entries(listingOptions(items, fields)).map(([key, values]) => (
            <div key={key} className="editorial-filter-group">
              <label htmlFor={'listing-' + key} className="editorial-control-label">
                {key === 'type' && kind === 'projects' ? 'Project type' : key}
              </label>
              <div data-field={key}>
                <ArchiveSelect
                  field={key}
                  values={values}
                  value={allowsMultiple(key) ? [] : 'all'}
                />
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
