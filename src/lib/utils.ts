import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CSSProperties } from 'react';

/**
 * Combines CSS class names using clsx and tailwind-merge for conflict resolution.
 * This utility helps manage conditional styling and prevents CSS specificity issues.
 *
 * @param inputs - Class values to combine (strings, objects, arrays)
 * @returns Merged class names with conflicts resolved
 *
 * @example
 * ```tsx
 * <div className={cn('text-red-500', isActive && 'font-bold')} />
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Converts an accent color identifier to a CSS variable reference.
 * Handles both direct CSS variables and named color identifiers.
 *
 * @param accent - Color identifier or CSS variable
 * @returns CSS variable reference string
 *
 * @example
 * ```ts
 * getAccentColorVar('blue') // Returns 'var(--blue)'
 * getAccentColorVar('var(--custom-color)') // Returns 'var(--custom-color)'
 * ```
 */
export function getAccentColorVar(accent: string): string {
  const trimmed = accent.trim();
  if (!trimmed) return 'var(--page-accent, var(--accent))';
  return trimmed.startsWith('var(') ? trimmed : `var(--${trimmed})`;
}

/**
 * Creates CSS properties object with accent color variable for styling components.
 * Used to pass accent colors to components through CSS custom properties.
 *
 * @param accent - Color identifier or CSS variable
 * @returns CSS properties object with --card-accent custom property
 *
 * @example
 * ```tsx
 * <div style={createAccentStyle('blue-500')} />
 * ```
 */
export function createAccentStyle(accent: string): CSSProperties {
  return {
    '--card-accent': getAccentColorVar(accent),
  } as CSSProperties;
}

/**
 * Formats a date for display in a consistent format across the application.
 * Uses explicit locale and timezone to prevent SSR/CSR hydration mismatches.
 *
 * @param date - Date to format (string, number, or Date object)
 * @param lang - Language of the publication
 * @param day - Day formatting for compact or fixed-width dates
 * @returns Formatted date string (e.g., "Oct 18, 2025")
 *
 * @example
 * ```ts
 * formatDate(new Date('2025-10-18')) // Returns "Oct 18, 2025"
 * ```
 */
export function formatDate(
  date: string | number | Date,
  lang: 'en' | 'th' = 'en',
  day: 'numeric' | '2-digit' = 'numeric'
) {
  try {
    const d = new Date(date);
    // Use a fixed locale and timezone to avoid SSR/CSR hydration mismatches
    return new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day,
      timeZone: 'UTC',
    }).format(d);
  } catch {
    return String(date);
  }
}
