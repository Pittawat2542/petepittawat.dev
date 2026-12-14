import type { ReactNode } from 'react';
export type Item = {
  value: string;
  children: string;
  description?: string;
  trailing?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean | undefined;
  className?: string;
  'data-example'?: string | undefined;
};

export type Group = { label: string; disabled?: boolean; children: ReactNode };
export type Submenu = Group & { icon?: ReactNode };

export type Row = Item & { key: string; group: Group | undefined; submenu?: Row[] };

export function leaves(rows: Row[]): Row[] {
  return rows.flatMap(row => (row.submenu ? leaves(row.submenu) : [row]));
}

// Preserve source order when grouped and ungrouped options are mixed.
export function sections(rows: Row[]) {
  const result: { group: Group | undefined; items: Row[] }[] = [];
  for (const row of rows) {
    const previous = result.at(-1);
    if (previous && previous.group === row.group) previous.items.push(row);
    else result.push({ group: row.group, items: [row] });
  }
  return result;
}

export function choiceLevel(rows: Row[], path: string[]) {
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
  return { tree, branches, branch, parent, level };
}
