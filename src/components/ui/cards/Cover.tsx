import {
  getCardVisualPath,
  getCardVisualFallbackStyle,
  type CardVisualSpec,
} from '@/lib/card-visual';
import type { ResponsiveCover } from '@/lib/responsive-cover';
import '@/styles/components/card-cover.css';

interface CoverProps {
  readonly spec: CardVisualSpec;
  readonly image?: (ResponsiveCover & { sizes: string }) | undefined;
  readonly priority?: boolean;
}

export default function Cover({ spec, image, priority = false }: CoverProps) {
  return (
    <picture
      className="card-cover relative isolate block h-full overflow-hidden"
      style={getCardVisualFallbackStyle(spec)}
      aria-hidden="true"
    >
      {!image && (
        <source media="(prefers-color-scheme: light)" srcSet={getCardVisualPath(spec, 'light')} />
      )}
      <img
        src={image?.src ?? spec.imagePath}
        srcSet={image?.srcSet}
        sizes={image?.sizes}
        alt=""
        width={image?.width ?? 1200}
        height={image?.height ?? 630}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'low'}
        className="h-full w-full object-cover"
      />
    </picture>
  );
}
