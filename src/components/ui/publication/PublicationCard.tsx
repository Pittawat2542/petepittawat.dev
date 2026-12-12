import { memo, type FC } from 'react';
import { CalendarDays, FileText } from 'lucide-react';
import { CardInfoPanel, CardMetaChip, CardMetaRow, CardTagList } from '@/components/ui/cards';
import CardVisualPanel from '@/components/ui/cards/CardVisualPanel';
import MediaContentCard from '@/components/ui/cards/MediaContentCard';
import type { Publication } from '@/types';
import { AuthorChipList } from './AuthorList';
import { PublicationActions } from './PublicationActions';
import { PublicationDetailsTemplate } from './PublicationDetailsTemplate';
import { deduplicateArtifacts, toTitleCase, typeAccentVar } from './utils';
import { getAccentColorVar } from '@/lib/utils';
import { resolveCardVisualSpec, toPublicationCardVisualInput } from '@/lib/card-visual';

interface PublicationCardProps {
  readonly item: Publication;
  readonly featured?: boolean;
}

const PublicationCardComponent: FC<PublicationCardProps> = ({ item, featured = false }) => {
  const cardViewportRowClassName = featured ? 'max-w-[calc(100vw-5rem)]' : undefined;

  const accent = getAccentColorVar(typeAccentVar(item.type));
  const visualSpec = resolveCardVisualSpec(toPublicationCardVisualInput(item));
  const dedupedArtifacts = deduplicateArtifacts(item);
  const hasActions = Boolean(item.url) || dedupedArtifacts.length > 0;

  return (
    <MediaContentCard
      accent={accent}
      featured={featured}
      overlayIntensity="subtle"
      className="publication-card"
      detailsTitle={item.title}
      media={
        <CardVisualPanel
          spec={visualSpec}
          priority={featured}
          className="mb-0 [aspect-ratio:auto] h-full rounded-none border-0 shadow-none"
        />
      }
      footer={
        hasActions ? (
          <PublicationActions
            item={item}
            dedupedArtifacts={dedupedArtifacts}
            accent={accent}
            maxVisible={2}
            viewportSafe={featured}
            detailsTrigger
          />
        ) : null
      }
    >
      <div className="flex h-full flex-col">
        <CardMetaRow viewportSafe={featured} className={cardViewportRowClassName}>
          <CardMetaChip icon={FileText}>Publication</CardMetaChip>
          {item.type ? (
            <CardMetaChip title={item.type}>{toTitleCase(item.type)}</CardMetaChip>
          ) : null}
          <CardMetaChip icon={CalendarDays}>{item.year}</CardMetaChip>
        </CardMetaRow>

        <div className="mt-4 flex flex-1 flex-col gap-4">
          <div className={`min-w-0 space-y-3 ${cardViewportRowClassName ?? ''}`.trim()}>
            <h3 className="type-featured-card-title md:type-featured-card-title max-w-full leading-[1.03] font-semibold tracking-[-0.045em] text-balance text-white">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-inherit transition-colors hover:text-[color:var(--card-accent)]"
                >
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>
            <AuthorChipList
              authors={item.authors}
              maxVisible={3}
              viewportSafe={featured}
              className={cardViewportRowClassName}
              detailsTrigger
              overflowLabel={`Show all authors for ${item.title}`}
            />
          </div>

          {item.venue ? (
            <CardInfoPanel className={cardViewportRowClassName}>
              <p className="media-card__label">Venue</p>
              <p className="mt-2 text-sm leading-relaxed text-white/78" title={item.venue}>
                Published in <span className="font-medium text-white/88">{item.venue}</span>.
              </p>
            </CardInfoPanel>
          ) : null}

          <div className="flex flex-col gap-3">
            <CardTagList
              tags={item.tags}
              maxVisible={3}
              featuredMaxVisible={4}
              featured={featured}
              viewportSafe={featured}
              className={cardViewportRowClassName}
              detailsTrigger
              overflowLabel={`Show all tags for ${item.title}`}
            />
          </div>
        </div>
      </div>

      {/* Modal with full details */}
      <PublicationDetailsTemplate item={item} accent={accent} />
    </MediaContentCard>
  );
};

export const PublicationCard = memo(PublicationCardComponent);
PublicationCard.displayName = 'PublicationCard';
export default PublicationCard;
