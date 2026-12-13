import { CalendarDays, MapPin, MonitorSmartphone, Users, Video } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Talk } from '@/types';
import { toTalkCardVisualInput } from '@/lib/card-visual';
import CollectionCard from './CollectionCard';

export function TalkCard({ item, featured = false }: { item: Talk; featured?: boolean }) {
  const date = formatDate(item.date, 'en', '2-digit');
  const { mode, venue } = item;
  const location = venue ?? mode.charAt(0).toUpperCase() + mode.slice(1);
  const LocationIcon = mode === 'online' ? Video : mode === 'hybrid' ? MonitorSmartphone : MapPin;
  const audience =
    item.audienceUrl && item.audience ? (
      <a href={item.audienceUrl} target="_blank" rel="noopener noreferrer">
        {item.audience}
      </a>
    ) : (
      item.audience
    );
  const metadata = (
    <>
      <span>
        <CalendarDays size={15} role="img" aria-label="Date" />
        {date}
      </span>
      <span>
        <LocationIcon size={15} role="img" aria-label={venue ? 'Venue' : 'Format'} />
        {location}
      </span>
    </>
  );
  return (
    <CollectionCard
      kind="Talk"
      visual={toTalkCardVisualInput(item)}
      featured={featured}
      metadata={metadata}
      detailsMetadata={metadata}
      resources={item.resources}
      sections={audience ? [{ title: 'Audience', icon: Users, content: audience }] : []}
    >
      {audience && <p data-card-description>{audience}</p>}
    </CollectionCard>
  );
}

export default TalkCard;
