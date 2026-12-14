import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useLayoutEffect,
  type KeyboardEvent,
} from 'react';
import { choiceLevel, type Row } from './choiceTree';
import type { SelectProps } from './select';
export function useChoiceNavigation(
  props: SelectProps & { searchable?: boolean },
  rows: Row[],
  items: Row[],
  uid: string
) {
  const { disabled, inline = false, searchable = false } = props;
  const [path, setPath] = useState<string[]>([]);
  const { tree, branches, branch, parent, level } = choiceLevel(rows, path);
  const [local, setLocal] = useState(props.defaultValue);
  const value = props.value ?? local;
  const values = Array.isArray(value) ? value : value === undefined ? [] : [value];
  const selected = items.filter(item => values.includes(item.value));
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const open = expanded && !disabled;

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
  function search(next: string) {
    setPath([]);
    setQuery(next);
    show();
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

  const reset = useCallback(() => {
    setLocal(props.defaultValue);
    setInvalid(false);
    close();
  }, [props.defaultValue, close]);
  const invalidate = () => {
    setInvalid(true);
  };
  return {
    tree,
    branches,
    branch,
    parent,
    values,
    selected,
    query,
    invalid,
    open,
    matches,
    current,
    optionId,
    currentId,
    text,
    hoverTimer,
    cancelHover,
    close,
    show,
    back,
    choose,
    keyboard,
    search,
    reset,
    invalidate,
  };
}
