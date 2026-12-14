import { ChoicePreview } from './ChoicePreview';
export { SelectGroupExamples, SelectItemStates } from './ChoicePreview';
import { useId, useRef, useState, type ComponentPropsWithRef, type CSSProperties } from 'react';
import { AtSign, CircleAlert, CircleCheck, Mail, Search, Tag, X } from 'lucide-react';
import { Input, type InputProps } from '../../../../src/components/ui/forms/input';
import { Textarea } from '../../../../src/components/ui/forms/textarea';
import { Switch } from '../../../../src/components/ui/forms/switch';
import { Label } from '../../../../src/components/ui/forms/label';
import type { Library } from '../state';

const inputModes = [
  ['default', 'Default'],
  ['icons', 'With icons'],
  ['search', 'Search'],
  ['tag', 'Search by tag'],
];
const sizes = ['Small', 'Default', 'Large'];
const fields = ['Rest', 'Hover', 'Focus', 'Filled', 'Read only', 'Disabled'];
const forms = {
  Input: {
    variants: ['Leading', 'Trailing', 'Both'],
    states: [...fields, 'Valid', 'Invalid'],
    note: 'Edit the email address to try validation.',
  },
  Textarea: {
    variants: ['Fixed', 'Auto-grow', 'Limited'],
    states: [...fields, 'At limit'],
    note: 'Add lines to try automatic growth. The limited field stops at 280 characters.',
  },
  Label: {
    variants: ['Optional', 'Required'],
    states: [...fields, 'Invalid'],
    note: 'Click a label to focus its field. Clear a required field and leave it to see validation.',
  },
  Select: {
    variants: ['Default', 'Required', 'Multiple'],
    states: ['Rest', 'Hover', 'Focus', 'Filled', 'Disabled'],
    note: 'Use the arrow keys and Enter to choose. Multiple keeps the panel open so you can toggle more topics. Press Escape to close.',
  },
  Combobox: {
    variants: ['Default', 'Required', 'Multiple'],
    states: ['Rest', 'Hover', 'Focus', 'Filled', 'Disabled'],
    note: 'Search by topic or description. Use the arrow keys and Enter to choose a result. Escape dismisses the list.',
  },
  Switch: {
    variants: ['Off', 'On'],
    states: ['Rest', 'Hover', 'Focus', 'Pressed', 'Disabled'],
    note: 'Drag the thumb, click the switch or press Space while focused.',
  },
};
type Name = keyof typeof forms;
export function isFormPreview(name: string): name is Name {
  return Object.hasOwn(forms, name);
}

function Toggle({ initial, disabled, old }: { initial: boolean; disabled: boolean; old: boolean }) {
  const [on, setOn] = useState(initial);
  const label = initial ? 'Email notifications' : 'Push notifications';
  if (!old) return <Switch aria-label={label} defaultChecked={initial} disabled={disabled} />;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={'switch' + (on ? ' on' : '')}
      onClick={() => {
        setOn(!on);
      }}
    />
  );
}

