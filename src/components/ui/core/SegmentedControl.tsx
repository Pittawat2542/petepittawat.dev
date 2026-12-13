import { cn } from '@/lib/utils';
import './segmented-control.css';

interface Segment {
  value: string;
  label: string;
  ariaLabel?: string;
  lang?: string;
  disabled?: boolean;
  href?: string | undefined;
}

interface Props {
  ariaLabel: string;
  options: readonly Segment[];
  value: string;
  mode?: 'buttons' | 'links';
  onSelect?: (value: string) => void;
  dataAttribute?: `data-${string}`;
  className?: string;
}

export function SegmentedControl({
  ariaLabel,
  options,
  value,
  mode = 'buttons',
  onSelect,
  dataAttribute,
  className,
}: Props) {
  const links = mode === 'links';
  const Group = links ? 'nav' : 'div';
  return (
    <Group
      role={links ? undefined : 'group'}
      aria-label={ariaLabel}
      className={cn('segmented-control', className)}
      data-pair={options.length === 2 || undefined}
    >
      {options.map(option => {
        const selected = option.value === value;
        const attributes = {
          ...(dataAttribute && { [dataAttribute]: option.value }),
          'aria-label': option.ariaLabel,
          title: option.ariaLabel,
        };
        const label = <span lang={option.lang}>{option.label}</span>;
        if (!links) {
          return (
            <button
              key={option.value}
              {...attributes}
              type="button"
              disabled={option.disabled}
              aria-pressed={selected}
              onClick={
                onSelect &&
                (() => {
                  onSelect(option.value);
                })
              }
            >
              {label}
            </button>
          );
        }
        if (selected || option.disabled || !option.href) {
          return (
            <span
              key={option.value}
              {...(dataAttribute && { [dataAttribute]: option.value })}
              aria-current={selected || undefined}
              aria-disabled={!selected || undefined}
            >
              <span aria-hidden="true">{label}</span>
              <span className="sr-only">{option.ariaLabel ?? option.label}</span>
            </span>
          );
        }
        return (
          <a key={option.value} {...attributes} href={option.href} hrefLang={option.lang}>
            {label}
          </a>
        );
      })}
    </Group>
  );
}
