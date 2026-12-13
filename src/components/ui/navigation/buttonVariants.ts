import { cva } from 'class-variance-authority';

export const buttonVariants = cva('site-button', {
  variants: {
    variant: {
      default: 'site-button--primary',
      soft: 'site-button--soft',
      subtle: 'site-button--subtle',
    },
    size: {
      default: '',
      sm: 'site-button--sm',
      lg: 'site-button--lg',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});
