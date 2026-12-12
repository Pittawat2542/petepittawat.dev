import { Button } from '@/components/ui/navigation/Button';
import { Clock } from 'lucide-react';
import type { FC } from 'react';
import { memo } from 'react';

interface RecentSearchesProps {
  readonly recent: readonly string[];
  readonly onSelect: (value: string) => void;
  readonly onClear: () => void;
}

const RecentSearchesComponent: FC<RecentSearchesProps> = ({ recent, onSelect, onClear }) => {
  if (recent.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
        <Clock size={12} /> Recent:
      </span>
      {recent.map(entry => (
        <Button
          type="button"
          size="sm"
          key={entry}
          variant="outline"
          className="min-w-0 wrap-anywhere"
          onClick={() => {
            onSelect(entry);
          }}
          aria-label={`Use recent search ${entry}`}
        >
          {entry}
        </Button>
      ))}
      <Button
        type="button"
        size="sm"
        variant="subtle"
        onClick={onClear}
        aria-label="Clear recent searches"
      >
        Clear
      </Button>
    </div>
  );
};

// Memoize the component with custom comparison
export const RecentSearches = memo(RecentSearchesComponent, (prevProps, nextProps) => {
  return (
    prevProps.recent === nextProps.recent &&
    prevProps.onSelect === nextProps.onSelect &&
    prevProps.onClear === nextProps.onClear
  );
});

RecentSearches.displayName = 'RecentSearches';
export default RecentSearches;
