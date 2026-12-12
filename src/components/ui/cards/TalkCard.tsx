import { ResourceIcon } from '@/components/ui/icons/ResourceIcon';
import { Button } from '@/components/ui/navigation/Button';
import {
  ArrowUpRight,
  Calendar,
  Code2,
  ExternalLink,
  FileText,
  MapPin,
  Users,
  Video,
} from 'lucide-react';
import { memo, type FC, type ReactNode } from 'react';
import { cn, getAccentColorVar } from '@/lib/utils';
import { formatDate } from '@/lib';
import type { Talk, TalkResource } from '@/types';
import { resolveCardVisualSpec, toTalkCardVisualInput } from '@/lib/card-visual';
import CardVisualPanel from './CardVisualPanel';
import {
  CardInfoPanel,
  CardMetaChip,
  CardMetaRow,
  CardTagList,
  MeasuredOverflowRow,
} from './CardAtoms';
import CardDetailsTemplate from './CardDetailsTemplate';
import MediaContentCard from './MediaContentCard';

interface TalkCardProps {
  readonly item: Talk;
  readonly featured?: boolean;
}

function getTalkResourceKind(label: string) {
  if (/^slides?$/i.test(label) || /deck|ppt|pdf/i.test(label)) {
    return 'slides';
  }
  if (/video|talk|youtube|presentation/i.test(label)) {
    return 'video';
  }
  if (/code|repo|github/i.test(label)) {
    return 'code';
  }
  return 'link';
}

