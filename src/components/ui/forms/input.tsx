import '../../../styles/components/glass-input.css';

import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../../lib/utils';

type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends ComponentProps<'input'> {
  readonly fieldSize?: InputSize;
  readonly wrapperClassName?: string;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly trailingAction?: ReactNode;
}

export function Input({
  className,
  wrapperClassName,
  fieldSize = 'md',
  type = 'text',
  leadingIcon,
  trailingIcon,
  trailingAction,
  disabled,
  ...props
}: InputProps) {
  return (
    <div
      data-size={fieldSize}
      className={cn('glass-input', wrapperClassName)}
      onClick={event => {
        if (!disabled && !props.readOnly && event.target === event.currentTarget)
          event.currentTarget.querySelector('input')?.focus({ preventScroll: true });
      }}
    >
      {leadingIcon}
      <input type={type} className={className} disabled={disabled} {...props} />
      {trailingIcon}
      {trailingAction}
    </div>
  );
}
