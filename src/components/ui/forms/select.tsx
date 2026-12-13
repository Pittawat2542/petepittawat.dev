import '../../../styles/components/glass-input.css';
import './select.css';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type ReactElement,
} from 'react';
import { cn } from '../../../lib/utils';
import { Input } from './input';
import { Slot } from '@radix-ui/react-slot';

type Item = {
  value: string;
  children: string;
  description?: string;
  trailing?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean | undefined;
  className?: string;
  'data-example'?: string | undefined;
};

type Field = {
  children: ReactNode;
  id?: string;
  name?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  wrapperClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  inline?: boolean;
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

export function SelectIndicator() {
  return <Check size={16} aria-hidden="true" className="select-check" />;
}

function SelectedValues({ items }: { items: Item[] }) {
  return (
    <span className="choice-values">
      {items.map((item, index) => (
        <Fragment key={item.value}>
          {index > 0 && <span className="choice-separator">, </span>}
          <span className="choice-chip">
            {item.icon && (
              <span className="choice-icon" aria-hidden="true">
                {item.icon}
              </span>
            )}
            <span>{item.children}</span>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function SelectItem({ multiple, ...item }: Item & { multiple?: boolean }) {
  return (
    <>
      {item.icon && (
        <span className="choice-icon" aria-hidden="true">
          {item.icon}
        </span>
      )}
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

type Group = { label: string; disabled?: boolean; children: ReactNode };
type Submenu = Group & { icon?: ReactNode };

export function SelectItemGroup({ label, disabled, children }: Group) {
  return (
    <div role="group" aria-label={label} aria-disabled={disabled}>
      <div className="choice-heading" aria-hidden="true">
        {label}
      </div>
      {children}
    </div>
  );
}

type Row = Item & { key: string; group: Group | undefined; submenu?: Row[] };

// Classify the composed children once for pointer, keyboard and native form rendering.
function itemsFrom(children: ReactNode, prefix = 'root', group?: Group, disabled = false): Row[] {
  return Children.toArray(children).flatMap((child, index): Row[] => {
    const key = prefix + '-' + index;
    if (isValidElement<{ children: ReactNode }>(child) && child.type === Fragment)
      return itemsFrom(child.props.children, key, group, disabled);
    if (isValidElement<Group>(child) && child.type === SelectItemGroup)
      return itemsFrom(child.props.children, key, child.props, disabled || child.props.disabled);
    if (isValidElement<Submenu>(child) && child.type === Select && 'label' in child.props) {
      const nested = child.props;
      return [
        {
          key,
          group,
          children: nested.label,
          icon: nested.icon,
          value: key,
          disabled: disabled || nested.disabled,
          submenu: itemsFrom(nested.children, key, undefined, disabled || nested.disabled),
        },
      ];
    }
    if (!isValidElement<Item>(child) || child.type !== SelectItem)
      throw new Error('Expected SelectItem, SelectItemGroup or a nested Select with a label');
    return [{ ...child.props, key, group, disabled: disabled || child.props.disabled }];
  });
}

function leaves(rows: Row[]): Row[] {
  return rows.flatMap(row => (row.submenu ? leaves(row.submenu) : [row]));
}

// Preserve source order when grouped and ungrouped options are mixed.
function sections(rows: Row[]) {
  const result: { group: Group | undefined; items: Row[] }[] = [];
  for (const row of rows) {
    const previous = result.at(-1);
    if (previous && previous.group === row.group) previous.items.push(row);
    else result.push({ group: row.group, items: [row] });
  }
  return result;
}

function usePanel(open: boolean, branchKey?: string) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = panel.current;
    if (!open || !menu) return;
    menu.showPopover();
    return () => {
      if (menu.matches(':popover-open')) menu.hidePopover();
    };
  }, [open]);

  useLayoutEffect(() => {
    const anchor = root.current;
    const menu = panel.current;
    if (!open || !anchor || !menu) return;
    function position() {
      if (!anchor || !menu) return;
      const rect = anchor.getBoundingClientRect();
      const width = Math.min(Math.max(220, rect.width), window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const rightSpace = window.innerWidth - left - width - 12;
      const leftSpace = left - 12;
      const split = Math.max(leftSpace, rightSpace) >= 220;
      const flip = rightSpace < Math.min(width, 300) && leftSpace > rightSpace;
      menu.dataset['split'] = String(split);
      menu.dataset['flip'] = String(flip);
      menu.style.width = width + 'px';
      const below = window.innerHeight - rect.bottom - 12;
      const above = rect.top - 12;
      const first = menu.querySelector<HTMLElement>('.choice-level');
      const up = below < Math.min(300, first?.scrollHeight ?? menu.scrollHeight) && above > below;
      menu.style.setProperty(
        '--panel-height',
        Math.min(368, Math.max(0, up ? above : below)) + 'px'
      );
      Object.assign(menu.style, {
        left: left + 'px',
        transformOrigin: rect.left + rect.width / 2 - left + 'px ' + (up ? 'bottom' : 'top'),
        top: up ? 'auto' : rect.bottom + 5 + 'px',
        bottom: up ? window.innerHeight - rect.top + 5 + 'px' : 'auto',
      });
      if (!split || !branchKey || !first) return;
      const row = first.querySelector<HTMLElement>('[aria-expanded=true]');
      const flyout = menu.querySelector<HTMLElement>('.choice-level[role=group]');
      if (!row || !flyout) return;
      flyout.style.setProperty(
        '--flyout-width',
        Math.min(width, 300, flip ? leftSpace : rightSpace) + 'px'
      );
      const top = menu.offsetTop;
      const offset = row.offsetTop - first.scrollTop - menu.clientTop;
      const limit = window.innerHeight - top - flyout.offsetHeight - 8;
      flyout.style.top = Math.max(8 - top, Math.min(offset, limit)) + 'px';
    }
    position();
    const resize = new ResizeObserver(position);
    resize.observe(anchor);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      resize.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open, branchKey]);
  return { root, panel };
}

export function Combobox(props: SelectProps) {
  return <ChoiceField {...props} searchable />;
}

function ChoiceField(props: SelectProps & { searchable?: boolean }) {
  const {
    children,
    disabled,
    required,
    name,
    multiple = false,
    searchable = false,
    inline = false,
    placeholder = multiple ? 'Select options' : 'Select an option',
  } = props;
  const uid = useId();
  const id = props.id ?? uid;
  const listId = inline ? id : uid + '-list';
  const rows = itemsFrom(children);
  const items = leaves(rows);
  const [path, setPath] = useState<string[]>([]);
  const tree = rows.some(row => row.submenu);
  const levels = [rows];
  const branches: Row[] = [];
  for (const key of path) {
    const branch = levels.at(-1)?.find(row => row.key === key);
    if (!branch?.submenu) break;
    levels.push(branch.submenu);
    branches.push(branch);
  }
  const branch = branches.at(-1);
  const parent = levels.at(-2);
  const level = branch?.submenu ?? rows;
  const [local, setLocal] = useState(props.defaultValue);
  const value = props.value ?? local;
  const values = Array.isArray(value) ? value : value === undefined ? [] : [value];
  const selected = items.filter(item => values.includes(item.value));
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const open = expanded && !disabled;
  const { root, panel } = usePanel(open && !inline, branch?.key);
  const proxy = useRef<HTMLSelectElement>(null);
  const typed = useRef({ at: 0, text: '' });
  function filtered(search: string) {
    const term = search.trim().toLowerCase();
    return term
      ? items.filter(item =>
          [item.children, item.description, item.group?.label]
            .join(' ')
            .toLowerCase()
            .includes(term)
        )
      : items;
  }
  const matches = query.trim() ? filtered(query) : level;
  const enabled = matches.filter(item => !item.disabled);
  const current = enabled.find(item => item.key === active);
  const optionId = (item: Row) => uid + '-option-' + item.key;
  const currentId = current ? optionId(current) : undefined;
  const text = selected.map(item => item.children).join(', ');
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
  }, []);
  useEffect(() => cancelHover, [cancelHover]);
  const close = useCallback(() => {
    cancelHover();
    typed.current = { at: 0, text: '' };
    setPath([]);
    setExpanded(false);
    setQuery('');
    setActive(undefined);
  }, [cancelHover]);
  function show() {
    setExpanded(true);
    setActive(undefined);
  }
  function back(keyboard = false) {
    cancelHover();
    if (!branch) return;
    setPath(path.slice(0, -1));
    setActive(keyboard ? branch.key : undefined);
  }
  function choose(item: Row, fromParent = false, keyboard = false) {
    cancelHover();
    if (disabled || item.disabled) return;
    const base = fromParent ? path.slice(0, -1) : path;
    if (item.submenu) {
      if (item === branch) {
        back();
        return;
      }
      setPath([...base, item.key]);
      setActive(undefined);
      return;
    }
    if (fromParent) setPath(base);
    setInvalid(false);
    if (props.multiple) {
      const next = values.includes(item.value)
        ? values.filter(v => v !== item.value)
        : [...values, item.value];
      setLocal(next);
      props.onValueChange?.(next);
      setQuery('');
      setActive(keyboard ? item.key : undefined);
    } else {
      setLocal(item.value);
      props.onValueChange?.(item.value);
      if (!inline) close();
      else setActive(keyboard ? item.key : undefined);
    }
  }
  useEffect(() => {
    const form = proxy.current?.form;
    if (!form) return;
    function reset() {
      setLocal(props.defaultValue);
      setInvalid(false);
      close();
    }
    form.addEventListener('reset', reset);
    return () => {
      form.removeEventListener('reset', reset);
    };
  }, [props.defaultValue, close]);
  useLayoutEffect(() => {
    if (currentId && (inline || open))
      document.getElementById(currentId)?.scrollIntoView({ block: 'nearest' });
  }, [open, inline, currentId]);

  function keyboard(e: KeyboardEvent<HTMLElement>) {
    if (e.nativeEvent.isComposing || e.metaKey || e.ctrlKey || disabled) return;
    cancelHover();
    const { key } = e;
    if (key === 'Tab') {
      close();
      return;
    }
    if ((key === 'Escape' || (key === 'ArrowLeft' && !searchable)) && branch) {
      back(true);
    } else if (key === 'ArrowRight' && !searchable && current?.submenu) {
      choose(current);
    } else if (key === 'Escape' && open) {
      close();
    } else if (key === 'Enter' || (!searchable && key === ' ')) {
      if (!open && !inline) show();
      else {
        const target = current ?? (searchable && query.trim() ? enabled[0] : undefined);
        if (target) choose(target, false, true);
      }
    } else if (
      key === 'ArrowDown' ||
      key === 'ArrowUp' ||
      (!searchable && (key === 'Home' || key === 'End'))
    ) {
      if (!enabled.length) {
        e.preventDefault();
        return;
      }
      const index = current
        ? enabled.indexOf(current)
        : inline
          ? enabled.findIndex(row => values.includes(row.value))
          : -1;
      const next =
        key === 'Home'
          ? 0
          : key === 'End'
            ? enabled.length - 1
            : key === 'ArrowDown'
              ? (index + 1) % enabled.length
              : index <= 0
                ? enabled.length - 1
                : index - 1;
      if (!open && !inline) setExpanded(true);
      setActive(enabled[next]?.key);
    } else if (!searchable && key.length === 1 && !e.altKey) {
      const now = Date.now();
      typed.current = {
        at: now,
        text: (now - typed.current.at > 700 ? '' : typed.current.text) + key.toLowerCase(),
      };
      const item = enabled.find(option =>
        option.children.toLowerCase().startsWith(typed.current.text)
      );
      if (item) {
        setExpanded(true);
        setActive(item.key);
      }
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }

  function renderRows(options: Row[], fromParent = false): ReactNode {
    return sections(options).map(({ group, items: entries }) => {
      const content = entries.map(item => {
        const { key, ...option } = item;
        const selected = item.submenu
          ? leaves(item.submenu).some(leaf => values.includes(leaf.value))
          : values.includes(item.value);
        return (
          <div
            key={key}
            id={optionId(item)}
            role={tree ? 'treeitem' : 'option'}
            aria-level={tree ? branches.length + (fromParent ? 0 : 1) : undefined}
            aria-expanded={item.submenu ? item === branch : undefined}
            aria-controls={item === branch ? uid + '-submenu' : undefined}
            aria-selected={item.submenu ? undefined : selected}
            aria-disabled={item.disabled}
            data-example={item['data-example']}
            data-active={item === current}
            className={cn('select-item glass-menu-item', item.className)}
            onPointerEnter={event => {
              if (event.pointerType !== 'mouse' || panel.current?.dataset['split'] !== 'true')
                return;
              if (item.disabled || item === branch || (!fromParent && !item.submenu)) return;
              // Allow diagonal movement into the flyout before switching branches.
              hoverTimer.current = window.setTimeout(() => {
                if (item.submenu) choose(item, fromParent);
                else back();
              }, 150);
            }}
            onPointerLeave={cancelHover}
            onClick={() => {
              if (item === branch && panel.current?.dataset['split'] === 'true') return;
              if (inline) panel.current?.focus();
              choose(item, fromParent);
            }}
          >
            {item.submenu ? (
              <>
                {item.icon && (
                  <span className="choice-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="choice-text">{item.children}</span>
                {selected && <SelectIndicator />}
                <ChevronRight size={16} aria-hidden="true" />
              </>
            ) : (
              <SelectItem {...option} multiple={multiple} />
            )}
          </div>
        );
      });
      return group ? (
        <SelectItemGroup key={entries[0]?.key} {...group}>
          {content}
        </SelectItemGroup>
      ) : (
        content
      );
    });
  }
  const common = {
    id,
    disabled,
    role: 'combobox',
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-haspopup': tree ? ('tree' as const) : ('listbox' as const),
    'aria-label': props['aria-label'],
    'aria-describedby': props['aria-describedby'],
    'aria-required': required,
    'aria-invalid': invalid || undefined,
    'aria-activedescendant': open ? currentId : undefined,
    onBlur: close,
    onKeyDown: keyboard,
    onFocus: props.onFocus,
  };
  const toggle = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.focus();
    if (open) close();
    else show();
  };
  const chips = multiple && selected.length > 0 ? <SelectedValues items={selected} /> : null;
  const wrapper = cn('glass-input glass-select', props.wrapperClassName);
  return (
    <div
      className="choice"
      ref={root}
      onPointerEnter={props.onPointerEnter}
      onPointerDownCapture={e => {
        e.currentTarget.dataset['input'] = 'pointer';
      }}
      onKeyDownCapture={e => {
        e.currentTarget.dataset['input'] = 'keyboard';
      }}
    >
      {!inline &&
        (searchable ? (
          <Input
            {...common}
            onFocus={event => {
              event.currentTarget.select();
              props.onFocus?.();
            }}
            autoComplete="off"
            aria-autocomplete="list"
            wrapperClassName={cn('choice-search', props.wrapperClassName)}
            leadingIcon={
              !open && chips ? (
                <span className="choice-summary" aria-hidden="true">
                  {chips}
                </span>
              ) : (
                <Search aria-hidden="true" />
              )
            }
            value={open ? query : text}
            placeholder={open && text ? text : placeholder}
            onClick={() => {
              if (!open) show();
            }}
            onChange={e => {
              const next = e.target.value;
              setPath([]);
              setQuery(next);
              setExpanded(true);
              setActive(undefined);
            }}
          />
        ) : props.trigger ? (
          <Slot {...common} onClick={toggle}>
            {props.trigger}
          </Slot>
        ) : (
          <div className={wrapper}>
            <button {...common} type="button" className="choice-trigger" onClick={toggle}>
              {chips ?? (
                <>
                  {selected.length === 1 && selected[0]?.icon && (
                    <span className="choice-icon" aria-hidden="true">
                      {selected[0].icon}
                    </span>
                  )}
                  <span className="choice-value" data-placeholder={!text}>
                    {text || placeholder}
                  </span>
                </>
              )}
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      <div
        ref={panel}
        role={tree ? 'tree' : 'listbox'}
        id={listId}
        className="choice-panel glass-menu-panel"
        popover={inline ? undefined : 'manual'}
        aria-multiselectable={multiple}
        aria-label={props['aria-label']}
        aria-labelledby={inline || props['aria-label'] ? undefined : id}
        aria-activedescendant={inline ? currentId : undefined}
        aria-disabled={disabled}
        tabIndex={inline && !disabled ? 0 : undefined}
        onFocus={
          inline
            ? () => {
                props.onFocus?.();
                show();
              }
            : undefined
        }
        onBlur={inline ? close : undefined}
        onKeyDown={inline ? keyboard : undefined}
        onMouseDown={e => {
          if (!inline) e.preventDefault();
        }}
      >
        {parent && (
          <div className="choice-level choice-parent" key={branches.at(-2)?.key ?? 'root'}>
            {renderRows(parent, true)}
          </div>
        )}
        <div
          className="choice-level"
          id={branch ? uid + '-submenu' : undefined}
          key={branch?.key ?? 'root'}
          role={branch ? 'group' : undefined}
          aria-label={branch?.children}
        >
          {branch && (
            <button
              type="button"
              className="choice-back"
              data-deep={branches.length > 1}
              aria-label={'Back from ' + branch.children}
              tabIndex={-1}
              onClick={() => {
                back();
              }}
            >
              <ChevronLeft size={16} aria-hidden="true" /> {branch.children}
            </button>
          )}
          {renderRows(matches)}
        </div>
        {!matches.length && (
          <div className="choice-empty" role="status">
            No matches
          </div>
        )}
      </div>
      {/* The native control handles required validation and repeated form values. */}
      {(name !== undefined || required) && (
        <select
          ref={proxy}
          hidden
          aria-hidden="true"
          tabIndex={-1}
          name={name}
          disabled={disabled}
          required={required}
          multiple={multiple}
          value={multiple ? values : (values[0] ?? '')}
          onChange={() => {}}
          onInvalid={e => {
            e.preventDefault();
            setInvalid(true);
            document.getElementById(id)?.focus();
          }}
        >
          {!multiple && !items.some(item => item.value === '') && <option value="" />}
          {sections(items).map(({ group, items: options }) => {
            const native = options.map(item => (
              <option key={item.key} disabled={item.disabled} value={item.value}>
                {item.children}
              </option>
            ));
            return group ? (
              <optgroup key={options[0]?.key} label={group.label} disabled={group.disabled}>
                {native}
              </optgroup>
            ) : (
              native
            );
          })}
        </select>
      )}
    </div>
  );
}

export function Select(props: SelectProps | Submenu) {
  if ('label' in props)
    return <ChoiceField {...props} aria-label={props.label} placeholder={props.label} />;
  return <ChoiceField {...props} />;
}
