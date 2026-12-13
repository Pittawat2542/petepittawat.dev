import 'astro:scripts/before-hydration.js';
import { createRoot } from 'react-dom/client';
import { CardDialog } from '../ui/cards/CardDialog';
import { requiredData, requiredElement } from '@/scripts/listing/dom';

function cloneInto(source: Node) {
  return (host: HTMLElement | null) => {
    host?.replaceChildren(source.cloneNode(true));
  };
}

// The portal owns the visible DOM. Keep the listing and its cards static.
export function mountListingDialog() {
  const root = createRoot(document.createDocumentFragment());
  function show(node: HTMLElement, opener: HTMLElement, close: () => void) {
    const template = requiredElement<HTMLTemplateElement>(node, '[data-details-template]');
    const cover = requiredElement(node, '.card-cover');
    // Keep both fragments mounted during exit so scroll and focus stay intact.
    const art = <span ref={cloneInto(cover)} />;
    const sections = <div className="card-details-sections" ref={cloneInto(template.content)} />;
    function render(open: boolean) {
      root.render(
        <CardDialog
          open={open}
          onClose={close}
          opener={opener}
          title={requiredData(template, 'title')}
          accent={requiredData(template, 'accent')}
          cover={art}
        >
          {sections}
        </CardDialog>
      );
    }
    render(true);
    return () => {
      render(false);
    };
  }
  return {
    show,
    dispose() {
      root.unmount();
    },
  };
}
