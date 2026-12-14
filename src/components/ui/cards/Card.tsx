import { Separator } from '@/components/ui/core/separator';
import '@/styles/components/media-card.css';
import { cn, createAccentStyle } from '@/lib/utils';
import { featuredClasses } from './cardPresentation';
import type { HTMLAttributes, ReactNode } from 'react';

interface CardBase extends HTMLAttributes<HTMLElement> {
  readonly accent?: string;
  readonly media?: ReactNode;

  readonly mediaBadges?: ReactNode | undefined;
  readonly footer?: ReactNode | undefined;
  readonly featured?: boolean | undefined;

  readonly bodyClassName?: string | undefined;
  readonly mediaClassName?: string | undefined;
  readonly footerClassName?: string | undefined;
  readonly children: ReactNode;
}

type CardProps = CardBase &
  (
    | { as: 'a'; href: string; target?: string | undefined; rel?: string | undefined; type?: never }
    | {
        as: 'button';
        type?: 'button' | 'submit' | 'reset';
        href?: never;
        target?: never;
        rel?: never;
      }
    | {
        as?: 'section' | 'article' | 'div' | 'aside';
        href?: never;
        target?: never;
        rel?: never;
        type?: never;
      }
  ) &
  (
    { padding?: never } | { padding: 'default' | 'compact' | 'none'; media?: never; footer?: never }
  );
const spacing = {
  default: 'p-6 md:p-8',
  compact: 'p-4',
  none: 'p-0',
};

export default function Card({
  accent,
  padding = 'default',
  media,
  mediaBadges,
  footer,
  featured = false,
  as,
  className,
  bodyClassName,
  mediaClassName,
  footerClassName,
  children,
  style,
  ...rest
}: CardProps) {
  const hasMedia = media != null && media !== false;
  const hasFooter = Boolean(footer);
  const structured = hasMedia || hasFooter;
  const Component = as ?? (structured ? 'article' : 'section');
  const cardStyle = accent ? { ...createAccentStyle(accent), ...style } : style;

  if (!structured) {
    return (
      <Component
        {...rest}
        className={cn('card-surface text-card-foreground', spacing[padding], className)}
        style={cardStyle}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      {...rest}
      className={cn('card-surface media-card', featured && featuredClasses.card, className)}
      style={cardStyle}
    >
      {hasMedia && (
        <div className={cn('media-card__media', mediaClassName)}>
          {media}
          {mediaBadges ? <div className="media-card__badges">{mediaBadges}</div> : null}
        </div>
      )}
      <div className={cn('media-card__body', bodyClassName)}>{children}</div>
      {hasFooter ? (
        <div className={cn('media-card__footer', footerClassName)}>
          <Separator className="absolute inset-x-0 top-0" />
          {footer}
        </div>
      ) : null}
    </Component>
  );
}
