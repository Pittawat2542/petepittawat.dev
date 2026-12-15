export const LOCALES = ['en', 'th'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function getLangFromPathname(pathname: string): Locale {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const [, segment] = normalizedPath.split('/');
  return segment === 'th' ? 'th' : DEFAULT_LOCALE;
}
