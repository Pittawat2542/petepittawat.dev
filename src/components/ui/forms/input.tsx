import '../../../styles/components/glass-input.css';

import { forwardRef, memo, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../../lib/utils';

type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly fieldSize?: InputSize;
  readonly wrapperClassName?: string;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  readonly trailingAction?: ReactNode;
}

const InputComponent = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      fieldSize = 'md',
      type = 'text',
      leadingIcon,
      trailingIcon,
      trailingAction,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <div
        data-size={fieldSize}
        data-disabled={disabled ? 'true' : undefined}
        className={cn('glass-input', wrapperClassName)}
        onClick={event => {
          if (!disabled && !props.readOnly && event.target === event.currentTarget)
            event.currentTarget.querySelector('input')?.focus({ preventScroll: true });
        }}
      >
        {leadingIcon}
        <input type={type} className={className} ref={ref} disabled={disabled} {...props} />
        {trailingIcon}
        {trailingAction}
      </div>
    );
  }
);
InputComponent.displayName = 'InputComponent';

// Memoize the input component
export const Input = memo(InputComponent);
Input.displayName = 'Input';
