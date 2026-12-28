import Link from 'next/link';
import { Metadata } from 'next';
import { cities, City } from '@/lib/timezone-data';
import { CitySearch } from '@/components/city-search';
import { ClockGrid } from '@/components/live-clock';
import { AdLeaderboard728x90, AdBanner320x100 } from '@/components/ad-units';
import {
  Clock,
  MapPin,
  Globe,
  Users,
  Plane,
  ArrowRight,
} from 'lucide-react';
import { getTimezoneOffsetString, observesDST } from '@/lib/timezone-utils';
import { canonicalUrl } from '@/lib/seo-config';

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
  const otherCities = cities.filter((c) => !popularCities.includes(c.id));

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Clock className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          World Clock
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          View the current time in cities around the world. Search for any city to see
          its local time, timezone, UTC offset, and daylight saving information.
        </p>

        {/* Search */}
        <div className="max-w-md mx-auto">
          <CitySearch placeholder="Search for a city..." className="w-full" />
        </div>

        <AdLeaderboard728x90 startIndex={0} className="mt-8" />
      </div>

      {/* Live Clocks Grid */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" />
          Live Clocks - Popular Cities
        </h2>
        <ClockGrid cities={featuredCities} columns={4} />
      </section>

      {/* City Categories */}
      <section className="mb-16">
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

      <AdBanner320x100 startIndex={2} className="my-12" />

      {/* All Cities */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6">All Cities</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cities
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((city) => (
              <CityCard key={city.id} city={city} />
            ))}
        </div>
      </section>

      {/* Related Tools */}
      <section className="border-t pt-12">
        <h2 className="text-2xl font-bold mb-6 text-center">Related Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/time-converter"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
          >
            <Clock className="h-5 w-5 text-primary" />
            <span className="font-medium">Time Converter</span>
          </Link>
          <Link
            href="/time-difference"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
          >
            <Globe className="h-5 w-5 text-primary" />
            <span className="font-medium">Time Difference</span>
          </Link>
          <Link
            href="/meeting-planner"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
          >
            <Users className="h-5 w-5 text-primary" />
            <span className="font-medium">Meeting Planner</span>
          </Link>
          <Link
            href="/jet-lag-calculator"
            className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
          >
            <Plane className="h-5 w-5 text-primary" />
            <span className="font-medium">Jet Lag Calculator</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
