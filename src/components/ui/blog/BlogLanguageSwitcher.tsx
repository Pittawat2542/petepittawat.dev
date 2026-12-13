import { cn } from '@/lib/utils';
import type { BlogTranslationLocale } from '@/lib/blog-translations';
import '@/styles/components/editorial-language-switcher.css';

export interface BlogLanguageSwitcherOption {
  readonly locale: BlogTranslationLocale;
  readonly label: string;
  readonly href?: string | undefined;
  readonly available: boolean;
  readonly isActive: boolean;
  readonly screenReaderLabel?: string | undefined;
}

interface BlogLanguageSwitcherProps {
  readonly options: readonly BlogLanguageSwitcherOption[];
  readonly ariaLabel: string;
  readonly helperText?: string | undefined;
  readonly onSelect?: (locale: BlogTranslationLocale) => void;
  readonly className?: string;
}

const compactLabels = { en: 'EN', th: 'ไทย' };

export function BlogLanguageSwitcher({
  options,
  ariaLabel,
  helperText,
  onSelect,
  className,
}: BlogLanguageSwitcherProps) {
  return (
    <nav aria-label={ariaLabel} className={cn('language-switcher', className)}>
      <div className="language-switcher__track compact-switch">
        {options.map(option => {
          const { locale, isActive, available, href } = option;
          const name = option.screenReaderLabel ?? option.label;
          const attributes = {
            className: 'language-switcher__option',
            'data-locale': locale,
            'aria-current': isActive ? ('true' as const) : undefined,
            title: name,
          };
          const text = (
            <span lang={locale} aria-hidden="true">
              {compactLabels[locale]}
            </span>
          );
          if (!available || (!onSelect && isActive)) {
            return (
              <span key={locale} {...attributes} aria-disabled={!available || undefined}>
                {text}
                <span className="sr-only">{name}</span>
              </span>
            );
          }
          return onSelect ? (
            <button
              key={locale}
              {...attributes}
              type="button"
              aria-label={name}
              onClick={() => {
                onSelect(locale);
              }}
            >
              {text}
            </button>
          ) : (
            <a key={locale} {...attributes} href={href} hrefLang={locale} aria-label={name}>
              {text}
            </a>
          );
        })}
      </div>
      {helperText && <p className="language-switcher__helper">{helperText}</p>}
    </nav>
  );
}

export default BlogLanguageSwitcher;
