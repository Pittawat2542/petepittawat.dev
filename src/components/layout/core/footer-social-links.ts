import { profiles } from '../../../data/site/profiles.ts';
import type { SimpleIcon } from 'simple-icons';
import { siGithub, siGooglescholar, siInstagram, siOrcid } from 'simple-icons';

export interface FooterSocialLink {
  group: 'research' | 'elsewhere';
  href: string;
  label: string;
  brandIcon: Pick<SimpleIcon, 'title' | 'path'>;
}

const icons = {
  GitHub: siGithub,
  LinkedIn: {
    title: 'LinkedIn',
    path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.05-1.86-3.05-1.86 0-2.15 1.45-2.15 2.95v5.67H9.32V9h3.42v1.56h.05c.48-.9 1.64-1.86 3.37-1.86 3.61 0 4.28 2.38 4.28 5.47v6.28zM5.3 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zm1.78 13.02H3.52V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.8 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.2 0 22.23 0z',
  },
  Instagram: siInstagram,
  'Google Scholar': siGooglescholar,
  ORCID: siOrcid,
};
export const socialLinks: FooterSocialLink[] = profiles.map(profile => ({
  ...profile,
  brandIcon: icons[profile.label],
}));
