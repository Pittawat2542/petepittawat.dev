import { Building2, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/core/badge';
import type { Publication } from '@/types';
import { toTitleCase } from './utils';

interface PublicationMetaProps {
  readonly item: Publication;
  readonly showType?: boolean;
}

export function PublicationMeta({ item, showType = false }: PublicationMetaProps) {
  return (
    <>
      <span>
        <CalendarDays size={15} role="img" aria-label="Year" />
        {item.year}
      </span>
      {item.venue && (
        <span>
          <Building2 size={15} role="img" aria-label="Venue" />
          {item.venue}
        </span>
      )}
      {showType && item.type && <Badge>{toTitleCase(item.type)}</Badge>}
    </>
  );
}

export default PublicationMeta;
