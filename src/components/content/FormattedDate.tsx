import { formatDate } from '@/lib/utils';

export function FormattedDate({ date, lang = 'en' }: { date: Date; lang?: 'en' | 'th' }) {
  return <time dateTime={date.toISOString()}>{formatDate(date, lang)}</time>;
}

export default FormattedDate;
