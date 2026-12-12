import { Badge } from '@/components/ui/core/badge';
import { BookOpen } from 'lucide-react';
import type { FC } from 'react';
import { memo } from 'react';

interface BlogCardTagProps {
  readonly isPartOfSeries: boolean;
  readonly seriesTitle?: string;
  readonly partNumber: number;
  readonly totalParts: number;
  readonly fallbackTag: string;
}

export const BlogCardTag: FC<BlogCardTagProps> = memo(
  ({ isPartOfSeries, seriesTitle, partNumber, totalParts, fallbackTag }) => {
    if (!isPartOfSeries || !seriesTitle) return <Badge>{fallbackTag}</Badge>;
    return (
      <Badge>
        <BookOpen size={12} className="shrink-0" aria-hidden="true" />
        {seriesTitle}
        {totalParts > 0 && (
          <span>
            ({partNumber}/{totalParts})
          </span>
        )}
      </Badge>
    );
  }
);
BlogCardTag.displayName = 'BlogCardTag';
export default BlogCardTag;
