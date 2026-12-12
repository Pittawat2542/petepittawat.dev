import BlogCardMeta from './BlogCardMeta';
import BlogCardTag from './BlogCardTag';
import type { FC } from 'react';
import { memo } from 'react';

interface BlogCardContentProps {
  readonly title: string;
  readonly excerpt: string;
  readonly pubDate: Date;
  readonly lang: 'en' | 'th';
  readonly readingTimeMin?: number | undefined;
  readonly languageBadgeLabel?: string;
  readonly isPartOfSeries: boolean;
  readonly seriesTitle?: string;
  readonly partNumber: number;
  readonly totalParts: number;
  readonly fallbackTag: string;
  readonly showTag?: boolean | undefined;
  readonly tone?: 'default' | 'editorial' | undefined;
  readonly presentation?: 'standard' | 'featured' | 'compact' | undefined;
}

const BlogCardContentComponent: FC<BlogCardContentProps> = ({
  title,
  excerpt,
  pubDate,
  lang,
  readingTimeMin,
  languageBadgeLabel,
  isPartOfSeries,
  seriesTitle,
  partNumber,
  totalParts,
  fallbackTag,
  showTag = true,
  tone = 'default',
  presentation = 'standard',
}) => {
  const titleClassName = [
    'type-card-title font-semibold transition-colors duration-(--motion-duration-fast) ease-settle',
    presentation === 'compact' ? 'line-clamp-3' : '',
    tone === 'editorial'
      ? 'text-white group-hover:text-[color:var(--card-accent,var(--accent))]'
      : 'text-[color:var(--white)] group-hover:text-white',
  ].join(' ');
  const excerptClassName =
    tone === 'editorial'
      ? presentation === 'compact'
        ? 'line-clamp-2 text-left type-body text-white/66 transition-colors duration-(--motion-duration-fast) ease-settle group-hover:text-white/82'
        : 'line-clamp-3 text-left type-body text-white/68 transition-colors duration-(--motion-duration-fast) ease-settle group-hover:text-white/84'
      : 'line-clamp-3 text-left type-body text-[color:var(--white)]/78 transition-colors duration-(--motion-duration-fast) ease-settle group-hover:text-[color:var(--white,#ffffff)]/92';

  return (
    <div
      className={
        presentation === 'compact'
          ? 'flex flex-1 flex-col gap-3'
          : 'flex flex-1 flex-col gap-3 md:gap-4'
      }
    >
      {showTag ? (
        <div
          className={
            tone === 'editorial'
              ? 'type-caption ease-settle flex items-center gap-2 tracking-[0.15em] text-white/48 uppercase transition-colors duration-(--motion-duration-fast) group-hover:text-white/72 md:gap-2 md:text-xs'
              : 'type-caption ease-settle flex items-center gap-2 tracking-[0.15em] text-white/60 uppercase transition-colors duration-(--motion-duration-fast) group-hover:text-white/75 md:gap-2 md:text-xs'
          }
        >
          <BlogCardTag
            isPartOfSeries={isPartOfSeries}
            {...(seriesTitle && { seriesTitle })}
            partNumber={partNumber}
            totalParts={totalParts}
            fallbackTag={fallbackTag}
            tone={tone}
          />
        </div>
      ) : null}

      <div className={presentation === 'compact' ? 'space-y-3' : 'space-y-3 md:space-y-4'}>
        <h3 lang={lang} className={titleClassName}>
          {title}
        </h3>

        <BlogCardMeta
          pubDate={pubDate}
          lang={lang}
          readingTimeMin={readingTimeMin}
          languageBadgeLabel={languageBadgeLabel}
          tone={tone}
        />

        <p lang={lang} className={excerptClassName}>
          {excerpt}
        </p>
      </div>
    </div>
  );
};

// Memoize the component with custom comparison
export const BlogCardContent = memo(BlogCardContentComponent, (prevProps, nextProps) => {
  return (
    prevProps.title === nextProps.title &&
    prevProps.excerpt === nextProps.excerpt &&
    prevProps.pubDate === nextProps.pubDate &&
    prevProps.lang === nextProps.lang &&
    prevProps.readingTimeMin === nextProps.readingTimeMin &&
    prevProps.languageBadgeLabel === nextProps.languageBadgeLabel &&
    prevProps.isPartOfSeries === nextProps.isPartOfSeries &&
    prevProps.seriesTitle === nextProps.seriesTitle &&
    prevProps.partNumber === nextProps.partNumber &&
    prevProps.totalParts === nextProps.totalParts &&
    prevProps.fallbackTag === nextProps.fallbackTag &&
    prevProps.showTag === nextProps.showTag &&
    prevProps.tone === nextProps.tone &&
    prevProps.presentation === nextProps.presentation
  );
});

BlogCardContent.displayName = 'BlogCardContent';
export default BlogCardContent;
