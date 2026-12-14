import * as DialogPrimitive from '@radix-ui/react-dialog';
import type { ComponentProps } from 'react';
import { cn } from '../../../lib/utils';
import { Button } from '../navigation/Button';
import { X } from 'lucide-react';
import '../../../styles/components/dialog-surface.css';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

export function DialogHeader({
  className,
  children,
  closeLabel = 'Close',
  ...props
}: ComponentProps<'header'> & { closeLabel?: string | false }) {
  return (
    <header className={cn('dialog-header', className)} {...props}>
      {children}
      {closeLabel && (
        <DialogClose asChild>
          <Button
            type="button"
            variant="subtle"
            aria-label={closeLabel}
            title={closeLabel + ' (Esc)'}
          >
            <X size={16} aria-hidden="true" />
          </Button>
        </DialogClose>
      )}
    </header>
  );
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('dialog-body', className)} {...props} />;
}

export function DialogFooter({ className, ...props }: ComponentProps<'footer'>) {
  return <footer className={cn('dialog-footer', className)} {...props} />;
}

function DialogContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay data-slot="dialog-overlay" className="site-dialog-overlay" />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn('site-dialog no-hover-lift focus-visible:outline-none', className)}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('dialog-title', className)} {...props} />;
}

function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn('text-muted-foreground type-control', className)}
      {...props}
    />
  );
}

export { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose };
