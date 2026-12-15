import { Children, isValidElement, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ItemListProps {
  children: ReactNode;
  className?: string | undefined;
}

function itemKey(child: ReactNode, index: number) {
  return isValidElement(child) && child.key != null ? child.key : String(index);
}

/** Each direct child occupies one flex slot that wraps cleanly within its container. */
export function ItemList({ children, className }: ItemListProps) {
  const items = Children.toArray(children);
  if (!items.length) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((child, index) => (
        <div key={itemKey(child, index)} className="max-w-full min-w-0">
          {child}
        </div>
      ))}
    </div>
  );
}
