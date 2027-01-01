import { Metadata } from 'next';
import { WorldClockStudio } from '@/components/world-clock-studio';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90 } from '@/components/ad-units';
import { canonicalUrl } from '@/lib/seo-config';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';

export const metadata: Metadata = {
  title: 'World Clock — Live Time Worldwide',
  description:
    'Check the current time in 58 major cities around the world. Live world clocks with IANA time zones, UTC offsets, solar daylight indicators, and daylight saving status.',
  keywords: [
    'world clock',
    'current time',
    'time zones',
    'global time',
    'city time',
    'local time',
  ],
  openGraph: {
    title: 'World Clock — Live Time Worldwide',
    description:
      'Check the current time in any city around the world. Live world clocks with timezone information.',
    type: 'website',
    url: canonicalUrl('/clock'),
  },
};

const FEATURED_SLUGS = [
  'london',
  'new-york',
  'tokyo',
  'dubai',
  'singapore',
  'paris',
  'sydney',
  'los-angeles',
  'hong-kong',
  'mumbai',
  'berlin',
  'toronto',
];

const CURATED_DESKS = [
  {
    name: 'Financial Centers',
    subtitle: 'Core equity, FX, and institutional banking hubs.',
    slugs: ['london', 'new-york', 'tokyo', 'hong-kong', 'singapore', 'zurich'],
  },
  {
    name: 'Technology Hubs',
    subtitle: 'Engineering, product, and distributed team corridors.',
    slugs: ['san-francisco', 'seattle', 'bangalore', 'tel-aviv', 'berlin'],
  },
  {
    name: 'Travel Gateways',
    subtitle: 'Most-searched international departure and arrival cities.',
    slugs: ['dubai', 'paris', 'rome', 'bangkok', 'barcelona', 'amsterdam'],
  },
];

export default function WorldClockPage() {
  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot World Clock"
        description="Live world clock across 58 major cities with a master analog/digital reference dial, pinned favorites, solar day/night bars, global market sessions, and fullscreen Wall Clock mode."
        url={canonicalUrl('/clock')}
        featureList={[
          'Master UTC and local analog/digital reference clock',
          'Pinned personal cities saved locally',
          'Live solar daylight progress indicator',
          'Global trading session hours',
          'Filterable 58-city IANA directory',
          'Fullscreen Wall Clock mode',
        ]}
      />

      <WorldClockStudio featuredSlugs={FEATURED_SLUGS} categories={CURATED_DESKS} />

      <div className="mx-auto max-w-[1320px] px-6 pb-4 lg:px-10">
        <AdLeaderboard728x90 startIndex={0} />
      </div>

      <DarkRelatedToolsGrid currentSlug="clock" />
    </main>
  );
}
