import { ResourceIcon } from '@/components/ui/icons/ResourceIcon';
import { Button } from '@/components/ui/navigation/Button';
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Video,
} from 'lucide-react';
import { memo } from 'react';
import type { FC } from 'react';

import { MeasuredOverflowRow } from '@/components/ui/cards/CardAtoms';
import type { Publication } from '@/types';

interface PublicationActionsProps {
  readonly item: Publication;
  readonly dedupedArtifacts: NonNullable<Publication['artifacts']>;

  readonly maxVisible?: number;
  readonly detailsTrigger?: boolean;
  readonly viewportSafe?: boolean;
}

function getPublicationActionIcon(label: string) {
  if (/paper|pdf|preprint|article/i.test(label)) {
    return FileText;
  }
  if (/github|repo|code|source|implementation/i.test(label)) {
    return Code2;
  }
  if (/data|dataset|benchmark/i.test(label)) {
    return Database;
  }
  if (/video|talk|presentation|demo/i.test(label)) {
    return Video;
  }
  if (/doc|readme|book/i.test(label)) {
    return BookOpen;
  }
  return Globe;
}

const PublicationActionsComponent: FC<PublicationActionsProps> = ({
  item,
  dedupedArtifacts,

  maxVisible,
  detailsTrigger,
  viewportSafe,
}) => {
  const actions = [
    ...(item.url
      ? [
          {
            key: item.url,
            href: item.url,
            label: 'Paper',
            ariaLabel: 'Open paper',
            isExternal: true,
          },
        ]
      : []),
    ...dedupedArtifacts.map((artifact, idx) => ({
      key: `${artifact.href}-${idx}`,
      href: artifact.href,
      label: artifact.label,
      ariaLabel: artifact.label,
      isExternal: !artifact.href.startsWith('/'),
    })),
  ];
  const renderOverflow = (hiddenActionCount: number) =>
    detailsTrigger ? (
      <Button
        type="button"
        variant="subtle"
        size="sm"
        className="whitespace-nowrap"
        data-details-trigger
        aria-label={`Show ${hiddenActionCount} more publication resources`}
      >
        +{hiddenActionCount} more
      </Button>
    ) : null;

  return (
    <MeasuredOverflowRow
      items={actions}
      maxVisible={maxVisible}
      minVisible={1}
      className="media-card__action-row text-white/80 md:text-xs"
      itemClassName="media-card__action-item"
      overflowClassName="media-card__action-item media-card__action-item--more"
      viewportSafe={viewportSafe}
      getKey={action => action.key}
      renderItem={action => {
        const Icon = getPublicationActionIcon(action.label);

        return (
          <Button
            key={action.key}
            href={action.href}
            variant={action.href === item.url ? 'default' : 'outline'}
            size="sm"
            className="min-w-0"
            target={action.isExternal ? '_blank' : undefined}
            rel={action.isExternal ? 'noopener noreferrer' : undefined}
            autoIcon={false}
            aria-label={action.ariaLabel}
          >
            <ResourceIcon href={action.href} fallback={Icon} />
            <span className="min-w-0 wrap-anywhere">{action.label}</span>
            {action.isExternal ? (
              <ExternalLink size={13} aria-hidden="true" />
            ) : (
              <ArrowUpRight size={13} aria-hidden="true" />
            )}
          </Button>
        );
      }}
      renderOverflow={renderOverflow}
    />
  );
};

// Memoize the component with custom comparison
export const PublicationActions = memo(PublicationActionsComponent, (prevProps, nextProps) => {
  return (
    prevProps.item === nextProps.item &&
    prevProps.dedupedArtifacts === nextProps.dedupedArtifacts &&
    prevProps.maxVisible === nextProps.maxVisible &&
    prevProps.detailsTrigger === nextProps.detailsTrigger &&
    prevProps.viewportSafe === nextProps.viewportSafe
  );
});

PublicationActions.displayName = 'PublicationActions';
export default PublicationActions;
