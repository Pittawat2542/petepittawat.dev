import { Badge } from '@/components/ui/core/badge';
import { detailsOverflow } from '@/components/ui/cards/detailsOverflow';
import type { FC } from 'react';
import { memo } from 'react';
import { ItemList } from '@/components/ui/core/ItemList';
import { cn } from '@/lib/utils';
import { renderAuthorsBold } from './utils';

interface AuthorListProps {
  readonly authors: string;
}

interface AuthorChipListProps extends AuthorListProps {
  readonly maxVisible?: number;
  readonly featured?: boolean;
  readonly minVisible?: number;
  readonly detailsTrigger?: boolean;
  readonly overflowLabel?: string;
  readonly className?: string | undefined;
  readonly viewportSafe?: boolean;
}

interface AuthorChipCloudProps extends AuthorListProps {
  readonly className?: string | undefined;
}

export const AuthorList = memo(function AuthorList({
  authors,
  compact = false,
}: AuthorListProps & { compact?: boolean }) {
  const all = renderAuthorsBold(authors);
  // Preserve credit order. An ellipsis marks skipped authors before the owner,
  // while "et al." refers only to authors after the final displayed name.
  const abbreviated = compact && all.length > 3;
  const visible = abbreviated ? all.filter((author, i) => i === 0 || author.isOwner) : all;
  return (
    <>
      {visible.map((author, i) => (
        <span key={author.name + i}>
          {i > 0 && (abbreviated && author !== all[1] ? ' … ' : ', ')}
          {author.isOwner ? <strong>{author.name}</strong> : author.name}
          {i === visible.length - 1 && !author.isLast && ' et al.'}
        </span>
      ))}
    </>
  );
});

function renderAuthorChip(author: ReturnType<typeof renderAuthorsBold>[number], index: number) {
  return (
    <Badge
      key={`${author.name}-${index}`}
      data-publication-author-chip
      data-owner={author.isOwner || undefined}
      title={author.name}
    >
      <span className="min-w-0 wrap-anywhere">{author.name}</span>
    </Badge>
  );
}

const AuthorChipListComponent: FC<AuthorChipListProps> = ({
  authors,
  maxVisible,
  featured = false,
  minVisible = 1,
  detailsTrigger,
  overflowLabel = 'Show all authors',
  className,
  viewportSafe,
}) => {
  const authorData = renderAuthorsBold(authors);
  return (
    <ItemList
      maxVisible={detailsTrigger ? maxVisible : undefined}
      minVisible={minVisible}
      featured={featured}
      {...(detailsTrigger && maxVisible ? { featuredMaxVisible: maxVisible + 1 } : {})}
      {...detailsOverflow(overflowLabel)}
      viewportSafe={viewportSafe}
      className={className}
    >
      {authorData.map((author, index) => renderAuthorChip(author, index))}
    </ItemList>
  );
};

const AuthorChipCloudComponent: FC<AuthorChipCloudProps> = ({ authors, className }) => {
  const authorData = renderAuthorsBold(authors);

  if (!authorData.length) return null;

  return (
    <div className={cn('flex min-w-0 flex-wrap gap-2', className)} aria-label="Authors">
      {authorData.map((author, index) => (
        <span key={`${author.name}-${index}`} className="inline-flex max-w-full min-w-0">
          {renderAuthorChip(author, index)}
        </span>
      ))}
    </div>
  );
};

export const AuthorChipList = memo(AuthorChipListComponent);

export const AuthorChipCloud = memo(AuthorChipCloudComponent, (prevProps, nextProps) => {
  return prevProps.authors === nextProps.authors && prevProps.className === nextProps.className;
});

AuthorList.displayName = 'AuthorList';
AuthorChipList.displayName = 'AuthorChipList';
AuthorChipCloud.displayName = 'AuthorChipCloud';
export default AuthorList;
