import { Tag as TopicTag } from '@/components/ui/core/Tag';
import { ItemList } from '@/components/ui/core/ItemList';
import { Badge } from '@/components/ui/core/badge';
import { Button } from '@/components/ui/navigation/Button';
import type { FC } from 'react';
import { memo } from 'react';
import { Tag } from 'lucide-react';

interface TagSuggestion {
  readonly name: string;
  readonly count: number;
}

interface SearchTagSuggestionsProps {
  readonly tags: readonly TagSuggestion[];
  readonly onTagSelect: (query: string) => void;
  readonly query: string;
}

export const SearchTagSuggestionsComponent: FC<SearchTagSuggestionsProps> = ({
  tags,
  onTagSelect,
  query,
}) => {
  return (
    <div className="flex flex-col bg-[var(--surface-search-tags)] px-6 py-8">
      <div className="text-muted-foreground mb-4 flex items-center gap-2">
        <Tag size={14} className="animate-pulse-subtle" />
        <h3 className="type-micro font-bold tracking-wider uppercase">
          {query === '#' ? 'Filter by Tag' : 'Matching Tags'}
        </h3>
      </div>

      <ItemList>
        {tags.map(tag => (
          <Button
            size="sm"
            key={tag.name}
            type="button"
            onClick={() => {
              onTagSelect('#' + tag.name);
            }}
            variant="subtle"
            className="min-w-0 wrap-anywhere"
          >
            <TopicTag tag={tag.name} />
            <Badge variant="minimal" className="shrink-0 tabular-nums">
              {tag.count}
            </Badge>
          </Button>
        ))}
      </ItemList>
    </div>
  );
};

export const SearchTagSuggestions = memo(SearchTagSuggestionsComponent);
SearchTagSuggestions.displayName = 'SearchTagSuggestions';
export default SearchTagSuggestions;
