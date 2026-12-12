import './item-list.css';
import { Children, isValidElement, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/navigation/Button';
import { resolveVisibleItemCount } from './itemOverflow';

type ItemListProps = {
  children: ReactNode;
  className?: string | undefined;
  viewportSafe?: boolean | undefined;
} & (
  | { maxVisible?: never }
  | ({
      maxVisible: number | undefined;
      overflowPlacement?: 'inline' | 'pinned';
      minVisible?: number | undefined;
      featuredMaxVisible?: number;
      featured?: boolean;
      overflowLabel?: string;
    } & (
      | { renderOverflow: (hiddenCount: number) => ReactNode }
      | {
          overflowButtonProps: ButtonHTMLAttributes<HTMLButtonElement> & {
            [key: `data-${string}`]: string | boolean;
          };
        }
    ))
);

function itemKey(child: ReactNode, index: number) {
  return isValidElement(child) && child.key != null ? child.key : String(index);
}

/** Each direct child occupies one slot. When limited, reserve a slot for overflow. */
export function ItemList({ children, className, ...props }: ItemListProps) {
  const items = Children.toArray(children);
  if (!items.length) return null;

  if (props.maxVisible === undefined) {
    return (
      <div
        className={cn(
          'flex flex-wrap items-center gap-2',
          props.viewportSafe && 'max-w-[calc(100vw-5rem)]',
          className
        )}
      >
        {items.map((child, index) => (
          <div key={itemKey(child, index)} className="max-w-full min-w-0">
            {child}
          </div>
        ))}
      </div>
    );
  }

  const {
    maxVisible,
    minVisible = 1,
    featuredMaxVisible,
    featured,
    overflowLabel = 'Show all items',
    viewportSafe,
  } = props;
  const isPinned = props.overflowPlacement !== 'inline';
  const visibleCount = resolveVisibleItemCount(
    items.length,
    featured ? (featuredMaxVisible ?? maxVisible) : maxVisible,
    minVisible
  );
  const capacity =
    featuredMaxVisible === undefined
      ? visibleCount
      : resolveVisibleItemCount(
          items.length,
          Math.max(featuredMaxVisible, maxVisible ?? 0),
          minVisible
        );
  const visibleItems = items.slice(0, capacity);
  const hiddenCount = Math.max(0, items.length - visibleCount);
  const itemWrapperClassName = 'inline-flex min-w-0 max-w-full';
  const overflowWrapperClassName = isPinned
    ? 'inline-flex min-w-0 shrink-0 justify-self-end'
    : 'inline-flex min-w-0 shrink-0';

  const renderedItems = visibleItems.map((item, index) => (
    <div
      key={itemKey(item, index)}
      data-card-overflow-item
      hidden={index >= visibleCount}
      className={itemWrapperClassName}
    >
      {item}
    </div>
  ));

  const renderedOverflow =
    hiddenCount > 0 || featuredMaxVisible !== undefined ? (
      <div data-card-overflow-more hidden={!hiddenCount} className={overflowWrapperClassName}>
        {'renderOverflow' in props ? (
          props.renderOverflow(hiddenCount)
        ) : (
          <Button
            type="button"
            variant="subtle"
            size="sm"
            className="whitespace-nowrap"
            aria-label={`${overflowLabel}: ${hiddenCount} more`}
            {...props.overflowButtonProps}
          >
            +{hiddenCount} more
          </Button>
        )}
      </div>
    ) : null;

  if (isPinned) {
    const pinnedGridClassName =
      hiddenCount > 0 ? 'grid-cols-[minmax(0,1fr)_auto] gap-2' : 'grid-cols-[minmax(0,1fr)] gap-0';

    return (
      <div
        data-adaptive-overflow={featuredMaxVisible === undefined ? undefined : items.length}
        data-overflow-min={minVisible}
        data-overflow-max={maxVisible ?? items.length}
        data-overflow-featured-max={featuredMaxVisible}
        data-overflow-label={overflowLabel}
        className={cn(
          'relative -my-1 grid w-full max-w-full min-w-0 items-center py-1',
          pinnedGridClassName,
          viewportSafe && 'max-w-[calc(100vw-5rem)]',
          className
        )}
      >
        <div
          data-card-overflow-track
          className="flex max-w-full min-w-0 flex-wrap items-center gap-2"
        >
          {renderedItems}
        </div>
        {renderedOverflow}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative -my-1 flex w-full max-w-full min-w-0 flex-wrap items-center gap-2 py-1',
        viewportSafe && 'max-w-[calc(100vw-5rem)]',
        className
      )}
    >
      {renderedItems}
      {renderedOverflow}
    </div>
  );
}
