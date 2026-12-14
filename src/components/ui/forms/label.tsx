import '../../../styles/components/glass-input.css';
import './label.css';
import type { ComponentProps } from 'react';
import { LockKeyhole } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface LabelProps extends ComponentProps<'label'> {
  readonly required?: boolean;
  readonly readOnly?: boolean;
}

export function Label({ className, children, required, readOnly, onClick, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        'form-label type-control leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
        className
      )}
      onClick={event => {
        if (readOnly || event.currentTarget.control?.hasAttribute('readonly')) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      {children}
      {required && (
        <sup className="required-mark" aria-hidden="true">
          *
        </sup>
      )}
      {readOnly && <LockKeyhole className="readonly-mark" aria-hidden="true" />}
    </label>
  );
}
