import { Badge } from '@/components/ui/core/badge';
import { Calendar } from 'lucide-react';
import type { FC } from 'react';
import { memo } from 'react';

interface BlogCardMetaProps {
  readonly pubDate: Date;
  readonly lang: 'en' | 'th';
  readonly readingTimeMin?: number | undefined;
  readonly languageBadgeLabel?: string | undefined;
}

const BlogCardMetaComponent: FC<BlogCardMetaProps> = ({
  pubDate,
  lang,
  readingTimeMin,
  languageBadgeLabel,
}) => {
  return (
    <div className="type-meta ease-settle flex flex-wrap items-center gap-2 text-white/75 transition-colors duration-(--motion-duration-fast) group-hover:text-white/90">
      <div className="inline-flex items-center gap-2 tracking-wide uppercase md:gap-2">
        <Calendar
          size={14}
          className="text-[color:var(--card-accent,var(--accent))]"
          aria-hidden="true"
        />
        <time dateTime={pubDate.toISOString()}>
          {pubDate.toLocaleDateString('en-us', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </time>
      </div>
      {typeof readingTimeMin === 'number' ? (
        <>
          <span aria-hidden="true">·</span>
          <span>{readingTimeMin} min read</span>
        </>
      ) : null}
      {(languageBadgeLabel ?? (lang === 'th' ? 'TH' : undefined)) && (
        <Badge>{languageBadgeLabel ?? 'TH'}</Badge>
      )}
    </div>
  );
};

// Memoize the component
export const BlogCardMeta = memo(BlogCardMetaComponent, (prevProps, nextProps) => {
  return (
    prevProps.pubDate === nextProps.pubDate &&
    prevProps.lang === nextProps.lang &&
    prevProps.readingTimeMin === nextProps.readingTimeMin &&
    prevProps.languageBadgeLabel === nextProps.languageBadgeLabel
  );
});

BlogCardMeta.displayName = 'BlogCardMeta';
export default BlogCardMeta;
