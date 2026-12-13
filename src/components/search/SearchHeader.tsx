import { Tooltip } from '@/components/ui/core/tooltip';
import { Button } from '@/components/ui/navigation/Button';
import type { SearchItemType } from './types';

import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import type { FC } from 'react';
import { SEARCH_TYPE_META } from './types';
import { Badge } from '@/components/ui/core/badge';
import { Select, SelectItem } from '@/components/ui/forms/select';
import SearchInput, { type SearchFieldProps } from '@/components/ui/interaction/SearchInput';
import { DialogClose, DialogHeader } from '@/components/ui/core/dialog';
import { memo } from 'react';

interface SearchHeaderProps {
  readonly fieldProps: SearchFieldProps;
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly filtersDisabled: boolean;
  readonly typeFilter: Set<SearchItemType>;
  readonly countsByType: Map<SearchItemType, number>;
  readonly onTypesChange: (types: SearchItemType[]) => void;
}

const SearchHeaderComponent: FC<SearchHeaderProps> = ({
  fieldProps,
  query,
  onQueryChange,
  filtersDisabled,
  typeFilter,
  countsByType,
  onTypesChange,
}) => {
  const all = typeFilter.size === SEARCH_TYPE_META.length;
  return (
    <DialogHeader closeLabel={false} className="search-modal__header">
      <div className="min-w-0 flex-1">
        <SearchInput
          fieldProps={fieldProps}
          value={query}
          onChange={onQueryChange}
          placeholder="Search or type # for tags"
          ariaLabel="Universal search"
        />
      </div>
      <Select
        disabled={filtersDisabled}
        multiple
        value={all ? ['all'] : [...typeFilter]}
        aria-label={all ? 'Filters' : 'Filters, ' + typeFilter.size + ' selected'}
        trigger={
          <Button type="button" variant="subtle" className="search-filters">
            <SlidersHorizontal size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Filters</span>
            {!all && <Badge variant="minimal">{typeFilter.size}</Badge>}
          </Button>
        }
        onValueChange={values => {
          const reset = !all && values.includes('all');
          onTypesChange(
            reset ? [] : SEARCH_TYPE_META.map(({ key }) => key).filter(key => values.includes(key))
          );
        }}
      >
        <SelectItem
          value="all"
          icon={<LayoutGrid size={18} />}
          trailing={
            <Badge variant="minimal">
              {Array.from(countsByType.values()).reduce((sum, n) => sum + n, 0)}
            </Badge>
          }
        >
          All
        </SelectItem>
        {SEARCH_TYPE_META.map(({ key, label, Icon }) => (
          <SelectItem
            key={key}
            value={key}
            icon={<Icon size={18} />}
            trailing={<Badge variant="minimal">{countsByType.get(key) ?? 0}</Badge>}
          >
            {label}
          </SelectItem>
        ))}
      </Select>
      <Tooltip content="Close search (Esc)" side="bottom">
        <DialogClose asChild>
          <Button type="button" variant="subtle" aria-label="Close search">
            <X size={16} aria-hidden="true" />
          </Button>
        </DialogClose>
      </Tooltip>
    </DialogHeader>
  );
};

export const SearchHeader = memo(SearchHeaderComponent);
