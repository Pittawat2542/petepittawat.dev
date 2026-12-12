import { Button } from '@/components/ui/navigation/Button';
import { Command, Search as SearchIcon } from 'lucide-react';

import { DialogTrigger } from '@/components/ui/core/dialog';
import type { FC } from 'react';

import { memo } from 'react';

interface SearchTriggersProps {
  readonly hideTriggers?: boolean;
}

const SearchTriggersComponent: FC<SearchTriggersProps> = ({ hideTriggers = false }) => {
  if (hideTriggers) return null;

  return (
    <>
      {/* Desktop trigger */}
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="subtle"
          className="hidden! md:inline-flex!"
          aria-label="Open search"
          title="Search (⌘/Ctrl + K)"
        >
          <SearchIcon size={16} className="opacity-80" />
          <span className="opacity-90">Search</span>
          <span className="ml-2 hidden items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-xs text-white/70 lg:inline-flex">
            <Command size={12} />K
          </span>
        </Button>
      </DialogTrigger>

      {/* Mobile trigger */}
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="subtle"
          className="md:hidden!"
          aria-label="Open search"
          title="Search"
        >
          <SearchIcon size={18} className="opacity-90" />
        </Button>
      </DialogTrigger>
    </>
  );
};

// Memoize the component
export const SearchTriggers = memo(SearchTriggersComponent);
SearchTriggers.displayName = 'SearchTriggers';
export default SearchTriggers;
