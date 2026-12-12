import '../../../styles/components/glass-input.css';
import './label.css';
import { forwardRef, memo, type LabelHTMLAttributes } from 'react';
import { LockKeyhole } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  readonly required?: boolean;
  readonly readOnly?: boolean;
}

const LabelComponent = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, required, readOnly, onClick, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        'form-label text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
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
  )
);
LabelComponent.displayName = 'LabelComponent';

// Memoize the label component
export const Label = memo(LabelComponent);
Label.displayName = 'Label';
