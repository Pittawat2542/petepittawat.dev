import { memo, type CSSProperties, type FC, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { getCardAccentTint } from './cardTone';

interface CardInfoPanelProps {
  readonly children: ReactNode;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
}

const CardInfoPanelComponent: FC<CardInfoPanelProps> = ({ children, className, style }) => (
  <div
    className={cn('border-l-2 py-1 pl-4', className)}
    style={{
      borderColor: getCardAccentTint(18),
      ...style,
    }}
  >
    {children}
  </div>
);

export const CardInfoPanel = memo(CardInfoPanelComponent);
export { Separator as CardDivider } from '@/components/ui/core/separator';

CardInfoPanel.displayName = 'CardInfoPanel';
