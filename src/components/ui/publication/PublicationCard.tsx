import { getImage } from 'astro:assets';
import profile from '@/assets/images/profile.jpg';
import { Building2, CalendarDays, FileText, Users } from 'lucide-react';
import { toPublicationCardVisualInput } from '@/lib/card-visual';
import type { Publication } from '@/types';
import CollectionCard from '../cards/CollectionCard';
import { Badge } from '../core/badge';
import { deduplicateArtifacts, renderAuthorsBold, toTitleCase } from './utils';

const portrait = await getImage({ src: profile, width: 60, height: 60, format: 'webp' });

function AuthorList({ authors, compact = false }: { authors: string; compact?: boolean }) {
  const all = renderAuthorsBold(authors);
  const abbreviated = compact && all.length > 3;
  const ownerIndex = all.findIndex(author => author.isOwner);

  return (
    <div className="publication-byline">
      {all.map(({ name, isOwner }, i) => {
        if (abbreviated && i !== 0 && !isOwner) return null;
        // Count only the authors between this credit and the next visible one.
        const next = i < ownerIndex ? ownerIndex : all.length;
        const omitted = abbreviated ? next - i - 1 : 0;
        return (
          <span key={name + i}>
            {i > 0 && !abbreviated && ', '}
            {compact && isOwner && (
              <img
                className="publication-byline__portrait"
                src={portrait.src}
                alt=""
                width={20}
                height={20}
              />
            )}
            {isOwner ? <strong>{name}</strong> : name}
            {omitted > 0 && <span className="publication-byline__count">+{omitted} more</span>}
          </span>
        );
      })}
    </div>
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
          content: <AuthorList authors={item.authors} />,
        },
        {
          title: 'Abstract',
          icon: FileText,
          content: item.abstract?.trim() ? item.abstract : 'Abstract coming soon.',
        },
      ]}
    >
      <AuthorList authors={item.authors} compact />
    </CollectionCard>
  );
}

export default PublicationCard;
