import './tooltip.css';
import type { ComponentProps, ReactNode } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '@/lib/utils';

export function TooltipProvider({
  delayDuration = 0,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({
  children,
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          'site-tip type-meta z-[2000] w-fit max-w-[min(18rem,var(--radix-tooltip-content-available-width))] px-3 py-1.5 wrap-anywhere',
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="site-tip-arrow" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root> & {
  content?: ReactNode;
  side?: ComponentProps<typeof TooltipPrimitive.Content>['side'];
};

export function Tooltip({ content, children, side = 'top', ...props }: TooltipProps) {
  if (content === undefined)
    return <TooltipPrimitive.Root {...props}>{children}</TooltipPrimitive.Root>;

  return (
    <TooltipProvider>
      <TooltipPrimitive.Root {...props}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side}>{content}</TooltipContent>
      </TooltipPrimitive.Root>
    </TooltipProvider>
  );
}

export default Tooltip;
