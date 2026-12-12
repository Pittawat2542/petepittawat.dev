import { useEffect, useRef, useState, type RefObject } from 'react';
import { Button } from '../../../../src/components/ui/navigation/Button';
import { Tag } from '../../../../src/components/ui/core/Tag';
import { createPortal } from 'react-dom';
import { ArrowRight, Link2, PanelTopOpen, Tags, X } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '../../../../src/components/ui/core/dialog';

export function DialogPreview({
  root,
  dark,
}: {
  root: RefObject<HTMLDivElement | null>;
  dark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setHost(el.querySelector('[data-dialog-trigger]'));
    // Card examples include multiple HTML triggers sharing one dialog.
    function show(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>('[data-card-details]');
      if (!trigger) return;
      opener.current = trigger;
      setOpen(true);
    }
    el.addEventListener('click', show);
    return () => {
      el.removeEventListener('click', show);
    };
  }, [root]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {host &&
        createPortal(
          <DialogTrigger className="site-button site-button--outline">
            <PanelTopOpen size={16} aria-hidden="true" /> View details
          </DialogTrigger>,
          host
        )}
      <DialogContent
        className="card-demo-dialog"
        onCloseAutoFocus={event => {
          if (opener.current) {
            event.preventDefault();
            opener.current.focus({ preventScroll: true });
          }
        }}
      >
        <div className="card-details-modal">
          <header>
            <div className="card-details-modal__cover">
              <img
                src={`/assets/public/visual/cards/projects/2026-typhoon-si-med-thinking-4b${dark ? '' : '.light'}.webp`}
                alt=""
              />
            </div>
            <DialogTitle asChild>
              <h3>Research tools</h3>
            </DialogTitle>
            <DialogClose
              className="site-button site-button--subtle"
              data-single-child
              aria-label="Close details"
              title="Close (Esc)"
            >
              <X aria-hidden="true" />
            </DialogClose>
          </header>
          <div className="card-details-modal__body">
            <div className="card-details-modal__tags" role="group" aria-label="Tags">
              <Tags size={16} aria-hidden="true" />
              {['Language models', 'Evaluation', 'Python'].map(tag => (
                <Tag key={tag} tag={tag} />
              ))}
            </div>
            <DialogDescription>
              Compare language models using open-source evaluation tools, datasets, and reproducible
              benchmarks.
            </DialogDescription>
          </div>
          <footer aria-label="Resources">
            <h4>
              <Link2 size={16} aria-hidden="true" />
              Resources
            </h4>
            <div>
              {['Projects', 'Research', 'Publications', 'Talks'].map(label => (
                <Button key={label} variant="soft" href={`/screens/${label.toLowerCase()}/`}>
                  {label} <ArrowRight size={16} aria-hidden="true" />
                </Button>
              ))}
            </div>
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
