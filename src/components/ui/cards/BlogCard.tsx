import { ArrowRight, ArrowUpRight, BookOpen, Calendar, Clock3 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Tag } from '../core/Tag';
import Cover from './Cover';
import { blogIllustration } from '@/lib/blog-illustration';
import { blogCardSpec } from '@/lib/card-visual';
import { Badge } from '@/components/ui/core/badge';
import { getBlogCoverCssVariables, resolveBlogCoverSpec } from '@/lib/blog-cover';
import {
  getBlogTranslationKey,
  getBlogPostRouteSlug,
  getBlogPostDestination,
} from '@/lib/blog-translations';
import { estimateReadingMetrics } from '@/lib/reading-time';
import '@/styles/components/blog-card.css';
import type { BlogPost } from '@/lib/content';
import type { ListingItem, ListingSeriesMeta } from '@/lib/listing';
import { cn, formatDate } from '@/lib/utils';
import Card from './Card';
import { featuredClasses } from './cardPresentation';

interface BlogCardProps {
  readonly locale?: 'en' | 'th';
  readonly post: BlogPost;
  readonly presentation?: 'standard' | 'featured' | 'compact';
  readonly listingMeta?: ListingItem;
  readonly seriesInfo?: ListingSeriesMeta | undefined;
  readonly reason?: string;
  readonly nextInSeries?: boolean;
  readonly hidden?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function BlogCard({
  post,
  locale,
  presentation = 'standard',
  className,
  style,
  listingMeta,
  seriesInfo,
  reason,
  nextInSeries,
  hidden,
}: BlogCardProps) {
  const key = getBlogTranslationKey(post);
  const featured = presentation === 'featured';
  const compact = presentation === 'compact';
  const { title, excerpt, pubDate, lang, tags, externalUrl } = post.data;
  const illustrated = Boolean(blogIllustration(key));
  const wideBadge =
    nextInSeries === true || seriesInfo?.isPartOfSeries === true || (tags?.[0]?.length ?? 0) > 9;
  const spec = resolveBlogCoverSpec({
    title,
    excerpt,
    lang,
    tags,
    pubDate,
    routeSlug: getBlogPostRouteSlug(post),
  });
  const minutes =
    !externalUrl && post.body ? estimateReadingMetrics(post.body).readingTimeMin : undefined;
  const Arrow = externalUrl ? ArrowUpRight : ArrowRight;

  const date = (
    <time
      className="blog-card__detail type-meta text-(--text-secondary)"
      dateTime={pubDate.toISOString()}
    >
      <Calendar size={15} aria-hidden="true" />
      {formatDate(pubDate, lang)}
    </time>
  );
  const readingTime = minutes && (
    <span className="blog-card__detail">
      <Clock3 size={15} aria-hidden="true" />
      {lang === 'th' ? `อ่าน ${minutes} นาที` : `${minutes} min read`}
    </span>
  );

  const action = (
    <span
      className={cn(
        'blog-card__detail text-card-foreground type-control font-semibold',
        !compact && 'ml-auto'
      )}
    >
      <span>
        {externalUrl
          ? lang === 'th'
            ? 'อ่านที่เว็บไซต์ต้นทาง'
            : 'Read externally'
          : lang === 'th'
            ? 'อ่านบทความ'
            : 'Read article'}
      </span>
      <Arrow className="blog-card__arrow" size={17} aria-hidden="true" />
    </span>
  );

  const badge = nextInSeries ? (
    <Badge>
      <BookOpen size={12} aria-hidden="true" />
      {lang === 'th' ? 'ตอนถัดไป' : 'Next in series'}
    </Badge>
  ) : seriesInfo?.isPartOfSeries && seriesInfo.seriesTitle ? (
    <Badge>
      <BookOpen size={12} className="shrink-0" aria-hidden="true" />
      {seriesInfo.seriesTitle}
      {seriesInfo.totalParts > 0 && (
        <span>
          ({seriesInfo.partNumber}/{seriesInfo.totalParts})
        </span>
      )}
    </Badge>
  ) : tags?.[0] ? (
    <Tag tag={tags[0]} />
  ) : (
    <Badge>Article</Badge>
  );

  return (
    <li
      id={listingMeta?.id}
      data-listing-item={listingMeta ? true : undefined}
      data-meta={listingMeta ? JSON.stringify(listingMeta) : undefined}
      data-featured={listingMeta ? String(featured) : undefined}
      hidden={hidden}
      className={cn(
        'flex h-full min-w-0',
        featured && featuredClasses.blogItem,
        compact && 'latest-blog__compact-item'
      )}
    >
      {reason && (
        <span className="type-meta font-semibold text-(--color-accent-primary)">{reason}</span>
      )}
      <Card
        as="a"
        accent="var(--blog-cover-accent, var(--accent-blog))"
        featured={featured}
        className={cn(
          'blog-card w-full',
          featured && featuredClasses.blogCard,
          compact && 'blog-card--compact-note',
          className
        )}
        style={{ ...getBlogCoverCssVariables(spec.theme), ...style }}
        href={getBlogPostDestination(post)}
        target={externalUrl ? '_blank' : undefined}
        rel={externalUrl ? 'noopener noreferrer' : undefined}
        aria-label={
          (locale ?? lang) === 'th'
            ? `อ่านบทความ${externalUrl ? 'จากเว็บไซต์ภายนอก' : ''} ${title}`
            : `Read ${externalUrl ? 'external ' : ''}blog post: ${title}`
        }
        media={
          !compact && (
            <div className="card-art" data-illustrated={illustrated || undefined}>
              <Cover spec={blogCardSpec(key)} priority={featured} />
            </div>
          )
        }
        mediaClassName={illustrated && wideBadge ? 'blog-card__wide-badge' : undefined}
        mediaBadges={compact ? undefined : badge}
        footerClassName={presentation === 'standard' ? undefined : featuredClasses.blogFooter}
        footer={
          <div
            className={cn(
              'blog-card__footer type-meta text-(--text-secondary)',
              compact && 'blog-card__compact-row'
            )}
          >
            {compact ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {date}
                {readingTime}
              </div>
            ) : (
              readingTime
            )}
            {compact ? <div className="blog-card__action">{action}</div> : action}
          </div>
        }
      >
        <div
          className={cn(
            'blog-card__copy',
            compact ? 'blog-card__compact' : 'space-y-3 md:space-y-4'
          )}
        >
          <h3
            lang={lang}
            className={cn(
              'type-card-title text-card-foreground font-semibold',
              compact ? 'line-clamp-3' : 'mb-2'
            )}
          >
            {title}
          </h3>
          {compact ? badge : date}
          {!compact && (
            <div className="blog-card__excerpt type-body text-muted-foreground text-left">
              <p lang={lang} className="line-clamp-3">
                {excerpt}
              </p>
            </div>
          )}
        </div>
      </Card>
    </li>
  );
}
