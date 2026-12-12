import { FileText, Users } from 'lucide-react';
import { toPublicationCardVisualInput } from '@/lib/card-visual';
import type { Publication } from '@/types';
import CollectionCard from '../cards/CollectionCard';
import { AuthorList } from './AuthorList';
import { PublicationMeta } from './PublicationMeta';
import { deduplicateArtifacts } from './utils';

export function PublicationCard({
  item,
  featured = false,
}: {
  item: Publication;
  featured?: boolean;
}) {
  const resources = deduplicateArtifacts(item);
  return (
    <CollectionCard
      kind="Publication"
      visual={toPublicationCardVisualInput(item)}
      featured={featured}
      titleLink={item.url}
      metadata={<PublicationMeta item={item} />}
      detailsMetadata={<PublicationMeta item={item} showType />}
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
