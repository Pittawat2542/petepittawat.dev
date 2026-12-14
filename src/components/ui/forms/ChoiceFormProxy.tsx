import { useEffect, useRef } from 'react';
import { sections, type Row } from './choiceTree';
export function ChoiceFormProxy({
  name,
  disabled,
  required,
  multiple,
  values,
  items,
  id,
  onReset,
  onInvalid,
}: {
  name: string | undefined;
  disabled: boolean | undefined;
  required: boolean | undefined;
  multiple: boolean;
  values: string[];
  items: Row[];
  id: string;
  onReset: () => void;
  onInvalid: () => void;
}) {
  const proxy = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const form = proxy.current?.form;
    if (!form) return;
    form.addEventListener('reset', onReset);
    return () => {
      form.removeEventListener('reset', onReset);
    };
  }, [onReset]);
  return (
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
        onInvalid();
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
  );
}
