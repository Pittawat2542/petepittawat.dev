import '../../../styles/components/glass-input.css';
import './switch.css';
import * as RadixSwitch from '@radix-ui/react-switch';
import { Check, X } from 'lucide-react';
import {
  forwardRef,
  memo,
  useRef,
  type ComponentPropsWithoutRef,
  type ComponentRef,
  type PointerEvent,
} from 'react';
import { cn } from '../../../lib/utils';

export type SwitchProps = ComponentPropsWithoutRef<typeof RadixSwitch.Root>;

type Drag = {
  id: number;
  start: number;
  offset: number;
  travel: number;
  moved: boolean;
};

const SwitchComponent = forwardRef<ComponentRef<typeof RadixSwitch.Root>, SwitchProps>(
  (
    {
      className,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onClick,
      ...props
    },
    ref
  ) => {
    const thumb = useRef<HTMLSpanElement>(null);
    const drag = useRef<Drag | null>(null);
    const ignoreClick = useRef(false);

    function start(event: PointerEvent<HTMLButtonElement>) {
      onPointerDown?.(event);
      const track = event.currentTarget;
      if (
        event.defaultPrevented ||
        track.disabled ||
        !event.isPrimary ||
        event.button !== 0 ||
        !thumb.current
      )
        return;
      ignoreClick.current = false;
      const style = window.getComputedStyle(thumb.current);
      // Start at the rendered position, even when catching a moving thumb.
      const offset = parseFloat(style.translate) || 0;
      drag.current = {
        id: event.pointerId,
        start: event.clientX,
        offset,
        travel:
          track.getBoundingClientRect().width -
          parseFloat(style.width) -
          2 * parseFloat(style.left),
        moved: false,
      };
      track.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent<HTMLButtonElement>) {
      onPointerMove?.(event);
      const gesture = drag.current;
      if (gesture?.id !== event.pointerId || !thumb.current) return;
      const delta = event.clientX - gesture.start;
      if (!gesture.moved) {
        if (Math.abs(delta) < 3) return;
        gesture.moved = true;
        event.currentTarget.setAttribute('data-dragging', '');
      }
      const x = Math.max(0, Math.min(gesture.travel, gesture.offset + delta));
      thumb.current.style.translate = x + 'px';
    }

    function finish(event: PointerEvent<HTMLButtonElement>, commit: boolean) {
      const gesture = drag.current;
      if (gesture?.id !== event.pointerId) return;
      drag.current = null;
      if (!gesture.moved) return;
      const track = event.currentTarget;
      track.removeAttribute('data-dragging');
      thumb.current?.style.removeProperty('translate');
      if (!commit || track.disabled) return;
      // Radix owns both controlled and uncontrolled state. Activate it exactly once,
      // even when a touch drag produces no click or ends outside the track.
      ignoreClick.current = true;
      const checked = gesture.offset + event.clientX - gesture.start >= gesture.travel / 2;
      if (checked !== (track.getAttribute('aria-checked') === 'true')) track.click();
    }

    return (
      <RadixSwitch.Root
        {...props}
        ref={ref}
        className={cn('peer glass-switch', className)}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={event => {
          onPointerUp?.(event);
          finish(event, !event.defaultPrevented);
        }}
        onPointerCancel={event => {
          finish(event, false);
          onPointerCancel?.(event);
        }}
        onLostPointerCapture={event => {
          finish(event, false);
          onLostPointerCapture?.(event);
        }}
        onClick={event => {
          if (ignoreClick.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClick?.(event);
        }}
      >
        <Check aria-hidden="true" />
        <X aria-hidden="true" />
        <RadixSwitch.Thumb ref={thumb} className="switch-thumb" />
      </RadixSwitch.Root>
    );
  }
);
SwitchComponent.displayName = 'Switch';
export const Switch = memo(SwitchComponent);
