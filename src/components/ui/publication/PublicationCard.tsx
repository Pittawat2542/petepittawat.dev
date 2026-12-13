import { Building2, CalendarDays, FileText, Users } from 'lucide-react';
import { toPublicationCardVisualInput } from '@/lib/card-visual';
import type { Publication } from '@/types';
import CollectionCard from '../cards/CollectionCard';
import { Badge } from '../core/badge';
import { deduplicateArtifacts, renderAuthorsBold, toTitleCase } from './utils';

function AuthorList({ authors, compact = false }: { authors: string; compact?: boolean }) {
  const all = renderAuthorsBold(authors);
  // Preserve credit order. An ellipsis marks skipped authors before the owner,
  // while "et al." refers only to authors after the final displayed name.
  const abbreviated = compact && all.length > 3;
  const visible = abbreviated ? all.filter((author, i) => i === 0 || author.isOwner) : all;
  return (
    <>
      {visible.map((author, i) => (
        <span key={author.name + i}>
          {i > 0 && (abbreviated && author !== all[1] ? ' … ' : ', ')}
          {author.isOwner ? <strong>{author.name}</strong> : author.name}
          {i === visible.length - 1 && !author.isLast && ' et al.'}
        </span>
      ))}
    </>
  );
}

export function PublicationCard({
  item,
  featured = false,
}: {
  item: Publication;
  featured?: boolean;
}) {
  const resources = deduplicateArtifacts(item);
  const metadata = (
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
    </>
  );
  return (
    <CollectionCard
      kind="Publication"
      visual={toPublicationCardVisualInput(item)}
      featured={featured}
      titleLink={item.url}
      metadata={metadata}
      detailsMetadata={
        <>
          {metadata}
          {item.type && <Badge>{toTitleCase(item.type)}</Badge>}
        </>
      }
      resources={
        item.url
          ? [{ href: item.url, label: 'Paper', ariaLabel: 'Open paper' }, ...resources]
          : resources
      }
      sections={[
        {
          title: 'Authors',
          icon: Users,
          content: (
            <div className="publication-byline">
              <AuthorList authors={item.authors} />
            </div>
          ),
        },
        {
          title: 'Abstract',
          icon: FileText,
          content: item.abstract?.trim() ? item.abstract : 'Abstract coming soon.',
        },
      ]}
    >
      <div className="publication-byline">
        <Users size={15} role="img" aria-label="Authors" />
        <span>
          <AuthorList authors={item.authors} compact />
        </span>
      </div>
    </CollectionCard>
  );
}

export default PublicationCard;
