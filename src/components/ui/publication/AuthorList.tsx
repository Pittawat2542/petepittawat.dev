import { Badge } from '@/components/ui/core/badge';
import { Button } from '@/components/ui/navigation/Button';
import type { FC } from 'react';
import { memo } from 'react';
import { MeasuredOverflowRow } from '@/components/ui/cards/CardAtoms';
import { cn } from '@/lib/utils';
import { renderAuthorsBold } from './utils';

interface AuthorListProps {
  readonly authors: string;
}

interface AuthorChipListProps extends AuthorListProps {
  readonly maxVisible?: number;
  readonly minVisible?: number;
  readonly detailsTrigger?: boolean;
  readonly overflowLabel?: string;
  readonly className?: string | undefined;
  readonly viewportSafe?: boolean;
}

interface AuthorChipCloudProps extends AuthorListProps {
  readonly className?: string | undefined;
}

const AuthorListComponent: FC<AuthorListProps> = ({ authors }) => {
  const authorData = renderAuthorsBold(authors);

  return (
    <>
      {authorData.map((author, idx) => (
        <span key={`${author.name}-${idx}`}>
          {author.isOwner ? <strong>{author.name}</strong> : author.name}
          {!author.isLast ? ', ' : ''}
        </span>
      ))}
    </>
  );
};

// Memoize the component
export const AuthorList = memo(AuthorListComponent, (prevProps, nextProps) => {
  return prevProps.authors === nextProps.authors;
});

function renderAuthorChip(author: ReturnType<typeof renderAuthorsBold>[number]) {
  return (
    <Badge
      data-publication-author-chip
      className={cn('type-meta', author.isOwner && 'text-[color:var(--card-accent)]')}
      title={author.name}
    >
      <span className="min-w-0 wrap-anywhere">{author.name}</span>
    </Badge>
  );
}

const AuthorChipListComponent: FC<AuthorChipListProps> = ({
  authors,
  maxVisible,
  minVisible = 1,
  detailsTrigger,
  overflowLabel = 'Show all authors',
  className,
  viewportSafe,
}) => {
  const authorData = renderAuthorsBold(authors);
  const renderAuthor = (author: ReturnType<typeof renderAuthorsBold>[number]) =>
    renderAuthorChip(author);
  const renderOverflow = (hiddenCount: number) =>
    detailsTrigger ? (
      <Button
        type="button"
        variant="subtle"
        size="sm"
        className="whitespace-nowrap"
        data-details-trigger
        aria-label={`${overflowLabel}: ${hiddenCount} more`}
      >
        +{hiddenCount} more
      </Button>
    ) : null;

  if (!authorData.length) return null;

  return (
    <MeasuredOverflowRow
      items={authorData}
      maxVisible={maxVisible}
      minVisible={minVisible}
      overflowPlacement="pinned"
      getKey={(author, index) => `${author.name}-${index}`}
      renderItem={renderAuthor}
      renderOverflow={renderOverflow}
      viewportSafe={viewportSafe}
      className={cn('-my-1 flex-nowrap py-1', className)}
    />
  );
};

const AuthorChipCloudComponent: FC<AuthorChipCloudProps> = ({ authors, className }) => {
  const authorData = renderAuthorsBold(authors);

  if (!authorData.length) return null;

  return (
    <div className={cn('flex min-w-0 flex-wrap gap-2', className)} aria-label="Authors">
      {authorData.map((author, index) => (
        <span key={`${author.name}-${index}`} className="inline-flex max-w-full min-w-0">
          {renderAuthorChip(author)}
        </span>
      ))}
    </div>
  );
};

export const AuthorChipList = memo(AuthorChipListComponent, (prevProps, nextProps) => {
  return (
    prevProps.authors === nextProps.authors &&
    prevProps.maxVisible === nextProps.maxVisible &&
    prevProps.minVisible === nextProps.minVisible &&
    prevProps.detailsTrigger === nextProps.detailsTrigger &&
    prevProps.overflowLabel === nextProps.overflowLabel &&
    prevProps.className === nextProps.className &&
    prevProps.viewportSafe === nextProps.viewportSafe
  );
});

export const AuthorChipCloud = memo(AuthorChipCloudComponent, (prevProps, nextProps) => {
  return prevProps.authors === nextProps.authors && prevProps.className === nextProps.className;
});

AuthorList.displayName = 'AuthorList';
AuthorChipList.displayName = 'AuthorChipList';
AuthorChipCloud.displayName = 'AuthorChipCloud';
export default AuthorList;
