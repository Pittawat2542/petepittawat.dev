import './figure.css';
import { Maximize2 } from 'lucide-react';
import { memo, type FC, type ReactNode } from 'react';

interface FigureProps {
  readonly src?: string | { src: string; width?: number; height?: number };
  readonly alt?: string;
  readonly caption?: string;
  readonly className?: string;
  readonly children?: ReactNode;
}

const FigureComponent: FC<FigureProps> = ({ src, alt = '', caption, className = '', children }) => {
  // Handle both string sources and Astro image objects
  const imageSrc = src ? (typeof src === 'string' ? src : src.src) : undefined;
  const width = typeof src === 'object' ? src.width : undefined;
  const height = typeof src === 'object' ? src.height : undefined;

  return (
    <figure className={`mdx-figure ${className}`.trim()}>
      {imageSrc && (
        <a href={imageSrc} className="mdx-figure__link">
          <img
            src={imageSrc}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
          <Maximize2 className="glass-surface" size={16} aria-hidden="true" />
        </a>
      )}
      {caption && <figcaption>{caption}</figcaption>}
      {children}
    </figure>
  );
};

const Figure = memo(FigureComponent);
Figure.displayName = 'Figure';

export default Figure;
export { Figure };
