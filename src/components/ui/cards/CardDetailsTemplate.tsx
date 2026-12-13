import '@/styles/components/card-details.css';
import { DialogBody, DialogFooter } from '../core/dialog';
import { Tag } from '../core/Tag';
import { Link2, Tags, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface CardDetailsTemplateSection {
  readonly title: string;
  readonly icon: LucideIcon;
  readonly content: ReactNode;
}

interface CardDetailsTemplateProps {
  readonly accent: string;
  readonly tags: readonly string[];
  readonly title: string;
  readonly metadata?: ReactNode;
  readonly description?: string | undefined;
  readonly resources?: ReactNode;
  readonly sections: readonly CardDetailsTemplateSection[];
}

export function CardDetailsTemplate({ accent, title, ...details }: CardDetailsTemplateProps) {
  return (
    <template data-details-template data-title={title} data-accent={accent}>
      <CardDetails {...details} />
    </template>
  );
}

export default CardDetailsTemplate;

export function CardDetails({
  tags,
  metadata,
  description,
  sections,
  resources,
}: Omit<CardDetailsTemplateProps, 'accent' | 'title'>) {
  return (
    <>
      {(tags.length > 0 || Boolean(metadata) || Boolean(description) || sections.length > 0) && (
        <DialogBody className="card-details-modal__body">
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
        </DialogBody>
      )}
      {resources && (
        <DialogFooter aria-label="Resources">
          <h4>
            <Link2 size={16} aria-hidden="true" />
            Resources
          </h4>
          <div>{resources}</div>
        </DialogFooter>
      )}
    </>
  );
}