function TalkResourceButton({ resource }: { resource: TalkResource }) {
  const external = /^https?:\/\//i.test(resource.href);
  const label = resource.label || 'Resource';
  const Icon = { slides: FileText, video: Video, code: Code2, link: ExternalLink }[
    getTalkResourceKind(label)
  ];
  return (
    <Button
      variant="outline"
      size="sm"
      className="min-w-0"
      href={resource.href}
      download={resource.download ? '' : undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      autoIcon={false}
      aria-label={label}
    >
      <ResourceIcon href={resource.href} fallback={Icon} />
      <span className="min-w-0 wrap-anywhere">{label}</span>
      {external ? (
        Icon !== ExternalLink && <ExternalLink size={13} aria-hidden="true" />
      ) : (
        <ArrowUpRight size={13} aria-hidden="true" />
      )}
    </Button>
  );
}

const TalkCardComponent: FC<TalkCardProps> = ({ item, featured = false }) => {
  const cardViewportRowClassName = featured ? 'max-w-[calc(100vw-5rem)]' : undefined;
  const accent = getAccentColorVar('accent');
  const visualSpec = resolveCardVisualSpec(toTalkCardVisualInput(item));
  const tint = (intensity: number) =>
    `color-mix(in oklab, var(--card-accent) ${intensity}%, transparent)`;
  const resources = item.resources ?? [];
  const hasResources = resources.length > 0;
  const isVirtual =
    item.mode?.toLowerCase().includes('virtual') || item.mode?.toLowerCase().includes('online');
  const modeLabel = item.mode || (isVirtual ? 'Virtual' : 'Live');
  const formattedDate = formatDate(item.date);
  const detailSections: { title: string; content: ReactNode }[] = [
    {
      title: 'Event context',
      content: (
        <div className="grid gap-3 sm:grid-cols-3">
          <CardInfoPanel className="px-3 py-3">
            <p className="media-card__label">Date</p>
            <p className="type-meta mt-2 text-white/78">{formattedDate}</p>
          </CardInfoPanel>
          <CardInfoPanel className="px-3 py-3">
            <p className="media-card__label">Mode</p>
            <p className="type-meta mt-2 text-white/78">{modeLabel}</p>
          </CardInfoPanel>
          <CardInfoPanel className="px-3 py-3">
            <p className="media-card__label">Audience</p>
            {item.audienceUrl && item.audience ? (
              <a
                href={item.audienceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="type-meta mt-2 inline-flex text-[color:var(--card-accent)]/88 transition-colors hover:text-[color:var(--card-accent)]"
              >
                {item.audience}
              </a>
            ) : item.audience ? (
              <p className="type-meta mt-2 text-white/78">{item.audience}</p>
            ) : (
              <p className="type-meta mt-2 text-white/60">
                Audience details were not attached to this event listing.
              </p>
            )}
          </CardInfoPanel>
        </div>
      ),
    },
    {
      title: 'Tags',
      content: <CardTagList tags={item.tags} />,
    },
  ];

  if (hasResources) {
    detailSections.push({
      title: 'Resources',
      content: (
        <div className="grid gap-3 sm:grid-cols-2">
          {resources.map(resource => (
            <TalkResourceButton key={resource.href} resource={resource} />
          ))}
        </div>
      ),
    });
  }

  return (
    <MediaContentCard
      accent={accent}
      featured={featured}
      className="talk-card"
      detailsTitle={item.title}
      media={
        <CardVisualPanel
          spec={visualSpec}
          priority={featured}
          className="mb-0 [aspect-ratio:auto] h-full rounded-none border-0 shadow-none"
        />
      }
      footer={
        hasResources ? (
          <MeasuredOverflowRow
            items={resources}
            maxVisible={2}
            minVisible={1}
            viewportSafe={featured}
            className="media-card__action-row text-sm"
            itemClassName="media-card__action-item"
            overflowClassName="media-card__action-item media-card__action-item--more"
            getKey={resource => resource.href}
            renderItem={resource => <TalkResourceButton resource={resource} />}
            renderOverflow={hiddenResourceCount => (
              <Button
                type="button"
                variant="subtle"
                size="sm"
                className="whitespace-nowrap"
                data-details-trigger
                aria-label={`Show all resources for ${item.title}`}
              >
                +{hiddenResourceCount} more
              </Button>
            )}
          />
        ) : null
      }
    >
      <div className="flex h-full flex-col">
        <CardMetaRow viewportSafe={featured} className={cardViewportRowClassName}>
          <CardMetaChip>Talk</CardMetaChip>
          <CardMetaChip icon={Calendar}>{formattedDate}</CardMetaChip>
          <CardMetaChip icon={isVirtual ? Video : MapPin} title={modeLabel}>
            {modeLabel}
          </CardMetaChip>
        </CardMetaRow>

        <div className="mt-4 flex flex-1 flex-col gap-4">
          <div className={cn('min-w-0 space-y-3', cardViewportRowClassName)}>
            <h3 className="type-featured-card-title max-w-full font-semibold text-balance text-white">
              {item.title}
            </h3>
          </div>

          <CardInfoPanel className={cardViewportRowClassName}>
            <div className="flex items-start gap-3">
              <span
                className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full"
                style={{ background: tint(12), color: 'var(--card-accent)' }}
              >
                <Users size={13} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="media-card__label">Audience</p>
                {item.audienceUrl && item.audience ? (
                  <a
                    href={item.audienceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-meta mt-2 inline-flex text-[color:var(--card-accent)]/88 transition-colors hover:text-[color:var(--card-accent)]"
                    data-card-description
                  >
                    {item.audience}
                  </a>
                ) : item.audience ? (
                  <p className="type-body mt-2 text-white/78" data-card-description>
                    {item.audience}
                  </p>
                ) : (
                  <p className="type-body mt-2 text-white/60" data-card-description>
                    Audience details were not attached to this event listing.
                  </p>
                )}
              </div>
            </div>
          </CardInfoPanel>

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

      <CardDetailsTemplate
        accent={accent}
        eyebrow="Talk details"
        title={item.title}
        sections={detailSections}
      />
    </MediaContentCard>
  );
};

export const TalkCard = memo(TalkCardComponent, (prevProps, nextProps) => {
  return prevProps.item === nextProps.item && prevProps.featured === nextProps.featured;
});

TalkCard.displayName = 'TalkCard';
export default TalkCard;
