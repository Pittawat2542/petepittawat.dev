import type { LucideIcon } from 'lucide-react';
import { siArxiv, siFacebook, siGithub, siHuggingface, siYoutube } from 'simple-icons';
import BrandIcon from './BrandIcon';

// Only match the actual destination. Labels such as "Code" also occur on local downloads.
const brands = new Map([
  ['arxiv.org', siArxiv],
  ['github.com', siGithub],
  ['huggingface.co', siHuggingface],
  ['facebook.com', siFacebook],
  ['youtube.com', siYoutube],
  ['youtu.be', siYoutube],
]);

export function ResourceIcon({ href, fallback: Icon }: { href: string; fallback: LucideIcon }) {
  const host = URL.canParse(href) ? new URL(href).hostname.replace(/^www\./, '') : '';
  const brand = brands.get(host);
  return brand ? <BrandIcon icon={brand} size="sm" /> : <Icon size={16} aria-hidden="true" />;
}
