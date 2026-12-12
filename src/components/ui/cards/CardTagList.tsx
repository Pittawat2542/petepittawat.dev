import { Button } from '@/components/ui/navigation/Button';
import { memo, type FC } from 'react';
import { Badge } from '@/components/ui/core/badge';
import { cn } from '@/lib/utils';
import { getCardAccentTint } from './cardTone';
import { MeasuredOverflowRow } from './MeasuredOverflowRow';

interface CardTagListProps {
  readonly tags?: readonly string[] | undefined;
  readonly tone?: 'accent' | 'muted' | undefined;
  readonly maxVisible?: number;
  readonly featuredMaxVisible?: number;
  readonly featured?: boolean;
  readonly minVisible?: number;
  readonly detailsTrigger?: boolean;
  readonly overflowLabel?: string;
  readonly viewportSafe?: boolean;
  readonly className?: string | undefined;
}

const CardTagListComponent: FC<CardTagListProps> = ({
  tags,
  tone = 'accent',
  maxVisible,
  featuredMaxVisible,
  featured,
  minVisible = 1,
  detailsTrigger,
  overflowLabel = 'Show all tags',
  viewportSafe,
  className,
}) => {
  if (!tags?.length) return null;

  const mutedStyle =
    tone === 'muted'
      ? {
          borderColor: getCardAccentTint(20),
          background: getCardAccentTint(6),
        }
      : {
          borderColor: 'color-mix(in oklab, var(--card-accent) 20%, transparent)',
          color: 'color-mix(in oklab, var(--card-accent) 74%, white)',
          background: 'color-mix(in oklab, var(--card-accent) 8%, rgba(15,23,42,0.3))',
        };
  const renderTag = (tag: string) => (
    <Badge
      className={cn(
        'type-meta max-w-full min-w-0 rounded-[var(--radius-control)] border px-3 py-1 font-medium',
        tone === 'muted' && 'text-white/70'
      )}
      variant="outline"
      style={mutedStyle}
    >
      <span className="min-w-0 wrap-anywhere">{tag}</span>
    </Badge>
  );
  const renderOverflow = (hiddenCount: number) =>
    detailsTrigger ? (
      <Button
        type="button"
        variant="subtle"
        size="sm"
        className="whitespace-nowrap"
        data-details-trigger
        aria-label={`${overflowLabel}: ${hiddenCount} more`}
      >
        +{hiddenCount} more
      </Button>
    ) : null;

  if (typeof maxVisible === 'number' && detailsTrigger) {
    return (
      <MeasuredOverflowRow
        items={tags}
        maxVisible={maxVisible}
        featuredMaxVisible={featuredMaxVisible}
        featured={featured}
        overflowLabel={overflowLabel}
        minVisible={minVisible}
        overflowPlacement="pinned"
        getKey={tag => tag}
        renderItem={renderTag}
        renderOverflow={renderOverflow}
        viewportSafe={viewportSafe}
        className={cn('-my-1 flex-nowrap py-1', className)}
      />
    );
  }

  return (
    <div
      className={cn('flex flex-wrap gap-2', viewportSafe && 'max-w-[calc(100vw-5rem)]', className)}
    >
      {tags.map(tag => (
        <div key={tag} className="max-w-full min-w-0">
          {renderTag(tag)}
        </div>
      ))}
    </div>
  );
};

export const CardTagList = memo(CardTagListComponent);

CardTagList.displayName = 'CardTagList';
