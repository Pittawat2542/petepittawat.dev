import { useEffect, useState, type RefObject } from 'react';
import { Button } from '@/components/ui/navigation/Button';
import { CardDialog } from '@/components/ui/cards/CardDialog';
import { CardDetails } from '@/components/ui/cards/CardDetailsTemplate';
import { createPortal } from 'react-dom';
import { ArrowRight, PanelTopOpen } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from '@/components/ui/core/dialog';

export function DialogPreview({
  root,
  dark,
}: {
  root: RefObject<HTMLDivElement | null>;
  dark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const triggerHost = el.querySelector<HTMLElement>('[data-dialog-trigger]');
    if (triggerHost) {
      setHost(triggerHost);
      return;
    }
    // Card examples include multiple HTML triggers sharing one dialog.
    function show(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>('[data-card-details]');
      if (!trigger) return;
      setOpener(trigger);
      setOpen(true);
    }
    el.addEventListener('click', show);
    return () => {
      el.removeEventListener('click', show);
    };
  }, [root]);

  const resources = ['Projects', 'Research', 'Publications', 'Talks'].map(label => (
    <Button key={label} variant="soft" href={`/screens/${label.toLowerCase()}/`}>
      {label} <ArrowRight size={16} aria-hidden="true" />
    </Button>
  ));
  const description =
    'Compare language models using open-source evaluation tools, datasets, and reproducible benchmarks.';

  if (host)
    return (
      <Dialog>
        {createPortal(
          <DialogTrigger asChild>
            <Button variant="outline">
              <PanelTopOpen size={16} aria-hidden="true" /> View details
            </Button>
          </DialogTrigger>,
          host
        )}
        <DialogContent>
          <DialogHeader closeLabel="Close details">
            <DialogTitle>Research tools</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <DialogDescription>{description}</DialogDescription>
          </DialogBody>
          <DialogFooter>{resources}</DialogFooter>
        </DialogContent>
      </Dialog>
    );

  return (
    <CardDialog
      open={open}
      onClose={() => {
        setOpen(false);
      }}
      opener={opener}
      title="Research tools"
      cover={
        <img
          src={`/assets/public/visual/cards/projects/2026-typhoon-si-med-thinking-4b${dark ? '' : '.light'}.webp`}
          alt=""
        />
      }
    >
      <CardDetails
        tags={['Language models', 'Evaluation', 'Python']}
        description={description}
        sections={[]}
        resources={resources}
      />
    </CardDialog>
  );
}
