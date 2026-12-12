import { ResourceIcon } from '@/components/ui/icons/ResourceIcon';
import { Button } from '@/components/ui/navigation/Button';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Code,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  Globe,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import { memo, type FC, type ReactNode } from 'react';
import { getAccentColorVar } from '@/lib/utils';
import { resolveCardVisualSpec, toProjectCardVisualInput } from '@/lib/card-visual';
import type { Project, ProjectLink } from '@/types';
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

function toTitleCase(input?: string) {
  if (!input) return '';
  return input.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1));
}

function typeAccentVar(_type?: string) {
  return 'var(--accent)';
}

function getLinkIcon(label: string) {
  const normalized = label.toLowerCase();
  if (
    normalized.includes('paper') ||
    normalized.includes('pdf') ||
    normalized.includes('report') ||
    normalized.includes('thesis')
  ) {
    return FileText;
  }
  if (
    normalized.includes('model') ||
    normalized.includes('weights') ||
    normalized.includes('hugging')
  ) {
    return Cpu;
  }
  if (
    normalized.includes('book') ||
    normalized.includes('doc') ||
    normalized.includes('tutorial') ||
    normalized.includes('read')
  ) {
    return BookOpen;
  }
  if (normalized.includes('github') || normalized.includes('repo')) {
    return Code2;
  }
  if (
    normalized.includes('code') ||
    normalized.includes('source') ||
    normalized.includes('implementation')
  ) {
    return Code;
  }
  return Globe;
}

interface ProjectCardProps {
  readonly item: Project;
  readonly featured?: boolean;
}

function ProjectLinkButton({ link }: { link: ProjectLink }) {
  const Icon = getLinkIcon(link.label);
  const external = !link.href.startsWith('/');
  return (
    <Button
      variant="outline"
      size="sm"
      className="min-w-0"
      href={link.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      autoIcon={false}
      aria-label={link.label}
    >
      <ResourceIcon href={link.href} fallback={Icon} />
      <span className="min-w-0 wrap-anywhere">{link.label}</span>
      {external ? (
        <ExternalLink size={13} aria-hidden="true" />
      ) : (
        <ArrowUpRight size={13} aria-hidden="true" />
      )}
    </Button>
  );
}

const ProjectCardComponent: FC<ProjectCardProps> = ({ item, featured = false }) => {
  const accentColor = getAccentColorVar(typeAccentVar(item.type));
  const visualSpec = resolveCardVisualSpec(toProjectCardVisualInput(item));
  const tint = (intensity: number) =>
    `color-mix(in oklab, var(--card-accent) ${intensity}%, transparent)`;
  const links = item.links ?? [];
  const renderLinkOverflow = (hiddenCount: number) => (
    <Button
      type="button"
      variant="subtle"
      size="sm"
      className="whitespace-nowrap"
      data-details-trigger
      aria-label={`Show all metadata for ${item.title}`}
    >
      +{hiddenCount} more
    </Button>
  );
  const detailSections: { title: string; content: ReactNode }[] = [
    {
      title: 'Tags',
      content: <CardTagList tags={item.tags} tone="muted" />,
    },
  ];

  if (links.length) {
    detailSections.push({
      title: 'Links',
      content: (
        <div className="grid gap-3 sm:grid-cols-2">
          {links.map((link, i) => (
            <ProjectLinkButton key={`${link.href}-${i}`} link={link} />
          ))}
        </div>
      ),
    });
  }

  return (
    <MediaContentCard
      accent={accentColor}
      featured={featured}
      className="project-card"
      detailsTitle={item.title}
      media={
        <CardVisualPanel
          spec={visualSpec}
          priority={featured}
          className="mb-0 [aspect-ratio:auto] h-full rounded-none border-0 shadow-none"
        />
      }
      footer={
        links.length ? (
          <MeasuredOverflowRow
            items={links}
            maxVisible={2}
            minVisible={1}
            className="media-card__action-row"
            itemClassName="media-card__action-item"
            overflowClassName="media-card__action-item media-card__action-item--more"
            getKey={(link, idx) => `${link.href}-${idx}`}
            renderItem={link => <ProjectLinkButton link={link} />}
            renderOverflow={renderLinkOverflow}
          />
        ) : null
      }
    >
      <div className="flex h-full flex-col">
        <CardMetaRow>
          <CardMetaChip>Project</CardMetaChip>
          {item.type ? (
            <CardMetaChip icon={Tag} title={item.type}>
              {toTitleCase(item.type)}
            </CardMetaChip>
          ) : null}
          {item.year ? <CardMetaChip icon={CalendarDays}>{item.year}</CardMetaChip> : null}
        </CardMetaRow>

        <div className="mt-4 flex flex-1 flex-col gap-4">
          <div className="space-y-3">
            <h3 className="type-featured-card-title max-w-full font-semibold text-balance text-white">
              {item.title}
            </h3>
            {item.summary ? (
              <p
                className="type-body max-w-full text-[color:var(--white)]/78"
                data-card-description
              >
                {item.summary}
              </p>
            ) : null}
          </div>

          {item.role || item.collaborators ? (
            <CardInfoPanel className="grid gap-2 px-3 py-3">
              {item.role ? (
                <div className="flex items-start gap-3">
                  <span
                    className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full"
                    style={{ background: tint(12), color: 'var(--card-accent)' }}
                  >
                    <Star size={13} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="media-card__label">Role</p>
                    <p className="type-meta text-white/78">{item.role}</p>
                  </div>
                </div>
              ) : null}
              {item.collaborators ? (
                <div className="flex items-start gap-3">
                  <span
                    className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full"
                    style={{ background: tint(12), color: 'var(--card-accent)' }}
                  >
                    <Users size={13} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="media-card__label">Collaborators</p>
                    <p className="type-meta text-white/78">{item.collaborators}</p>
                  </div>
                </div>
              ) : null}
            </CardInfoPanel>
          ) : null}

          <div className="flex flex-col gap-3">
            <CardTagList
              tags={item.tags}
              tone="muted"
              maxVisible={3}
              featuredMaxVisible={4}
              featured={featured}
              detailsTrigger
              overflowLabel={`Show all tags for ${item.title}`}
            />
          </div>
        </div>
      </div>

      <CardDetailsTemplate
        accent={accentColor}
        eyebrow="Project details"
        title={item.title}
        description={item.summary}
        sections={detailSections}
      />
    </MediaContentCard>
  );
};

// Memoize the component with custom comparison
export const ProjectCard = memo(ProjectCardComponent, (prevProps, nextProps) => {
  return prevProps.item === nextProps.item && prevProps.featured === nextProps.featured;
});

ProjectCard.displayName = 'ProjectCard';
export default ProjectCard;
