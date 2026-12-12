import './badge.css';
import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('site-badge text-xs', {
  variants: {
    variant: {
      primary: 'site-badge--primary',
      subtle: 'site-badge--subtle',
      outline: 'site-badge--outline',
    },
    tone: {
      neutral: '',
      success: 'site-badge--success',
      warning: 'site-badge--warning',
      error: 'site-badge--error',
    },
  },
  defaultVariants: { variant: 'subtle', tone: 'neutral' },
});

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
