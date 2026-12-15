import { CalendarDays, ExternalLink, MapPin, MonitorSmartphone, Users, Video } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Talk } from '@/lib/content';
import { toTalkCardVisualInput } from '@/lib/card-visual';
import CollectionCard from './CollectionCard';

export function TalkCard({ item, featured = false }: { item: Talk; featured?: boolean }) {
  const date = formatDate(item.date, 'en', '2-digit');
  const { mode, venue } = item;
  const location = venue ?? mode.charAt(0).toUpperCase() + mode.slice(1);
  const LocationIcon = mode === 'online' ? Video : mode === 'hybrid' ? MonitorSmartphone : MapPin;
  function renderAudience(inDialog: boolean) {
    const { audience, audienceUrl } = item;
    if (!audienceUrl || !audience) return audience;

    // Keep the external link icon with the final word on narrow screens.
    const split = audience.lastIndexOf(' ') + 1;
    return (
      <a className="talk-audience" href={audienceUrl} target="_blank" rel="noopener noreferrer">
        {inDialog ? (
          <>
            {audience.slice(0, split)}
            <span>
              {audience.slice(split)}
              <ExternalLink size={15} aria-hidden="true" />
            </span>
          </>
        ) : (
          audience
        )}
      </a>
    );
  }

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
      sections={
        item.audience ? [{ title: 'Audience', icon: Users, content: renderAudience(true) }] : []
      }
    >
      {item.audience && <p data-card-description>{renderAudience(false)}</p>}
    </CollectionCard>
  );
}

export default TalkCard;
