import { z } from 'astro/zod';

export const MONTH_NAMES = [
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
] as const;

export const months: readonly string[] = MONTH_NAMES;

const serviceLinkSchema = z.object({
  year: z.number().int(),
  url: z.url(),
});

export const serviceItemSchema = z.object({
  venue: z.string().min(1),
  badge: z.string().min(1).optional(),
  journal: z.boolean().optional(),
  eventMonth: z.number().int().min(1).max(12).optional(),
  roles: z.array(z.string().min(1)).min(1),
  cycle: z.enum(MONTH_NAMES).optional(),
  year: z.number().int().optional(),
  years: z.array(z.number().int()).optional(),
  url: z.url().optional(),
  links: z.array(serviceLinkSchema).optional(),
});

export const academicServicesSchema = z.object({
  sections: z.array(
    z.object({
      type: z.enum(['conferences', 'journals']),
      label: z.string().min(1),
      items: z.array(serviceItemSchema),
    })
  ),
});

export type ServiceItem = z.infer<typeof serviceItemSchema>;
export type AcademicServicesData = z.infer<typeof academicServicesSchema>;

export interface ServiceEntry {
  badge: string;
  journal: boolean;
  eventMonth: number;
  venue: string;
  roles: readonly string[];
  role: string;
  url: string | undefined;
  cycles: string[];
}

export function parseAcademicServices(raw: unknown): AcademicServicesData {
  return academicServicesSchema.parse(raw);
}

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
          roles: item.roles,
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
