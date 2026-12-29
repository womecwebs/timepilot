import Link from 'next/link';
import { Metadata } from 'next';
import { cities, City } from '@/lib/timezone-data';
import { CitySearch } from '@/components/city-search';
import { ClockGrid } from '@/components/live-clock';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import {
  Clock,
  MapPin,
  Globe,
  ArrowRight,
} from 'lucide-react';
import { getTimezoneOffsetString, observesDST } from '@/lib/timezone-utils';
import { canonicalUrl } from '@/lib/seo-config';
import { ClockPinnedStrip } from '@/components/tool-upgrades/clock-pinned-strip';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';

export const metadata: Metadata = {
  title: 'World Clock — Live Time Worldwide',
  description:
    'Check the current time in 58 major cities around the world. Live world clocks with IANA time zones, UTC offsets, and daylight saving status.',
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

const popularCities = [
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

const cityCategories = [
  {
    name: 'Major Financial Centers',
    cities: ['london', 'new-york', 'tokyo', 'hong-kong', 'singapore', 'zurich'],
  },
  {
    name: 'Tech Hubs',
    cities: ['san-francisco', 'seattle', 'bangalore', 'tel-aviv', 'berlin'],
  },
  {
    name: 'Popular Travel Destinations',
    cities: ['dubai', 'paris', 'rome', 'bangkok', 'barcelona', 'amsterdam'],
  },
];

function CityCard({ city }: { city: City }) {
  return (
    <Link
      href={`/clock/${city.citySlug}`}
      className="group block p-4 rounded-lg border bg-card hover:shadow-md hover:border-primary/50 transition-all"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{city.name}</span>
          </h3>
          <p className="text-sm text-muted-foreground mt-1 truncate">
            {city.country}
          </p>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            {city.timezone}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-sm font-medium">{getTimezoneOffsetString(city.timezone)}</div>
          {observesDST(city.timezone) && (
            <div className="text-xs text-green-500">DST</div>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
        View details
        <ArrowRight className="ml-1 h-3 w-3" />
      </div>
    </Link>
  );
}

export default function WorldClockPage() {
  const featuredCities = cities.filter((c) => popularCities.includes(c.id));

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot World Clock"
        description="Live world clock across 58 major cities with pinned favorites, solar day/night bars, 12h/24h toggle, and fullscreen TV/Wall clock mode."
        url={canonicalUrl('/clock')}
        featureList={[
          'Pinned personal cities saved locally',
          'Live solar daylight progress indicator',
          '12h/24h and seconds toggle',
          'Fullscreen TV and Wall Clock mode',
        ]}
      />
      {/* Header */}
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <Clock className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          World Clock
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-5">
          View the current time in cities around the world. Search for any city to see
          its local time, timezone, UTC offset, and daylight saving information.
        </p>
        <div className="max-w-md mx-auto">
          <CitySearch placeholder="Search for a city..." className="w-full" />
        </div>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={0} />}
        sidebar={<AdSkyscraper300x600 startIndex={0} />}
        belowFold={
          <div className="space-y-14 pt-6">
            {/* City Categories */}
            <section>
              <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {cityCategories.map((category) => {
                  const categoryCities = cities.filter((c) => category.cities.includes(c.id));
                  return (
                    <div key={category.name} className="space-y-4">
                      <h3 className="font-semibold text-lg">{category.name}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                        {categoryCities.slice(0, 5).map((city) => (
                          <Link
                            key={city.id}
                            href={`/clock/${city.citySlug}`}
                            className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors"
                          >
                            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium truncate">{city.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {getTimezoneOffsetString(city.timezone)}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <AdBanner320x100 startIndex={2} />

            {/* All Cities */}
            <section>
              <h2 className="text-2xl font-bold mb-6">All Cities</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {cities
                  .slice()
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((city) => (
                    <CityCard key={city.id} city={city} />
                  ))}
              </div>
            </section>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="clock" />}
      >
        <div className="rounded-none border border-white/15 bg-neutral-950 text-white shadow-[0_16px_48px_rgba(0,0,0,0.45)] overflow-hidden">
          <ClockPinnedStrip />
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-neutral-900/50 px-4 py-2">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
              <Globe className="h-3.5 w-3.5 text-neutral-400" />
              Popular Cities
            </h2>
            <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
              {featuredCities.length} live feeds
            </span>
          </div>
          <ClockGrid cities={featuredCities} columns={3} variant="cockpit" />
        </div>
      </FocusToolShell>
    </main>
  );
}
