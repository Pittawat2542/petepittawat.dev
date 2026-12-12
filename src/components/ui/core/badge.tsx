import './badge.css';
import type { ComponentProps } from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('site-badge text-xs', {
  variants: {
    variant: {
      default: 'site-badge--default',
      secondary: 'site-badge--secondary',
      topic: 'site-badge--topic',
      outline: 'site-badge--outline',
      destructive: 'site-badge--destructive',
      success: 'site-badge--success',
      warning: 'site-badge--warning',
      error: 'site-badge--error',
    },
  },
  defaultVariants: { variant: 'secondary' },
});

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
  readonly asChild?: boolean;
}

export function Badge({
  className,
  variant = 'secondary',
  asChild = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : 'span';
  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {variant === 'topic' && <span aria-hidden="true">#</span>}
      <Slottable>{children}</Slottable>
    </Comp>
  );
}

export { badgeVariants };
