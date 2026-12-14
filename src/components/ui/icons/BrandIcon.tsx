import { cn } from '@/lib/utils';
import '../core/brand-icon.css';
import type { SimpleIcon } from 'simple-icons';

interface Props {
  icon: Pick<SimpleIcon, 'path' | 'title'>;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
  title?: string;
  decorative?: boolean;
  tile?: boolean;
}

export default function BrandIcon({
  icon,
  className,
  title = icon.title,
  decorative = true,
  size = 'default',
  tile = false,
}: Props) {
  return (
    <span
      data-slot="item-media"
      data-variant="icon"
      data-size={size}
      className={cn('brand-icon', tile && 'brand-tile', className)}
    >
      <svg
        viewBox="0 0 24 24"
        width="100%"
        height="100%"
        fill="currentColor"
        role={decorative ? undefined : 'img'}
        aria-hidden={decorative ? 'true' : undefined}
        aria-label={decorative ? undefined : title}
      >
        <path d={icon.path} />
      </svg>
    </span>
  );
}