type FieldProps = {
  name: Name;
  variant: string;
  state?: string;
  fieldSize?: InputProps['fieldSize'];
  old?: boolean;
};
function Field(props: FieldProps) {
  return props.name === 'Select' || props.name === 'Combobox' ? (
    <ChoicePreview {...props} />
  ) : (
    <TextField {...props} />
  );
}
function TextField({ name, variant, fieldSize, state = 'Rest', old = false }: FieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const search = variant === 'Search';
  const email = name === 'Input' && !search;
  const area = name === 'Textarea';
  const required = variant === 'Required';
  const limited = variant === 'Limited';
  const disabled = state === 'Disabled';
  const readOnly = state === 'Read only';
  const [value, setValue] = useState(() => {
    if (state === 'Tag') return '#design';
    if (state === 'Invalid') return email ? 'pete@' : '';
    if (state === 'At limit') return 'A note. '.repeat(35);
    if (!['Filled', 'Valid', 'Read only', 'Disabled'].includes(state)) return '';
    if (email) return 'pete@example.com';
    if (search) return 'Design';
    return area ? 'Thanks for sharing!' : 'Pete';
  });
  const [touched, setTouched] = useState(state === 'Invalid' || state === 'Valid');
  const [invalidEmail, setInvalidEmail] = useState(state === 'Invalid');
  const invalid = !old && (email ? invalidEmail : required && touched && !value);
  const valid = email && !old && touched && value && !invalid;
  const feedback = invalid
    ? email
      ? 'Enter a valid email address'
      : 'Name is required'
    : valid
      ? 'Valid email address'
      : '';
  const title = email ? 'Email' : area ? 'Message' : 'Name';
  const clear = () => {
    setValue('');
    input.current?.focus();
  };
  const props = {
    id,
    disabled,
    readOnly,
    required,
    value,
    'aria-invalid': invalid,
    'aria-describedby': feedback ? id + '-hint' : undefined,
  };
  const QueryIcon = value.startsWith('#') ? Tag : Search;
  const leading = search ? (
    <QueryIcon aria-hidden="true" />
  ) : (
    email && ['Leading', 'Both'].includes(variant) && <Mail aria-hidden="true" />
  );
  const trailing =
    email &&
    ['Trailing', 'Both'].includes(variant) &&
    (invalid ? (
      <CircleAlert aria-hidden="true" className="error" />
    ) : valid ? (
      <CircleCheck aria-hidden="true" className="valid" />
    ) : (
      <AtSign aria-hidden="true" />
    ));
  const action =
    search &&
    (value
      ? !readOnly &&
        !disabled && (
          <button type="button" aria-label="Clear search" onClick={clear}>
            <X />
          </button>
        )
      : !old && <kbd>⌘ K</kbd>);
  const inputProps = {
    ...props,
    ref: input,
    type: email ? 'email' : search ? 'search' : 'text',
    'aria-label': search ? 'Search articles' : old && email ? title : undefined,
    placeholder: email ? 'pete@example.com' : search ? 'Search articles…' : 'Your name',
    onBlur: () => {
      setTouched(true);
    },
    onKeyDown: e => {
      if (search && !readOnly && e.key === 'Escape') clear();
    },
    onChange: e => {
      setValue(e.target.value);
      if (email) {
        setTouched(true);
        setInvalidEmail(!e.target.validity.valid);
      }
    },
  } satisfies ComponentPropsWithRef<'input'>;
  return (
    <div className="demo-field" data-variant={variant}>
      {(!search || readOnly) && !(old && (email || area)) && (
        <Label htmlFor={id} required={required} readOnly={readOnly}>
          {search ? 'Search articles' : title}
        </Label>
      )}
      {old ? (
        <div
          className="field"
          onClick={event => {
            if (event.target === event.currentTarget) document.getElementById(id)?.focus();
          }}
        >
          {leading}
          {area ? (
            <textarea
              {...props}
              aria-label={title}
              placeholder="Write a note…"
              rows={3}
              onChange={e => {
                setValue(e.target.value);
              }}
            />
          ) : (
            <input {...inputProps} />
          )}
          {trailing}
          {action}
        </div>
      ) : area ? (
        <Textarea
          {...props}
          wrapperClassName="field"
          placeholder="Write a note…"
          autoGrow={variant === 'Auto-grow'}
          maxLength={limited ? 280 : undefined}
          onChange={e => {
            setValue(e.target.value);
          }}
        />
      ) : (
        <Input
          {...inputProps}
          fieldSize={fieldSize}
          wrapperClassName="field"
          leadingIcon={leading}
          trailingIcon={trailing}
          trailingAction={action}
        />
      )}
      {feedback && (
        <span id={id + '-hint'} className={invalid ? 'error' : 'valid'}>
          {feedback}
        </span>
      )}
    </div>
  );
}

