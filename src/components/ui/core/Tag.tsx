import type { CSSProperties } from 'react';
import { Badge } from './badge';
import './tag.css';

// OKLCH hues keep each topic consistent across cover images and color schemes.
export const tagHues: Readonly<Record<string, number>> = {
  AI: 295,
  Agents: 322,
  Books: 72,
  'Computer Science': 260,
  Dart: 180,
  'Data Science': 208,
  Flutter: 238,
  General: 248,
  HTML: 36,
  JavaScript: 100,
  MCP: 275,
  Medical: 160,
  Movie: 348,
  News: 12,
  'Operating Systems': 220,
  Philosophy: 306,
  Product: 335,
  Python: 88,
  Reasoning: 285,
  Review: 58,
  Tutorial: 145,
  Typhoon: 197,
  Web: 46,
  Workflow: 125,
};

// Additional collection topics keep the same hue across sorting, filtering and pages.
function topicHue(tag: string) {
  if (Object.hasOwn(tagHues, tag)) return tagHues[tag];
  let hue = 0;
  for (const character of tag.toLowerCase()) hue = (hue * 31 + character.charCodeAt(0)) % 360;
  return hue;
}

export function Tag({ tag }: { tag: string }) {
  return (
    <Badge className="site-tag" style={{ '--tag-hue': topicHue(tag) } as CSSProperties}>
      #{tag}
    </Badge>
  );
}
