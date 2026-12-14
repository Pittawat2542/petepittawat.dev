import { navIcons } from '@/components/header/navIcons';
import { Button } from '@/components/ui/navigation/Button';
import { ItemList } from '@/components/ui/core/ItemList';
import type { SearchItem } from './types';

const pageIcons = new Map(Object.entries(navIcons).map(([key, Icon]) => [`page:${key}`, Icon]));

export function SearchSuggestions({ suggestions }: { suggestions: readonly SearchItem[] }) {
  if (!suggestions.length) return null;
  return (
    <div className="space-y-3 px-6 py-5">
      <h3 className="type-control font-semibold">Suggested pages</h3>
      <ItemList className="gap-1">
        {suggestions.map(page => {
          const Icon = pageIcons.get(page.id);
          return (
            <Button size="sm" variant="subtle" key={page.id} href={page.localizedUrl}>
              {Icon && <Icon size={16} aria-hidden="true" />}
              {page.title}
            </Button>
          );
        })}
      </ItemList>
    </div>
  );
}