export function FormPreview({
  name,
  library,
  detail,
}: {
  name: Name;
  library: Library;
  detail: boolean;
}) {
  const input = name === 'Input';
  const mode = inputModes.find(([key]) => key === library.params.get('input'))?.[0] ?? 'default';
  const search = input && (mode === 'search' || mode === 'tag');
  const { variants, states, note } = forms[name];
  const [icons, setIcons] = useState('Both');
  const [revision, reset] = useState(0);
  const toggle = name === 'Switch';
  const fieldVariant = search ? 'Search' : mode === 'icons' ? icons : 'Plain';
  const before = name === 'Textarea' ? 'Auto-grow' : 'Default';
  const redesign = name === 'Textarea' ? 'Limited' : 'Required';
  const columns = input ? sizes : variants;
  const initial = search ? (mode === 'tag' ? 'Tag' : 'Rest') : 'Valid';
  return (
    <div id={detail ? 'comparison' : undefined} inert={!detail} className="stages form-preview">
      {detail && input && (
        <div className="input-modes">
          <div className="size-picker" role="group" aria-label="Input variant">
            {inputModes.map(([key, label]) => (
              <button
                key={key}
                aria-pressed={mode === key}
                onClick={() => {
                  library.update('input', key === 'default' ? '' : key);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {['current', 'new'].map(version => {
        const old = version === 'current';
        return (
          <div
            className={'stage ' + version}
            key={version + mode + revision}
            role="group"
            aria-label={old ? 'Before' : 'Redesign'}
          >
            <div className={'sample ' + (old ? '' : 'variants')}>
              {toggle ? (
                <div className="switches row">
                  <Toggle old={old} initial disabled={false} />
                  <Toggle old={old} initial={false} disabled={false} />
                </div>
              ) : (
                <Field
                  name={name}
                  old={old}
                  variant={input ? fieldVariant : old ? before : redesign}
                  state={input && (search || !old) ? initial : 'Rest'}
                />
              )}
            </div>
          </div>
        );
      })}
      {detail && (
        <div className="extra">
          <section className="state-sheet new">
            <div className="state-heading">
              <h3>{name} states · Approved</h3>
              {input && mode === 'icons' && (
                <div className="size-picker" role="group" aria-label="Icons">
                  {variants.map(option => (
                    <button
                      key={option}
                      aria-pressed={option === fieldVariant}
                      onClick={() => {
                        setIcons(option);
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
              <button
                className="reset-demo"
                onClick={() => {
                  reset(revision + 1);
                  setIcons('Both');
                }}
              >
                Reset
              </button>
            </div>
            <div
              className="sample"
              key={mode + revision}
              style={{ '--columns': columns.length } as CSSProperties}
            >
              <div className="state-row">
                <b>State</b>
                {columns.map(column => (
                  <div className="state-cell" key={column}>
                    {column}
                  </div>
                ))}
              </div>
              {(search ? [...fields, 'Tag'] : states).map(state => (
                <div className="state-row" key={state}>
                  <b>{state}</b>
                  {columns.map(column => (
                    <div
                      key={column}
                      className="state-cell"
                      data-preview={state}
                      data-size={input ? column : undefined}
                      role="group"
                      aria-label={column + ', ' + state}
                    >
                      <small aria-hidden="true">{column}</small>
                      {(state === 'At limit' && column !== 'Limited') ||
                      (state === 'Invalid' && name === 'Label' && column !== 'Required') ? (
                        '—'
                      ) : toggle ? (
                        <Toggle
                          initial={column === 'On'}
                          old={false}
                          disabled={state === 'Disabled'}
                        />
                      ) : (
                        <Field
                          name={name}
                          fieldSize={column === 'Small' ? 'sm' : column === 'Large' ? 'lg' : 'md'}
                          variant={input ? fieldVariant : column}
                          state={state}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p>
              {search
                ? 'Start with # to search by tag. Press Escape or use the clear button to reset the query.'
                : note}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
