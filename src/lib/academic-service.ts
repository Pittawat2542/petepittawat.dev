interface ServiceItem {
  venue: string;
  roles: readonly string[];
  cycle?: string;
  year?: number;
  years?: readonly number[];
  url?: string;
  links?: readonly { year: number; url: string }[];
}

interface Entry {
  venue: string;
  role: string;
  url: string | undefined;
  cycles: string[];
}

export function academicTimeline(items: readonly ServiceItem[]) {
  const byYear = new Map<number, Entry[]>();
  for (const item of items) {
    const years = item.years ?? (item.year ? [item.year] : []);
    const dates = item.links?.length ? item.links : years.map(year => ({ year, url: item.url }));
    const role = item.roles.join(' · ');
    for (const { year, url } of dates) {
      const entries = byYear.get(year) ?? [];
      const existing = entries.find(
        entry => entry.venue === item.venue && entry.role === role && entry.url === url
      );
      if (existing) {
        if (item.cycle && !existing.cycles.includes(item.cycle)) existing.cycles.push(item.cycle);
      } else {
        entries.push({ venue: item.venue, role, url, cycles: item.cycle ? [item.cycle] : [] });
      }
      byYear.set(year, entries);
    }
  }
  return [...byYear]
    .sort(([a], [b]) => b - a)
    .map(([year, entries]) => ({
      year,
      entries: entries.sort((a, b) => a.venue.localeCompare(b.venue, 'en')),
    }));
}
