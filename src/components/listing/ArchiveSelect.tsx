import { Select, SelectItem } from '@/components/ui/forms/select';

interface Props {
  field: string;
  values?: string[];
  value: string | string[];
  onChange?: (value: string | string[]) => void;
}

export default function ArchiveSelect({ field, values = [], value, onChange }: Props) {
  if (Array.isArray(value)) {
    return (
      <Select
        id={'listing-' + field}
        aria-label={'Filter by ' + field}
        multiple
        placeholder="All years"
        value={value}
        onValueChange={onChange ?? (() => {})}
      >
        {values.map(year => (
          <SelectItem key={year} value={year}>
            {year}
          </SelectItem>
        ))}
      </Select>
    );
  }
  const sort = field === 'sort';
  return (
    <Select
      id={'listing-' + field}
      aria-label={sort ? 'Sort by' : 'Filter by ' + field}
      value={value}
      onValueChange={onChange ?? (() => {})}
    >
      {sort
        ? [
            <SelectItem key="date" value="newest">
              Date
            </SelectItem>,
            <SelectItem key="title" value="title-az">
              Title
            </SelectItem>,
          ]
        : [
            <SelectItem key="all" value="all">
              {'All ' + field + 's'}
            </SelectItem>,
            ...values.map(option => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            )),
          ]}
    </Select>
  );
}
