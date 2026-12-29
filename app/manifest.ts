import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TimePilot — Global Time Zone & Scheduling Platform',
    short_name: 'TimePilot',
    description:
      'World clocks, date-aware time zone converter, 24h meeting scrubber, persistent team rosters, jet lag planner, and live weather.',
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#0a0a0a',
    theme_color: '#0a0a0a',
    categories: ['productivity', 'utilities', 'travel'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
