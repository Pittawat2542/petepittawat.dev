import { memo } from 'react';
import { renderAuthorsBold } from './utils';

interface AuthorListProps {
  readonly authors: string;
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

AuthorList.displayName = 'AuthorList';
export default AuthorList;
