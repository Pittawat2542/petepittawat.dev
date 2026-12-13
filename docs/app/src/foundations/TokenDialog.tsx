import { createRoot } from 'react-dom/client';
import { Copy, Download } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/core/dialog';
import { Button } from '@/components/ui/navigation/Button';

interface TokenProps {
  label: string;
  css: string;
  filename: string;
  copy: () => void;
}

function TokenDialog({ label, css, filename, copy }: TokenProps) {
  return (
    <Dialog>
      <DialogTrigger
        className="outline"
        id="tokens"
        onClick={() => window.frameElement?.scrollIntoView({ block: 'center' })}
      >
        CSS tokens
      </DialogTrigger>
      <DialogContent id="export">
        <DialogHeader closeLabel="Close CSS tokens">
          <DialogTitle>CSS tokens</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>{label} · Resolved values for this frame.</DialogDescription>
          <pre tabIndex={0}>
            <code id="code">{css}</code>
          </pre>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="outline"
            id="download"
            href={'data:text/css;charset=utf-8,' + encodeURIComponent(css)}
            download={filename}
            autoIcon={false}
          >
            <Download className="icon" aria-hidden="true" />
            Download CSS
          </Button>
          <Button id="copy" type="button" onClick={copy}>
            <Copy className="icon" aria-hidden="true" />
            Copy CSS
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function mountTokenDialog(host: HTMLElement) {
  const root = createRoot(host);
  return (props: TokenProps) => {
    root.render(<TokenDialog {...props} />);
  };
}
