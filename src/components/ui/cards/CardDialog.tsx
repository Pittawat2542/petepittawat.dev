import type { CSSProperties, ReactNode } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../core/dialog';
import '@/styles/components/card-details.css';

interface CardDialogProps {
  open: boolean;
  onClose: () => void;
  opener: HTMLElement | null;
  title: string;
  cover: ReactNode;
  accent?: string;
  children: ReactNode;
}

export function CardDialog({
  open,
  onClose,
  opener,
  title,
  cover,
  accent,
  children,
}: CardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        id="listing-item-details"
        data-listing-dialog
        className="card-details-modal"
        style={{ '--card-accent': accent } as CSSProperties}
        aria-describedby={undefined}
        onCloseAutoFocus={event => {
          event.preventDefault();
          if (!document.querySelector('[role="dialog"][data-state="open"]'))
            opener?.focus({ preventScroll: true });
        }}
      >
        <DialogHeader closeLabel="Close details">
          <div className="card-details-modal__cover">{cover}</div>
          <DialogTitle asChild>
            <h3>{title}</h3>
          </DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
