import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COUNTRY_HUBS, getCountryHubDetails } from '@/lib/country-hubs';
import { ENABLE_INDEX_COUNTRY_HUBS } from '@/lib/indexing-config';
import { getTimezoneOffsetString } from '@/lib/timezone-utils';
import { SITE_URL } from '@/lib/seo-config';
import { ArrowRight, Briefcase, Clock, Globe, Plane } from 'lucide-react';
import { AdBanner320x100, AdLeaderboard728x90, AdRectangle300x250 } from '@/components/ad-units';
import { PublicHolidays } from '@/components/public-holidays';

export const dynamicParams = false;

export function generateStaticParams() {
  return COUNTRY_HUBS.map((hub) => ({ slug: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const details = getCountryHubDetails(params.slug);
  if (!details) return {};
  const url = `${SITE_URL}/country/${details.hub.slug}`;
  return {
    title: `Time Zones in ${details.hub.countryName} — Cities, Workweek & Holidays`,
    description: `${details.hub.summary} Browse live clocks, major airports, standard business hours, and public holidays for ${details.hub.countryName}.`,
    alternates: { canonical: url },
    robots: {
      index: ENABLE_INDEX_COUNTRY_HUBS,
      follow: true,
    },
  };
}

export default function CountryHubPage({ params }: { params: { slug: string } }) {
  const details = getCountryHubDetails(params.slug);
  if (!details) notFound();

  const { hub, info, hubCities, hubAirports } = details;
  const janRef = new Date('2026-01-15T12:00:00Z');
  const julRef = new Date('2026-07-15T12:00:00Z');

  return (
    <>
      <header className="w-full border-b border-neutral-800 bg-neutral-950 text-white">
        <div className="container mx-auto max-w-7xl px-4 pt-20 pb-10">
          <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/clock" className="hover:text-white transition-colors">
              World Clock
            </Link>
            <span>/</span>
            <span className="text-white">{hub.countryName}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="rounded bg-white text-black px-2 py-0.5 font-mono text-xs font-bold">
              {hub.code}
            </span>
            <span className="text-xs uppercase tracking-wider text-neutral-400">
              {hub.isMultiZone ? 'Multi-timezone country' : 'Single national timezone'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Time Zones &amp; Business Hours in {hub.countryName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-neutral-300 leading-relaxed">
            {hub.summary}
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <AdLeaderboard728x90 startIndex={1} className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
          <div className="space-y-8">
            {/* Workweek & Travel tip */}
            {info && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-card p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Briefcase className="h-4 w-4" />
                    Standard Workweek
                  </div>
                  <div className="text-lg font-bold">{info.workweek}</div>
                  <div className="text-xs text-muted-foreground">Weekend: {info.weekend}</div>
                </div>
                <div className="rounded-lg border border-border bg-card p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Globe className="h-4 w-4" />
                    Scheduling &amp; DST Tip
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{info.travelTip}</p>
                </div>
              </div>
            )}

            {/* Cities */}
            {hubCities.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  Major Cities in {hub.countryName}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hubCities.map((city) => {
                    const jan = getTimezoneOffsetString(city.timezone, janRef);
                    const jul = getTimezoneOffsetString(city.timezone, julRef);
                    return (
                      <Link
                        key={city.id}
                        href={`/clock/${city.citySlug}`}
                        className="rounded-lg border border-border bg-card p-4 hover:border-foreground transition-colors flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-sm">{city.name}</div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {city.timezone} · {jan === jul ? jan : `${jan} / ${jul}`}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Airports */}
            {hubAirports.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Plane className="h-5 w-5 text-muted-foreground" />
                  International Airports in {hub.countryName}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hubAirports.map((airport) => (
                    <Link
                      key={airport.code}
                      href={`/airport/${airport.code}`}
                      className="rounded-lg border border-border bg-card p-3.5 hover:border-foreground transition-colors"
                    >
                      <div className="font-mono font-bold text-sm">{airport.code}</div>
                      <div className="text-xs text-muted-foreground truncate">{airport.name}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Public Holidays */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Upcoming National Holidays</h2>
              <PublicHolidays country={hub.countryName} countryCode={hub.code} />
            </section>

            <AdBanner320x100 startIndex={3} />
          </div>

          <aside className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-5">
            <h2 className="text-sm font-semibold">Plan with {hub.countryName}</h2>
            <nav className="space-y-1.5 text-sm">
              <Link
                href="/tools/business-days-calculator"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                Business Days Calculator
              </Link>
              <Link
                href="/tools/dst-mismatch-radar"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                DST Mismatch Radar
              </Link>
              <Link
                href="/tools/meeting-time-calculator"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                24h Meeting Scrubber
              </Link>
            </nav>
            <AdRectangle300x250 startIndex={1} />
          </aside>
        </div>
      </main>
    </>
  );
}
