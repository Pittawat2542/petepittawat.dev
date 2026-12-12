import { Separator } from '@/components/ui/core/separator';
import { Button } from '@/components/ui/navigation/Button';
import { BlogCardOverlays } from '@/components/ui/blog/BlogCardOverlays';
import '@/styles/components/media-card.css';
import { cn, createAccentStyle } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { featuredClasses } from './cardPresentation';
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react';

interface MediaContentCardProps extends HTMLAttributes<HTMLElement> {
  readonly accent: string;
  readonly media: ReactNode;
  readonly mediaBadges?: ReactNode | undefined;
  readonly footer?: ReactNode | undefined;
  readonly detailsTitle?: string;
  readonly featured?: boolean | undefined;
  readonly as?: ElementType | undefined;
  readonly bodyClassName?: string | undefined;
  readonly mediaClassName?: string | undefined;
  readonly footerClassName?: string | undefined;
  readonly overlayIntensity?: 'default' | 'subtle' | undefined;
  readonly href?: string | undefined;
  readonly target?: string | undefined;
  readonly rel?: string | undefined;
  readonly type?: 'button' | 'submit' | 'reset' | undefined;
  readonly children: ReactNode;
}

export default function MediaContentCard({
  accent,
  media,
  mediaBadges,
  footer,
  detailsTitle,
  featured = false,
  as,
  className,
  bodyClassName,
  mediaClassName,
  footerClassName,
  overlayIntensity = 'subtle',
  children,
  style,
  ...rest
}: MediaContentCardProps) {
  const Component = as ?? 'article';
  const cardStyle = {
    ...createAccentStyle(accent),
    ...style,
  } as CSSProperties;

  return (
    <Component
      {...rest}
      className={cn(
        'media-card',
        as === 'a' && 'group',
        featured && featuredClasses.card,
        className
      )}
      style={cardStyle}
    >
      {overlayIntensity === 'default' && (
        <BlogCardOverlays accent="var(--card-accent)" intensity={overlayIntensity} />
      )}
      <div className={cn('media-card__media', mediaClassName)}>
        {media}
        {mediaBadges ? <div className="media-card__badges">{mediaBadges}</div> : null}
      </div>
      <div className={cn('media-card__body', bodyClassName)}>{children}</div>
      {footer || detailsTitle ? (
        <div className={cn('media-card__footer', footerClassName)}>
          <Separator className="absolute inset-x-0 top-0" />
          {detailsTitle && (
            <Button
              variant="outline"
              type="button"
              className="media-card__details"
              data-details-trigger
              aria-label={`View details for ${detailsTitle}`}
            >
              View details <ArrowRight size={16} aria-hidden="true" />
            </Button>
          )}
          {footer}
        </div>
      ) : null}
    </Component>
  );
}
