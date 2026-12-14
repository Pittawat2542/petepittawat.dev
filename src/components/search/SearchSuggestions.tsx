import { Button } from '@/components/ui/navigation/Button';
import { ItemList } from '@/components/ui/core/ItemList';
import type { SearchItem } from './types';

export function SearchSuggestions({ suggestions }: { suggestions: readonly SearchItem[] }) {
  if (!suggestions.length) return null;
  return (
    <div className="space-y-3 px-6 py-5">
      <h3 className="type-control font-semibold">Suggested pages</h3>
      <ItemList>
        {suggestions.map(page => (
          <Button size="sm" variant="subtle" key={page.id} href={page.localizedUrl}>
            {page.title}
          </Button>
        ))}
      </ItemList>
    </div>
  );
}
