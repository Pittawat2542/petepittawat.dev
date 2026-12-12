import { BookOpen } from 'lucide-react';
import type { FC } from 'react';
import { memo } from 'react';

interface BlogCardTagProps {
  readonly isPartOfSeries: boolean;
  readonly seriesTitle?: string;
  readonly partNumber: number;
  readonly totalParts: number;
  readonly fallbackTag: string;
  readonly tone?: 'default' | 'editorial' | undefined;
}

const BlogCardTagComponent: FC<BlogCardTagProps> = ({
  isPartOfSeries,
  seriesTitle,
  partNumber,
  totalParts,
  fallbackTag,
  tone = 'default',
}) => {
  if (isPartOfSeries && seriesTitle) {
    return (
      <span
        className={
          tone === 'editorial'
            ? 'type-meta ease-settle inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/10 bg-white/[0.06] px-3 py-1 text-white/82 shadow-none transition-colors duration-(--motion-duration-fast) group-hover:border-white/16 group-hover:bg-white/[0.09] md:gap-2 md:px-3 md:text-xs'
            : 'type-meta ease-settle inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/14 bg-white/10 px-3 py-1 text-[color:var(--card-accent,var(--accent))] shadow-[0_6px_18px_rgba(9,14,24,0.25)] transition-colors duration-(--motion-duration-fast) group-hover:border-white/25 group-hover:bg-white/16 group-hover:text-[color:var(--card-accent,var(--accent))]/90 md:gap-2 md:px-3 md:text-xs'
        }
        style={{
          ...(tone === 'editorial'
            ? {
                borderColor:
                  'color-mix(in oklab, var(--card-accent,var(--accent)) 14%, rgba(255,255,255,0.18))',
                background:
                  'color-mix(in oklab, var(--card-accent,var(--accent)) 12%, rgba(15,23,42,0.75))',
              }
            : {
                borderColor:
                  'color-mix(in oklab, var(--card-accent,var(--accent)) 35%, rgba(255,255,255,0.18))',
                background:
                  'color-mix(in oklab, var(--card-accent,var(--accent)) 18%, rgba(15,23,42,0.35))',
              }),
        }}
      >
        <BookOpen
          size={12}
          className={
            tone === 'editorial'
              ? 'text-[color:var(--card-accent,var(--accent))]/72'
              : 'text-[color:var(--card-accent,var(--accent))]/90'
          }
        />
        {seriesTitle}
        {totalParts > 0 && (
          <span
            className={
              tone === 'editorial'
                ? 'ease-settle text-white/80 transition-colors duration-(--motion-duration-fast) group-hover:text-white'
                : 'ease-settle text-white/70 transition-colors duration-(--motion-duration-fast) group-hover:text-white/85'
            }
          >
            ({partNumber}/{totalParts})
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className={
        tone === 'editorial'
          ? 'type-meta ease-settle inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/10 bg-slate-950/50 px-3 py-1 text-white/82 transition-colors duration-(--motion-duration-fast) group-hover:border-white/16 group-hover:bg-slate-950/65 group-hover:text-white md:gap-2 md:px-3 md:text-xs'
          : 'type-meta ease-settle inline-flex items-center gap-2 rounded-[var(--radius-control)] border border-white/12 px-3 py-1 text-white/65 transition-colors duration-(--motion-duration-fast) group-hover:border-white/20 group-hover:bg-white/8 group-hover:text-white/85 md:gap-2 md:px-3 md:text-xs'
      }
    >
      {fallbackTag}
    </span>
  );
};

// Memoize the component with custom comparison
export const BlogCardTag = memo(BlogCardTagComponent, (prevProps, nextProps) => {
  return (
    prevProps.isPartOfSeries === nextProps.isPartOfSeries &&
    prevProps.seriesTitle === nextProps.seriesTitle &&
    prevProps.partNumber === nextProps.partNumber &&
    prevProps.totalParts === nextProps.totalParts &&
    prevProps.fallbackTag === nextProps.fallbackTag &&
    prevProps.tone === nextProps.tone
  );
});

BlogCardTag.displayName = 'BlogCardTag';
export default BlogCardTag;
