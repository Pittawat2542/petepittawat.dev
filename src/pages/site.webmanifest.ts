import { brandColor } from '@/data/site/brand';

export function GET() {
  return new Response(
    JSON.stringify(
      {
        name: 'Pete Pittawat',
        short_name: 'Pete',
        icons: [
          {
            src: '/android-chrome-192x192.png?v=browline',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/android-chrome-512x512.png?v=browline',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
        theme_color: brandColor,
        background_color: brandColor,
        display: 'standalone',
      },
      null,
      4
    ) + '\n',
    { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } }
  );
}
