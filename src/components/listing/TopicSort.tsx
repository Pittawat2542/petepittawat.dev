import { useEffect, useState } from 'react';
import { ArrowDownAZ, ListOrdered } from 'lucide-react';
import { Select, SelectItem } from '../ui/forms/select';

export default function TopicSort() {
  const [sort, setSort] = useState('name');
  useEffect(() => {
    if (new URL(window.location.href).searchParams.get('sort') === 'count') setSort('count');
  }, []);
  useEffect(() => {
    const list = document.querySelector<HTMLUListElement>('[data-topic-directory]');
    if (!list) return;
    const items = [...list.querySelectorAll<HTMLLIElement>('li')];
    items.sort((a, b) => {
      const nameOrder = (a.dataset['name'] ?? '').localeCompare(b.dataset['name'] ?? '');
      return sort === 'count'
        ? Number(b.dataset['count']) - Number(a.dataset['count']) || nameOrder
        : nameOrder;
    });
    list.append(...items);
  }, [sort]);
  return (
    <Select id="topic-sort" value={sort} onValueChange={setSort}>
      <SelectItem value="name" icon={<ArrowDownAZ />}>
        Name
      </SelectItem>
      <SelectItem value="count" icon={<ListOrdered />}>
        Most posts
      </SelectItem>
    </Select>
  );
}
