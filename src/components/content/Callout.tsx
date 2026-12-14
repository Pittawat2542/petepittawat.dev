import './callout.css';
import { memo, type ElementType, type FC, type ReactNode } from 'react';
import { Info, Lightbulb, AlertTriangle, FileText, TextAlignStart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CalloutProps {
  readonly children: ReactNode;
  readonly type?: 'info' | 'tip' | 'warn' | 'note' | 'tldr';
  readonly title?: string;
  readonly icon?: boolean;
}

const iconMap = {
  tldr: TextAlignStart,
  tip: Lightbulb,
  warn: AlertTriangle,
  note: FileText,
  info: Info,
} satisfies Record<NonNullable<CalloutProps['type']>, ElementType>;

const CalloutComponent: FC<CalloutProps> = ({
  children,
  type = 'info',
  title = type === 'tldr' ? 'TL;DR' : undefined,
  icon = true,
}) => {
  const IconComponent = iconMap[type] ?? Info;

  return (
    <div className={cn('callout glass-surface', type)} role="note" aria-label={title}>
      {title ? (
        <div className="callout-title">
          {icon ? <IconComponent size={16} aria-hidden="true" /> : null}
          <span>{title}</span>
        </div>
      ) : null}
      {children}
    </div>
  );
};

const Callout = memo(CalloutComponent);
Callout.displayName = 'Callout';

export default Callout;
export { Callout };
