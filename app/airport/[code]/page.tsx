import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AIRPORTS, getAirportByCode } from '@/lib/airports-data';
import { ENABLE_INDEX_AIRPORT_HUBS } from '@/lib/indexing-config';
import { getTimezoneOffsetString } from '@/lib/timezone-utils';
import { SITE_URL } from '@/lib/seo-config';
import { ArrowRight, Clock, Globe, MapPin, Moon, Plane } from 'lucide-react';
import { AdBanner320x100, AdLeaderboard728x90, AdRectangle300x250 } from '@/components/ad-units';

export const dynamicParams = false;

export function generateStaticParams() {
  return AIRPORTS.map((airport) => ({ code: airport.code }));
}

export async function generateMetadata({
  params,
}: {
  params: { code: string };
}): Promise<Metadata> {
  const airport = getAirportByCode(params.code);
  if (!airport) return {};
  const url = `${SITE_URL}/airport/${airport.code}`;
  return {
    title: `${airport.code} — ${airport.name} Time Zone & Flight Arrival Guide`,
    description: `Local timezone (${airport.timezone}), UTC offset, coordinates, and direct transit links for ${airport.name} (${airport.code}) in ${airport.city}, ${airport.country}.`,
    alternates: { canonical: url },
    robots: {
      index: ENABLE_INDEX_AIRPORT_HUBS,
      follow: true,
    },
  };
}

export default function AirportHubPage({ params }: { params: { code: string } }) {
  const airport = getAirportByCode(params.code);
  if (!airport) notFound();

  const refDate = new Date('2026-06-15T12:00:00Z');
  const janOffset = getTimezoneOffsetString(airport.timezone, new Date('2026-01-15T12:00:00Z'));
  const julOffset = getTimezoneOffsetString(airport.timezone, refDate);
  const observesSeasonal = janOffset !== julOffset;

  const sameCountryAirports = AIRPORTS.filter(
    (a) => a.countryCode === airport.countryCode && a.code !== airport.code
  ).slice(0, 6);

  return (
    <>
      <header className="relative w-full min-h-[280px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src="/images/features/airport-hub.jpg"
          alt={`${airport.name} international airport transit hub`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-20 pb-10 text-white">
          <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-300">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/arrival-time-calculator" className="hover:text-white transition-colors">
              Arrival Calculator
            </Link>
            <span>/</span>
            <span className="font-mono text-white">{airport.code}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="rounded bg-white text-black px-2.5 py-0.5 font-mono text-sm font-bold">
              {airport.code}
            </span>
            <span className="text-xs uppercase tracking-wider text-neutral-300">
              {airport.city}, {airport.country}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {airport.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-neutral-300">
            IANA timezone <span className="font-mono text-white">{airport.timezone}</span> · Standard offset{' '}
            <span className="font-mono text-white">{janOffset}</span>
            {observesSeasonal ? ` · Summer DST ${julOffset}` : ' · No seasonal DST shift'}
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <AdLeaderboard728x90 startIndex={0} className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Globe className="h-3.5 w-3.5" />
                  IANA Zone
                </div>
                <div className="font-mono text-sm font-bold">{airport.timezone}</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Clock className="h-3.5 w-3.5" />
                  Jan / Jul Offset
                </div>
                <div className="font-mono text-sm font-bold">
                  {janOffset} / {julOffset}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <MapPin className="h-3.5 w-3.5" />
                  Coordinates
                </div>
                <div className="font-mono text-sm font-bold">
                  {airport.latitude.toFixed(2)}, {airport.longitude.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                href={`/clock/${airport.citySlug}`}
                className="rounded-lg border border-border bg-card p-5 hover:border-foreground transition-colors space-y-2"
              >
                <Clock className="h-5 w-5 text-foreground" />
                <div className="font-semibold text-sm">Live {airport.city} Clock</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  Current time &amp; daylight <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
              <Link
                href={`/arrival-time-calculator?from=${airport.code}&to=JFK`}
                className="rounded-lg border border-border bg-card p-5 hover:border-foreground transition-colors space-y-2"
              >
                <Plane className="h-5 w-5 text-foreground" />
                <div className="font-semibold text-sm">Plan Flight From {airport.code}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  Multi-leg arrival calculator <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
              <Link
                href="/jet-lag-calculator"
                className="rounded-lg border border-border bg-card p-5 hover:border-foreground transition-colors space-y-2"
              >
                <Moon className="h-5 w-5 text-foreground" />
                <div className="font-semibold text-sm">Jet Lag Recovery Plan</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  Chronotype &amp; .ics schedule <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            </div>

            {sameCountryAirports.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xl font-bold">More airports in {airport.country}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {sameCountryAirports.map((other) => (
                    <Link
                      key={other.code}
                      href={`/airport/${other.code}`}
                      className="rounded-lg border border-border bg-card p-3.5 hover:border-foreground transition-colors"
                    >
                      <div className="font-mono font-bold text-sm">{other.code}</div>
                      <div className="text-xs text-muted-foreground truncate">{other.name}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <AdBanner320x100 startIndex={2} />
          </div>

          <aside className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-5">
            <h2 className="text-sm font-semibold">Transit tools</h2>
            <nav className="space-y-1.5 text-sm">
              <Link
                href="/arrival-time-calculator"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                Multi-Leg Arrival Calculator
              </Link>
              <Link
                href="/jet-lag-calculator"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                Jet Lag Calculator
              </Link>
              <Link
                href="/tools/dst-mismatch-radar"
                className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                DST Mismatch Radar
              </Link>
            </nav>
            <AdRectangle300x250 startIndex={0} />
          </aside>
        </div>
      </main>
    </>
  );
}
