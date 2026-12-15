import '../../../styles/components/glass-input.css';
import './select.css';
import { Check, ChevronDown } from 'lucide-react';
import {
  Children,
  Fragment,
  isValidElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '../../../lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { useChoiceNavigation } from './useChoiceNavigation';

export interface SelectItemProps {
  value: string;
  children: string;
  description?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  className?: string;
  'data-example'?: string;
}

export interface SelectOption extends SelectItemProps {
  key: string;
}

type Field = {
  children: ReactNode;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  wrapperClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  trigger?: ReactElement;
  onFocus?: () => void;
  onPointerEnter?: () => void;
};

export type SelectProps = Field &
  (
    | {
        multiple?: false;
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string) => void;
      }
    | {
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onValueChange?: (value: string[]) => void;
      }
  );

function SelectIndicator() {
  return <Check size={16} aria-hidden="true" className="select-check" />;
}

function choiceIcon(icon: ReactNode) {
  return (
    icon && (
      <span className="choice-icon" aria-hidden="true">
        {icon}
      </span>
    )
  );
}

function SelectedValues({ items }: { items: SelectOption[] }) {
  return (
    <span className="choice-values">
      {items.map((item, index) => (
        <Fragment key={item.value}>
          {index > 0 && <span className="choice-separator">, </span>}
          <span className="choice-chip">
            {choiceIcon(item.icon)}
            <span>{item.children}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function SelectItem({ multiple, ...item }: SelectItemProps & { multiple?: boolean }) {
  return (
    <>
      {choiceIcon(item.icon)}
      <span className="choice-text">
        <span data-option-label>{item.children}</span>
        {item.description && <small>{item.description}</small>}
      </span>
      {item.trailing}
      {multiple ? (
        <span className="choice-mark" aria-hidden="true">
          <Check size={13} strokeWidth={3} />
        </span>
      ) : (
        <SelectIndicator />
      )}
    </>
  );
}

function itemsFrom(children: ReactNode, prefix = 'root'): SelectOption[] {
  return Children.toArray(children).flatMap((child, index): SelectOption[] => {
    const key = prefix + '-' + index;
    if (isValidElement<{ children: ReactNode }>(child) && child.type === Fragment)
      return itemsFrom(child.props.children, key);
    if (!isValidElement<SelectItemProps>(child) || child.type !== SelectItem)
      throw new Error('Expected SelectItem');
    return [{ ...child.props, key }];
  });
}

function usePanel(open: boolean) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = panel.current;
    if (!open || !menu || typeof menu.showPopover !== 'function') return;
    menu.showPopover();
    return () => {
      if (typeof menu.hidePopover === 'function' && menu.matches(':popover-open'))
        menu.hidePopover();
    };
  }, [open]);

  useLayoutEffect(() => {
    const anchor = root.current;
    const menu = panel.current;
    if (!open || !anchor || !menu) return;
    function position() {
      if (!anchor || !menu) return;
      const rect = anchor.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const menuHeight = menu.scrollHeight;
      const width = Math.min(Math.max(220, rect.width), viewportWidth - 16);
      const left = Math.max(8, Math.min(rect.left, viewportWidth - width - 8));
      const below = viewportHeight - rect.bottom - 12;
      const above = rect.top - 12;
      const up = below < Math.min(300, menuHeight) && above > below;
      menu.style.setProperty(
        '--panel-height',
        Math.min(368, Math.max(0, up ? above : below)) + 'px'
      );
      Object.assign(menu.style, {
        width: width + 'px',
        left: left + 'px',
        transformOrigin: rect.left + rect.width / 2 - left + 'px ' + (up ? 'bottom' : 'top'),
        top: up ? 'auto' : rect.bottom + 5 + 'px',
        bottom: up ? viewportHeight - rect.top + 5 + 'px' : 'auto',
      });
    }
    let frame = 0;
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          position();
        });
      }
    };
    position();
    const resize = new ResizeObserver(schedule);
    resize.observe(anchor);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { capture: true, passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, { capture: true });
    };
  }, [open]);
  return { root, panel };
}

export function Select(props: SelectProps) {
  const {
    children,
    disabled,
    multiple = false,
    placeholder = multiple ? 'Select options' : 'Select an option',
  } = props;
  const uid = useId();
  const id = props.id ?? uid;
  const listId = uid + '-list';
  const items = useMemo(() => itemsFrom(children), [children]);
  const navigation = useChoiceNavigation(props, items, uid);
  const { currentId, open, selected, text } = navigation;
  const { root, panel } = usePanel(open);
  const common = {
    id,
    disabled,
    role: 'combobox',
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-haspopup': 'listbox' as const,
    'aria-label': props['aria-label'],
    'aria-describedby': props['aria-describedby'],
    'aria-activedescendant': open ? currentId : undefined,
    onBlur: navigation.close,
    onKeyDown: navigation.keyboard,
    onFocus: props.onFocus,
  };
  const toggle = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.focus();
    if (open) navigation.close();
    else navigation.show();
  };
  const chips = multiple && selected.length > 0 ? <SelectedValues items={selected} /> : null;
  const wrapper = cn('glass-input glass-select', props.wrapperClassName);
  return (
    <div
      className="choice"
      data-choice-open={open || undefined}
      ref={root}
      onPointerEnter={props.onPointerEnter}
      onPointerDownCapture={e => {
        e.currentTarget.dataset['input'] = 'pointer';
      }}
      onKeyDownCapture={e => {
        e.currentTarget.dataset['input'] = 'keyboard';
      }}
    >
      {props.trigger ? (
        <Slot {...common} onClick={toggle}>
          {props.trigger}
        </Slot>
      ) : (
        <div className={wrapper}>
          <button {...common} type="button" className="choice-trigger" onClick={toggle}>
            {chips ?? (
              <>
                {selected.length === 1 && choiceIcon(selected[0]?.icon)}
                <span className="choice-value" data-placeholder={!text}>
                  {text || placeholder}
                </span>
              </>
            )}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      <div
        ref={panel}
        role="listbox"
        id={listId}
        className="choice-panel glass-menu-panel"
        popover="manual"
        aria-multiselectable={multiple}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-label'] ? undefined : id}
        aria-disabled={disabled}
        onMouseDown={e => {
          e.preventDefault();
        }}
      >
        {items.map(item => {
          const { key, ...option } = item;
          const isSelected = navigation.values.includes(item.value);
          return (
            <div
              key={key}
              id={navigation.optionId(item)}
              role="option"
              aria-selected={isSelected}
              aria-disabled={item.disabled}
              data-example={item['data-example']}
              data-active={item === navigation.current}
              className={cn('select-item glass-menu-item', item.className)}
              onClick={() => {
                navigation.choose(item);
              }}
            >
              <SelectItem {...option} multiple={multiple} />
            </div>
          );
        })}
        {!items.length && (
          <div className="choice-empty" role="status">
            No matches
          </div>
        )}
      </div>
    </div>
  );
}
