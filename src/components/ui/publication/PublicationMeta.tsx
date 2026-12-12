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
  const badgeProps = { className: 'type-meta', style: { color: accent } };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {item.type && (
        <Badge {...badgeProps} title={item.type}>
          {toTitleCase(item.type)}
        </Badge>
      )}
      {item.venue && (
        <Badge {...badgeProps}>
          <Building2 size={12} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 wrap-anywhere">{item.venue}</span>
        </Badge>
      )}
      <Badge {...badgeProps}>
        <CalendarDays size={12} aria-hidden="true" />
        {item.year}
      </Badge>
    </div>
  );
};

// Memoize the component with custom comparison
export const PublicationMeta = memo(PublicationMetaComponent, (prevProps, nextProps) => {
  return prevProps.item === nextProps.item && prevProps.accent === nextProps.accent;
});

PublicationMeta.displayName = 'PublicationMeta';
export default PublicationMeta;
