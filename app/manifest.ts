import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TimePilot — Global Time Zone & Scheduling Platform',
    short_name: 'TimePilot',
    description:
      'World clocks, date-aware time zone converter, fair meeting planner, jet lag calculator, and live weather.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#171717',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
