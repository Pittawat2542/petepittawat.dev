import '../../../styles/components/glass-input.css';

import { forwardRef, memo, useState, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../../lib/utils';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly wrapperClassName?: string;
  readonly autoGrow?: boolean;
}

const TextareaComponent = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      wrapperClassName,
      autoGrow = false,
      disabled,
      onInput,
      maxLength,
      value,
      defaultValue,
      rows = 3,
      ...props
    },
    ref
  ) => {
    const [length, setLength] = useState(() => String(defaultValue ?? '').length);
    return (
      <div
        className={cn('glass-input', wrapperClassName)}
        data-disabled={disabled ? 'true' : undefined}
        onClick={event => {
          if (!disabled && !props.readOnly && event.target === event.currentTarget)
            event.currentTarget.querySelector('textarea')?.focus({ preventScroll: true });
        }}
      >
        <textarea
          {...props}
          ref={ref}
          disabled={disabled}
          rows={rows}
          aria-describedby={
            [props['aria-describedby'], maxLength != null && props.id && props.id + '-count']
              .filter(Boolean)
              .join(' ') || undefined
          }
          data-auto-grow={autoGrow || undefined}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onInput={event => {
            const field = event.currentTarget;
            if (maxLength != null && value == null) setLength(field.value.length);
            if (autoGrow && !CSS.supports('field-sizing', 'content')) {
              field.style.height = 'auto';
              field.style.height = field.scrollHeight + 'px';
            }
            onInput?.(event);
          }}
        />
        {maxLength != null && (
          <span className="field-count" id={props.id && props.id + '-count'}>
            {value == null ? length : String(value).length} / {maxLength}
          </span>
        )}
      </div>
    );
  }
);
TextareaComponent.displayName = 'TextareaComponent';

// Memoize the textarea component
export const Textarea = memo(TextareaComponent);
Textarea.displayName = 'Textarea';
