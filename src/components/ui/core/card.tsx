import { forwardRef, memo, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const CardComponent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'glass-surface text-card-foreground rounded-[var(--radius-card)] border',
        className
      )}
      {...props}
    />
  )
);
CardComponent.displayName = 'Card';

const CardHeaderComponent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-2 p-[var(--inset-card)]', className)}
      {...props}
    />
  )
);
CardHeaderComponent.displayName = 'CardHeader';

const CardTitleComponent = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('type-card-title font-semibold', className)} {...props} />
  )
);
CardTitleComponent.displayName = 'CardTitle';

const CardDescriptionComponent = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-muted-foreground text-sm', className)} {...props} />
));
CardDescriptionComponent.displayName = 'CardDescription';

const CardContentComponent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-[var(--inset-card)] pt-0', className)} {...props} />
  )
);
CardContentComponent.displayName = 'CardContent';

const CardFooterComponent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center p-[var(--inset-card)] pt-0', className)}
      {...props}
    />
  )
);
CardFooterComponent.displayName = 'CardFooter';

// Memoize all components
const Card = memo(CardComponent);
const CardHeader = memo(CardHeaderComponent);
const CardTitle = memo(CardTitleComponent);
const CardDescription = memo(CardDescriptionComponent);
const CardContent = memo(CardContentComponent);
const CardFooter = memo(CardFooterComponent);

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };
