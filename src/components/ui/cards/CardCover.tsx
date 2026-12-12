import {
  getCardVisualPath,
  getCardVisualFallbackStyle,
  type CardVisualSpec,
} from '@/lib/card-visual';
import '@/styles/components/card-cover.css';

interface CardCoverProps {
  readonly spec: CardVisualSpec;
  readonly priority?: boolean;
}

export default function CardCover({ spec, priority = false }: CardCoverProps) {
  return (
    <picture
      className="card-cover relative isolate block h-full overflow-hidden"
      style={getCardVisualFallbackStyle(spec)}
      aria-hidden="true"
    >
      <source media="(prefers-color-scheme: light)" srcSet={getCardVisualPath(spec, 'light')} />
      <img
        src={spec.imagePath}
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
