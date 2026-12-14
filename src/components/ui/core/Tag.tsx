import type { CSSProperties } from 'react';
import { Badge } from './badge';
import './tag.css';

import { topicHue } from '@/lib/tag-hues';
export { tagHues } from '@/lib/tag-hues';

export function Tag({ tag }: { tag: string }) {
  return (
    <Badge className="site-tag" style={{ '--tag-hue': topicHue(tag) } as CSSProperties}>
      #{tag}
    </Badge>
  );
}
