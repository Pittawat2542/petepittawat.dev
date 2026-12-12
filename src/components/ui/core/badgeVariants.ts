import { cva } from 'class-variance-authority';

export const badgeVariants = cva('site-badge text-xs', {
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
