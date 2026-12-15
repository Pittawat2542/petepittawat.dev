import { allFieldLabel, filterLabel } from '@/lib/listing';
import { Select, SelectItem } from '@/components/ui/forms/select';

interface Props {
  field: string;
  values?: string[];
  value: string | string[];
  onChange?: (value: string | string[]) => void;
}

export default function ArchiveSelect({ field, values = [], value, onChange }: Props) {
  const options = values.map(option => (
    <SelectItem key={option} value={option}>
      {filterLabel(field, option)}
    </SelectItem>
  ));
  const props = {
    id: 'listing-' + field,
    'aria-label': 'Filter by ' + field,
    onValueChange: onChange ?? (() => {}),
  };
  const all = allFieldLabel(field);
  return Array.isArray(value) ? (
    <Select {...props} multiple placeholder={all} value={value}>
      {options}
    </Select>
  ) : (
    <Select {...props} value={value}>
      {[
        <SelectItem key="all" value="all">
          {all}
        </SelectItem>,
        ...options,
      ]}
    </Select>
  );
}
