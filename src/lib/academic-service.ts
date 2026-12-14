interface ServiceItem {
  venue: string;
  badge?: string;
  journal?: boolean;
  eventMonth?: number;
  roles: readonly string[];
  cycle?: string;
  year?: number;
  years?: readonly number[];
  url?: string;
  links?: readonly { year: number; url: string }[];
}

export interface ServiceEntry {
  badge: string;
  journal: boolean;
  eventMonth: number;
  venue: string;
  role: string;
  url: string | undefined;
  cycles: string[];
}

export const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function latestMonth(entry: ServiceEntry) {
  return Math.max(0, ...entry.cycles.map(cycle => months.indexOf(cycle) + 1)) || entry.eventMonth;
}

export function academicTimeline(items: readonly ServiceItem[]) {
  const byYear = new Map<number, ServiceEntry[]>();
  for (const item of items) {
    const years = item.years ?? (item.year ? [item.year] : []);
    const dates = item.links?.length ? item.links : years.map(year => ({ year, url: item.url }));
    const role = item.roles.join(' · ');
    for (const { year, url } of dates) {
      const entries = byYear.get(year) ?? [];
      const existing = entries.find(
        entry =>
          entry.venue === item.venue &&
          entry.role === role &&
          entry.url === url &&
          entry.journal === Boolean(item.journal)
      );
      if (existing) {
        if (item.cycle && !existing.cycles.includes(item.cycle)) {
          existing.cycles.push(item.cycle);
          existing.cycles.sort((a, b) => months.indexOf(a) - months.indexOf(b));
        }
      } else {
        entries.push({
          badge: item.badge ?? 'Service',
          journal: !!item.journal,
          eventMonth: item.eventMonth ?? 0,
          venue: item.venue,
          role,
          url,
          cycles: item.cycle ? [item.cycle] : [],
        });
      }
      byYear.set(year, entries);
    }
  }
  return [...byYear]
    .sort(([a], [b]) => b - a)
    .map(([year, entries]) => ({
      year,
      entries: entries.sort(
        (a, b) => latestMonth(b) - latestMonth(a) || a.venue.localeCompare(b.venue, 'en')
      ),
    }));
}
