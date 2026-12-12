import { Building2, CalendarDays } from 'lucide-react';
import { memo } from 'react';
import type { FC } from 'react';

import { Badge } from '@/components/ui/core/badge';
import type { Publication } from '@/types';
import { toTitleCase } from './utils';

interface PublicationMetaProps {
  readonly item: Publication;
  readonly accent: string;
}

const PublicationMetaComponent: FC<PublicationMetaProps> = ({ item, accent }) => {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[color:var(--white)]/60 md:text-sm">
      {item.type ? (
        <Badge
          className="type-meta max-w-full rounded-[var(--radius-control)] px-3 py-1 font-medium wrap-anywhere"
          style={{
            color: accent,
            borderColor: `color-mix(in oklab, ${accent} 52%, transparent)`,
            background: `linear-gradient(180deg, color-mix(in oklab, ${accent} 14%, transparent), color-mix(in oklab, ${accent} 8%, transparent))`,
          }}
          title={item.type}
        >
          {toTitleCase(item.type)}
        </Badge>
      ) : null}

      {item.venue ? (
        <span
          className="type-meta inline-flex max-w-full items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1 font-medium"
          style={{
            color: accent,
            background: `linear-gradient(180deg, color-mix(in oklab, ${accent} 12%, transparent), color-mix(in oklab, ${accent} 7%, transparent))`,
            border: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
          }}
        >
          <Building2 size={12} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 wrap-anywhere">{item.venue}</span>
        </span>
      ) : null}

      <span
        className="type-meta inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1 font-medium"
        style={{
          color: accent,
          background: `linear-gradient(180deg, color-mix(in oklab, ${accent} 12%, transparent), color-mix(in oklab, ${accent} 7%, transparent))`,
          border: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
        }}
      >
        <CalendarDays size={12} aria-hidden="true" />
        <span>{item.year}</span>
      </span>
    </div>
  );
};

// Memoize the component with custom comparison
export const PublicationMeta = memo(PublicationMetaComponent, (prevProps, nextProps) => {
  return prevProps.item === nextProps.item && prevProps.accent === nextProps.accent;
});

PublicationMeta.displayName = 'PublicationMeta';
export default PublicationMeta;
