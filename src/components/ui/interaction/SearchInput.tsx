import { Tooltip } from '@/components/ui/core/tooltip';
import { Button } from '@/components/ui/navigation/Button';
import { Input, type InputProps } from '@/components/ui/forms/input';

import { Search, X, Tag } from 'lucide-react';
import { memo, type FC, type ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/utils';

export type SearchFieldProps = Pick<
  ComponentPropsWithRef<'input'>,
  | 'role'
  | 'aria-haspopup'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-activedescendant'
  | 'onKeyDown'
  | 'ref'
>;

type SearchInputProps = (
  | { staticControls: true; onChange?: never }
  | { staticControls?: false; onChange: (value: string) => void }
) & {
  readonly fieldProps?: SearchFieldProps;
  readonly value: string;

  readonly placeholder?: string;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly size?: InputProps['fieldSize'];
};

const SearchInputComponent: FC<SearchInputProps> = ({
  value,
  fieldProps,
  staticControls = false,
  onChange,
  placeholder = 'Search…',
  ariaLabel = 'Search',
  className,
  size = 'md',
}) => {
  const isTag = value.startsWith('#');
  const Icon = isTag ? Tag : Search;
  const clearButton = (
    <Button
      type="button"
      variant="subtle"
      size="sm"
      onClick={event => {
        event.currentTarget.closest('.glass-input')?.querySelector('input')?.focus();
        onChange?.('');
      }}
      data-clear-query={staticControls ? '' : undefined}
      hidden={!value}
      className="z-10"
      aria-label="Clear search"
      title={staticControls ? 'Clear search' : undefined}
    >
      <X size={16} aria-hidden="true" />
    </Button>
  );
  return (
    <Input
      {...fieldProps}
      type="search"
      fieldSize={size}
      wrapperClassName={cn('search-field', className)}
      value={value}
      onChange={event => {
        onChange?.(event.target.value);
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      title={ariaLabel}
      leadingIcon={<Icon aria-hidden="true" />}
      trailingAction={
        staticControls
          ? clearButton
          : value && (
              <Tooltip content="Clear search" side="bottom">
                {clearButton}
              </Tooltip>
            )
      }
    />
  );
};

export const SearchInput = memo(SearchInputComponent);
SearchInput.displayName = 'SearchInput';
export default SearchInput;
