import type { ComponentProps } from 'react';
import type Card from './Card';
type Props = ComponentProps<typeof Card>;
export function verifyCards(accept: (props: Props) => void) {
  accept({ as: 'a', href: '/', children: 'Home' });
  // @ts-expect-error Links require a destination.
  accept({ as: 'a', children: 'Missing' });
  // @ts-expect-error Form actions cannot navigate via href.
  accept({ as: 'button', href: '/', children: 'Submit' });
  // @ts-expect-error Structured media controls its padding.
  accept({ media: 'art', padding: 'none', children: 'Article' });
}
