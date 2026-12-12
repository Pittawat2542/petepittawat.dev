import { cva } from 'class-variance-authority';

export const buttonVariants = cva('site-button', {
  variants: {
    variant: {
      default: 'site-button--primary',
      soft: 'site-button--soft',
      outline: 'site-button--outline',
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
