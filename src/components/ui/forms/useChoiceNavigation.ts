import { useState, useRef, useCallback, useLayoutEffect, type KeyboardEvent } from 'react';
import type { SelectOption, SelectProps } from './select';

export function useChoiceNavigation(props: SelectProps, items: SelectOption[], uid: string) {
  const { disabled } = props;
  const [local, setLocal] = useState(props.defaultValue);
  const value = props.value ?? local;
  const values = Array.isArray(value) ? value : value === undefined ? [] : [value];
  const selected = items.filter(item => values.includes(item.value));
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<string>();
  const open = expanded && !disabled;

  const typed = useRef({ at: 0, text: '' });
  const enabled = items.filter(item => !item.disabled);
  const current = enabled.find(item => item.key === active);
  const optionId = (item: SelectOption) => uid + '-option-' + item.key;
  const currentId = current ? optionId(current) : undefined;
  const text = selected.map(item => item.children).join(', ');

  const close = useCallback(() => {
    typed.current = { at: 0, text: '' };
    setExpanded(false);
    setActive(undefined);
  }, []);

  function show() {
    setExpanded(true);
    setActive(undefined);
  }

  function choose(item: SelectOption, keyboard = false) {
    if (disabled || item.disabled) return;
    if (props.multiple) {
      const next = values.includes(item.value)
        ? values.filter(v => v !== item.value)
        : [...values, item.value];
      setLocal(next);
      props.onValueChange?.(next);
      setActive(keyboard ? item.key : undefined);
    } else {
      setLocal(item.value);
      props.onValueChange?.(item.value);
      close();
    }
  }

  useLayoutEffect(() => {
    if (currentId && open) document.getElementById(currentId)?.scrollIntoView({ block: 'nearest' });
  }, [open, currentId]);

  function keyboard(e: KeyboardEvent<HTMLElement>) {
    if (e.nativeEvent.isComposing || e.metaKey || e.ctrlKey || disabled) return;
    const { key } = e;
    if (key === 'Tab') {
      close();
      return;
    }
    if (key === 'Escape' && open) {
      close();
    } else if (key === 'Enter' || key === ' ') {
      if (!open) show();
      else if (current) choose(current, true);
    } else if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      if (!enabled.length) {
        e.preventDefault();
        return;
      }
      const index = current ? enabled.indexOf(current) : -1;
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
      if (!open) setExpanded(true);
      setActive(enabled[next]?.key);
    } else if (key.length === 1 && !e.altKey) {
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

  return {
    values,
    selected,
    open,
    current,
    optionId,
    currentId,
    text,
    close,
    show,
    choose,
    keyboard,
  };
}
