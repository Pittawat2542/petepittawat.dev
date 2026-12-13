import 'astro:scripts/before-hydration.js';
import { createRef, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '../ui/core/dialog';
import { Button } from '../ui/navigation/Button';
import { bindFigureZoom } from './figure-zoom';
import './figure-lightbox.css';

// Preview frames can be scaled down to fit a comparison column.
function thumbnailStyle(image: HTMLImageElement) {
  const rect = image.getBoundingClientRect();
  const frame = image.ownerDocument.defaultView?.frameElement;
  const bounds = frame?.getBoundingClientRect();
  const scale = frame && bounds ? bounds.width / frame.clientWidth : 1;
  const ratio = image.naturalWidth / image.naturalHeight;
  const fittedWidth = Math.min(window.innerWidth, window.innerHeight * ratio);
  const x = (bounds?.left ?? 0) + (rect.left + rect.width / 2) * scale;
  const y = (bounds?.top ?? 0) + (rect.top + rect.height / 2) * scale;
  return {
    '--figure-ratio': ratio,
    '--thumbnail-offset': `${x - window.innerWidth / 2}px ${y - window.innerHeight / 2}px`,
    '--thumbnail-scale': (rect.width * scale) / fittedWidth,
  } as CSSProperties;
}

export function openFigure(
  opener: HTMLAnchorElement,
  image: HTMLImageElement,
  caption: string,
  thai: boolean,
  pointer: boolean
) {
  const root = createRoot(document.createDocumentFragment());
  const content = createRef<HTMLDivElement>();
  const closeButton = createRef<HTMLButtonElement>();
  const close = thai ? 'ปิดภาพ' : 'Close image';
  const title = caption || image.alt || (thai ? 'ภาพขยาย' : 'Enlarged image');
  root.render(
    <Dialog defaultOpen>
      <DialogContent
        ref={content}
        className="figure-lightbox"
        data-motion={pointer ? '' : undefined}
        onEscapeKeyDown={() => content.current?.removeAttribute('data-motion')}
        onKeyDownCapture={event => {
          if (event.key === 'Enter' || event.key === ' ')
            content.current?.removeAttribute('data-motion');
        }}
        aria-describedby={undefined}
        onCloseAutoFocus={event => {
          event.preventDefault();
          opener.focus({ preventScroll: true });
          root.unmount();
        }}
      >
        <DialogClose asChild>
          <Button
            ref={closeButton}
            type="button"
            variant="subtle"
            aria-label={close}
            title={close + ' (Esc)'}
          >
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
        <div
          className="figure-lightbox__stage"
          ref={stage => {
            if (!stage) return;
            opener.setAttribute('data-expanded', '');
            const unbind = bindFigureZoom(stage, () => {
              closeButton.current?.click();
            });
            return () => {
              unbind?.();
              opener.removeAttribute('data-expanded');
            };
          }}
        >
          <img
            draggable={false}
            src={image.currentSrc || image.src}
            alt={image.alt}
            style={image.naturalHeight ? thumbnailStyle(image) : undefined}
          />
        </div>
        <DialogTitle hidden>{title}</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}
