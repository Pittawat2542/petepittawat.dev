import palette from '@/styles/brand.css?raw';
import { readBrandColor } from '@/lib/brand-color';
export const brandColor = readBrandColor(palette);
