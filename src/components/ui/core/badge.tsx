import './badge.css';
import type { ComponentProps } from 'react';
import { badgeVariants } from './badgeVariants';
import type { VariantProps } from 'class-variance-authority';
import { cn } from '../../../lib/utils';

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant = 'subtle', tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      data-tone={tone}
      className={cn(badgeVariants({ variant, tone }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
