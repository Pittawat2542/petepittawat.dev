import type { ReactNode } from 'react';
import { ArrowRight, BookOpen, Code2, Cpu, Database, FileText, Globe, Video } from 'lucide-react';
import { resolveCardVisualSpec, type CardVisualInput } from '@/lib/card-visual';
import { Badge } from '../core/badge';
import { ItemList } from '../core/ItemList';
import { ResourceIcon } from '../icons/ResourceIcon';
import { Button } from '../navigation/Button';
import Card from './Card';
import CardCover from './CardCover';
import CardDetailsTemplate, { type CardDetailsTemplateSection } from './CardDetailsTemplate';
import '@/styles/components/collection-card.css';

interface Resource {
  href: string;
  label: string;
  download?: boolean | undefined;
  ariaLabel?: string;
}

interface CollectionCardProps {
  kind: 'Project' | 'Talk' | 'Publication';
  visual: CardVisualInput;
  featured: boolean;
  metadata: ReactNode;
  detailsMetadata?: ReactNode;
  titleLink?: string | null;
  summary?: string;
  children?: ReactNode;
  sections: CardDetailsTemplateSection[];
  resources: readonly Resource[];
}

function resourceIcon(label: string) {
  if (/paper|pdf|preprint|article|report|thesis|slide|deck|ppt/i.test(label)) return FileText;
  if (/model|weights|hugging/i.test(label)) return Cpu;
  if (/github|repo|code|source|implementation/i.test(label)) return Code2;
  if (/data|benchmark/i.test(label)) return Database;
  if (/video|talk|youtube|presentation|demo|watch/i.test(label)) return Video;
  if (/doc|read|book|tutorial/i.test(label)) return BookOpen;
  return Globe;
}

export default function CollectionCard({
  kind,
  visual,
  featured,
  metadata,
  detailsMetadata,
  titleLink,
  summary,
  children,
  sections,
  resources,
}: CollectionCardProps) {
  const { title, tags = [] } = visual;
  const accent = 'var(--accent)';
  const cover = resolveCardVisualSpec(visual);
  const actions = (inDialog: boolean) =>
    (inDialog ? resources : resources.slice(0, 2)).map(
      ({ href, label, download, ariaLabel }, index) => {
        const external = /^(https?:)?\/\//i.test(href);
        return (
          <Button
            key={href + index}
            variant={inDialog ? 'soft' : 'subtle'}
            autoIcon={!inDialog || Boolean(download)}
            size="sm"
            href={href}
            download={download ? '' : undefined}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            aria-label={ariaLabel}
          >
            {inDialog && !download && <ResourceIcon href={href} fallback={resourceIcon(label)} />}
            <span>{label || 'Resource'}</span>
          </Button>
        );
      }
    );

  return (
    <Card
      accent={accent}
      featured={featured}
      data-hover-group={featured || undefined}
      className={`collection-card ${kind.toLowerCase()}-card`}
      media={
        <div className="card-art">
          <CardCover spec={cover} priority={featured} />
        </div>
      }
      mediaBadges={<Badge>{kind}</Badge>}
      footer={
        <>
          {resources.length > 0 && (
            <ItemList className="collection-card__resources">{actions(false)}</ItemList>
          )}
          <Button
            type="button"
            variant="subtle"
            size="sm"
            className="media-card__details"
            data-group-hover
            data-details-trigger
            aria-label={`View details for ${title}`}
          >
            <span>View details</span> <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </>
      }
    >
      <h3>
        {titleLink ? (
          <a href={titleLink} target="_blank" rel="noopener noreferrer">
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      <div className="collection-card__meta">{metadata}</div>
      {summary && (
        <div className="collection-card__summary">
          <p data-card-description>{summary}</p>
        </div>
      )}
      {children}
      <CardDetailsTemplate
        accent={accent}
        cover={cover}
        tags={tags}
        title={title}
        metadata={detailsMetadata}
        description={summary}
        sections={sections}
        resources={resources.length ? actions(true) : null}
      />
    </Card>
  );
}
