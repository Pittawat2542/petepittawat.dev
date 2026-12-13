import type { CSSProperties, ReactNode } from 'react';
export const title = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
export function Matrix<R extends string, C extends string>({
  rows,
  columns,
  children,
}: {
  rows: readonly R[];
  columns: readonly C[];
  children: (row: R, column: C) => ReactNode;
}) {
  return (
    <div className="sample" style={{ '--columns': columns.length } as CSSProperties}>
      <div className="state-row">
        <b>Variant</b>
        {columns.map(column => (
          <div className="state-cell" key={column}>
            {title(column)}
          </div>
        ))}
      </div>
      {rows.map(row => (
        <div key={row} className="state-row">
          <b>{title(row)}</b>
          {columns.map(column => (
            <div
              key={column}
              className="state-cell"
              role="group"
              aria-label={title(row) + ', ' + title(column)}
            >
              <small aria-hidden="true">{title(column)}</small>
              {children(row, column)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Picker<T extends string>({
  label,
  options,
  selected,
  change,
}: {
  label: string;
  options: readonly T[];
  selected: T;
  change: (value: T) => void;
}) {
  return (
    <div className="size-picker" role="group" aria-label={label}>
      {options.map(value => (
        <button
          key={value}
          aria-pressed={selected === value}
          onClick={() => {
            change(value);
          }}
        >
          {title(value)}
        </button>
      ))}
    </div>
  );
}
