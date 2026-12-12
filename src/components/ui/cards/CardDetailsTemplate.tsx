import '@/styles/components/card-details.css';
import { Button } from '@/components/ui/navigation/Button';
import '@/styles/components/dialog-surface.css';
import type { CardVisualSpec } from '@/lib/card-visual';
import { Tag } from '../core/Tag';
import CardCover from './CardCover';
import { Link2, Tags, X, type LucideIcon } from 'lucide-react';
import { memo, type CSSProperties, type FC, type ReactNode } from 'react';

export interface CardDetailsTemplateSection {
  readonly title: string;
  readonly icon: LucideIcon;
  readonly content: ReactNode;
}

interface CardDetailsTemplateProps {
  readonly accent: string;
  readonly cover: CardVisualSpec;
  readonly tags: readonly string[];
  readonly title: string;
  readonly metadata?: ReactNode;
  readonly description?: string | undefined;
  readonly resources?: ReactNode;
  readonly sections: readonly CardDetailsTemplateSection[];
}

const CardDetailsTemplateComponent: FC<CardDetailsTemplateProps> = ({
  accent,
  cover,
  tags,
  title,
  metadata,
  description,
  sections,
  resources,
}) => (
  <template data-details-template>
    <div
      className="dialog-surface card-details-modal"
      style={{ '--card-accent': accent } as CSSProperties}
    >
      <header>
        <div className="card-details-modal__cover">
          <CardCover spec={cover} />
        </div>
        <h3>{title}</h3>
        <Button
          variant="subtle"
          type="button"
          data-close-details
          aria-label="Close details"
          title="Close"
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </header>

      {(tags.length > 0 || Boolean(metadata) || Boolean(description) || sections.length > 0) && (
        <div className="card-details-modal__body">
          {tags.length > 0 && (
            <div className="card-details-modal__tags" role="group" aria-label="Tags">
              <Tags size={16} aria-hidden="true" />
              {tags.map(tag => (
                <Tag key={tag} tag={tag} />
              ))}
            </div>
          )}
          {metadata && <div className="collection-card__meta">{metadata}</div>}
          {description && <p>{description}</p>}
          {sections.map(section => (
            <section key={section.title}>
              <h4>
                <section.icon size={16} aria-hidden="true" />
                {section.title}
              </h4>
              {section.content}
            </section>
          ))}
        </div>
      )}
      {resources && (
        <footer aria-label="Resources">
          <h4>
            <Link2 size={16} aria-hidden="true" />
            Resources
          </h4>
          <div>{resources}</div>
        </footer>
      )}
    </div>
  </template>
);

export const CardDetailsTemplate = memo(CardDetailsTemplateComponent);
CardDetailsTemplate.displayName = 'CardDetailsTemplate';
export default CardDetailsTemplate;
