import { ResourceIcon } from '@/components/ui/icons/ResourceIcon';
import { Separator } from '@/components/ui/core/separator';
import { Button } from '@/components/ui/navigation/Button';
import './publication-modal.css';
import '@/styles/components/dialog-surface.css';
import { Code2, Database, ExternalLink, FileText, Video, X } from 'lucide-react';

import { AuthorChipCloud } from './AuthorList';
import { Badge } from '@/components/ui/core/badge';
import type { CSSProperties, FC } from 'react';
import type { Publication } from '@/types';
import { PublicationMeta } from './PublicationMeta';
import { memo } from 'react';

interface PublicationDetailsTemplateProps {
  readonly item: Publication;
  readonly accent: string;
}

const PublicationDetailsTemplateComponent: FC<PublicationDetailsTemplateProps> = ({
  item,
  accent,
}) => {
  const trimmedAbstract = item.abstract?.trim();
  const abstractText = trimmedAbstract === '' ? undefined : trimmedAbstract;
  const hasResources = Boolean(item.url) || Boolean(item.artifacts?.length);

  return (
    <template data-details-template>
      <div
        className="dialog-surface publication-modal flex max-h-[86vh] flex-col"
        style={{ '--card-accent': accent } as CSSProperties}
      >
        <header className="publication-modal__header">
          <div className="publication-modal__headline">
            <span className="publication-modal__eyebrow">Publication</span>
            <h3>{item.title}</h3>
          </div>
          <Button
            variant="subtle"
            type="button"
            data-close-details
            aria-label="Close details"
            title="Close"
          >
            <span className="sr-only">Close</span>
            <X size={16} aria-hidden="true" />
          </Button>
        </header>

        <div className="publication-modal__scroll" role="document">
          <div className="publication-modal__meta">
            <AuthorChipCloud authors={item.authors} className="publication-modal__authors" />
            <PublicationMeta item={item} accent={accent} />
            {item.tags?.length ? (
              <div className="publication-modal__tags">
                {item.tags.map(tag => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            ) : null}
          </div>

          <section className="publication-modal__section">
            <h4>Abstract</h4>
            <p>{abstractText ?? 'Abstract coming soon.'}</p>
          </section>
        </div>

        {hasResources ? (
          <footer className="publication-modal__resource-bar" aria-label="Publication resources">
            <Separator />
            <h4>Resources</h4>
            <div className="publication-modal__resources">
              {item.url ? (
                <Button
                  autoIcon={false}
                  size="sm"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ResourceIcon href={item.url} fallback={FileText} />
                  Paper
                </Button>
              ) : null}

              {item.artifacts?.map(artifact => {
                const label = artifact.label;
                const fallback = /^code$/i.test(label)
                  ? Code2
                  : /data|dataset/i.test(label)
                    ? Database
                    : /video|talk|presentation/i.test(label)
                      ? Video
                      : ExternalLink;

                return (
                  <Button
                    autoIcon={false}
                    size="sm"
                    key={artifact.href}
                    href={artifact.href}
                    target="_blank"
                    rel="noreferrer"
                    variant="outline"
                  >
                    <ResourceIcon href={artifact.href} fallback={fallback} />
                    {label}
                  </Button>
                );
              })}
            </div>
          </footer>
        ) : null}
      </div>
    </template>
  );
};

export const PublicationDetailsTemplate = memo(PublicationDetailsTemplateComponent);
PublicationDetailsTemplate.displayName = 'PublicationDetailsTemplate';
export default PublicationDetailsTemplate;
