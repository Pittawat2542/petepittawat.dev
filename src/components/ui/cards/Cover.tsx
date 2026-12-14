import {
  getCardVisualPath,
  getCardVisualFallbackStyle,
  type CardVisualSpec,
} from '@/lib/card-visual';
import '@/styles/components/card-cover.css';

interface CoverProps {
  readonly spec: CardVisualSpec;
  readonly priority?: boolean;
}

function candidates(path: string) {
  return `${path.replace('/cards/', '/cards/small/')} 800w, ${path} 1200w`;
}

export default function Cover({ spec, priority = false }: CoverProps) {
  const sizes = priority
    ? '(max-width: 640px) 100vw, 1200px'
    : 'auto, (max-width: 640px) 100vw, 400px';
  return (
    <picture
      className="card-cover relative isolate block h-full overflow-hidden"
      style={getCardVisualFallbackStyle(spec)}
      aria-hidden="true"
    >
      <source
        media="(prefers-color-scheme: light)"
        srcSet={candidates(getCardVisualPath(spec, 'light'))}
        sizes={sizes}
      />
      <img
        src={spec.imagePath}
        srcSet={candidates(spec.imagePath)}
        sizes={sizes}
        alt=""
        width={1200}
        height={630}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'low'}
        className="h-full w-full object-cover"
      />
    </picture>
  );
}
