import '../../../styles/components/glass-input.css';

import { type ComponentProps, useState } from 'react';
import { cn } from '../../../lib/utils';

export interface TextareaProps extends ComponentProps<'textarea'> {
  readonly wrapperClassName?: string;
  readonly autoGrow?: boolean;
}

export function Textarea({
  wrapperClassName,
  autoGrow = false,
  disabled,
  onInput,
  maxLength,
  value,
  defaultValue,
  rows = 3,
  ...props
}: TextareaProps) {
  const [length, setLength] = useState(() => String(defaultValue ?? '').length);
  return (
    <div
      className={cn('glass-input', wrapperClassName)}
      onClick={event => {
        if (!disabled && !props.readOnly && event.target === event.currentTarget)
          event.currentTarget.querySelector('textarea')?.focus({ preventScroll: true });
      }}
    >
      <textarea
        {...props}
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
