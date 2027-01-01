'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Pin,
  Search,
  X,
} from 'lucide-react';
import { cities, type City } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  getTimezoneOffset,
  getTimezoneOffsetString,
  observesDST,
} from '@/lib/timezone-utils';
import { getPinnedCitySlugs, togglePinnedCity } from '@/lib/user-pins';
import { CitySearch } from '@/components/city-search';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';

interface WorldClockStudioProps {
  featuredSlugs: string[];
  categories: ReadonlyArray<{
    name: string;
    subtitle: string;
    slugs: string[];
  }>;
}

const REFERENCE_PRESETS = [
  { id: 'utc', label: 'UTC', tz: 'UTC', subtitle: 'Coordinated Universal Time' },
  { id: 'local', label: 'Local', tz: 'LOCAL', subtitle: 'Your device clock' },
  { id: 'london', label: 'London', tz: 'Europe/London', subtitle: 'United Kingdom' },
  { id: 'new-york', label: 'New York', tz: 'America/New_York', subtitle: 'United States' },
  { id: 'tokyo', label: 'Tokyo', tz: 'Asia/Tokyo', subtitle: 'Japan' },
] as const;

const MARKETS = [
  { code: 'NYSE', city: 'New York', tz: 'America/New_York', openMin: 570, closeMin: 960 },
  { code: 'LSE', city: 'London', tz: 'Europe/London', openMin: 480, closeMin: 990 },
  { code: 'Euronext', city: 'Paris', tz: 'Europe/Paris', openMin: 540, closeMin: 1050 },
  { code: 'DFM', city: 'Dubai', tz: 'Asia/Dubai', openMin: 600, closeMin: 900 },
  { code: 'TSE', city: 'Tokyo', tz: 'Asia/Tokyo', openMin: 540, closeMin: 900 },
  { code: 'ASX', city: 'Sydney', tz: 'Australia/Sydney', openMin: 600, closeMin: 960 },
] as const;

type RegionFilter = 'all' | 'americas' | 'europe' | 'asia-pacific' | 'mena-africa';
type SortMode = 'name' | 'offset' | 'population';

const REGION_TABS: ReadonlyArray<{ id: RegionFilter; label: string }> = [
  { id: 'all', label: 'All Regions' },
  { id: 'americas', label: 'Americas' },
  { id: 'europe', label: 'Europe' },
  { id: 'asia-pacific', label: 'Asia-Pacific' },
  { id: 'mena-africa', label: 'Middle East & Africa' },
];

function getRegionBucket(city: City): Exclude<RegionFilter, 'all'> {
  if (city.timezone.startsWith('America/')) return 'americas';
  if (city.timezone.startsWith('Europe/')) return 'europe';
  if (city.timezone.startsWith('Asia/Dubai') || city.timezone.startsWith('Asia/Riyadh') || city.timezone.startsWith('Asia/Qatar') || city.timezone.startsWith('Asia/Jerusalem') || city.timezone.startsWith('Asia/Tel_Aviv') || city.timezone.startsWith('Asia/Kuwait') || city.timezone.startsWith('Asia/Bahrain') || city.timezone.startsWith('Asia/Muscat') || city.timezone.startsWith('Africa/')) {
    return 'mena-africa';
  }
  return 'asia-pacific';
}

function getTimeParts(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value || '';
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  const second = Number(get('second'));
  const weekday = get('weekday');
  const month = get('month');
  const day = get('day');
  const wdMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const dow = wdMap[weekday] ?? 1;
  return {
    hour,
    minute,
    second,
    weekday,
    dow,
    shortDate: `${weekday}, ${month} ${day}`,
    minutesOfDay: hour * 60 + minute,
    dayRatio: (hour + minute / 60) / 24,
    isDaylight: hour >= 6 && hour < 18,
    isBusinessHours: dow >= 1 && dow <= 5 && hour >= 9 && hour < 17,
    phaseLabel: hour >= 6 && hour < 12 ? 'Morning' : hour >= 12 && hour < 18 ? 'Afternoon' : hour >= 18 && hour < 22 ? 'Evening' : 'Night',
  };
}

function formatClockText(date: Date, tz: string, use24h: boolean, showSeconds: boolean): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !use24h,
  }).format(date);
}

function formatRelativeOffset(targetTz: string, viewerTz: string, now: Date): string {
  try {
    const diff = Number((getTimezoneOffset(targetTz, now) - getTimezoneOffset(viewerTz, now)).toFixed(2));
    if (diff === 0) return 'Same time';
    const abs = Math.abs(diff);
    const label = Number.isInteger(abs) ? `${abs}h` : `${abs.toFixed(1)}h`;
    return diff > 0 ? `+${label} ahead` : `−${label} behind`;
  } catch {
    return '';
  }
}

function AnalogReferenceDial({ date, timezone }: { date: Date; timezone: string }) {
  const parts = getTimeParts(date, timezone);
  const hourDeg = ((parts.hour % 12) + parts.minute / 60) * 30;
  const minuteDeg = (parts.minute + parts.second / 60) * 6;
  const secondDeg = parts.second * 6;
  const ticks = useMemo(() => Array.from({ length: 12 }, (_, i) => i * 30), []);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-40 w-40 shrink-0 rounded-full border border-white/20 bg-neutral-950 shadow-[inset_0_0_28px_rgba(255,255,255,0.03)] sm:h-44 sm:w-44"
    >
      <div className="absolute inset-2 rounded-full border border-white/10" />
      {ticks.map((deg) => (
        <div
          key={deg}
          className="absolute inset-0 flex justify-center"
          style={{ transform: `rotate(${deg}deg)` }}
        >
          <span
            className={`mt-2.5 block ${
              deg % 90 === 0 ? 'h-3 w-[2px] bg-white/90' : 'h-2 w-px bg-white/35'
            }`}
          />
        </div>
      ))}
      {/* Hour hand */}
      <div
        className="absolute inset-0 flex justify-center"
        style={{ transform: `rotate(${hourDeg}deg)` }}
      >
        <span className="mt-[28%] block h-[22%] w-[2.5px] bg-white" />
      </div>
      {/* Minute hand */}
      <div
        className="absolute inset-0 flex justify-center"
        style={{ transform: `rotate(${minuteDeg}deg)` }}
      >
        <span className="mt-[15%] block h-[35%] w-[1.5px] bg-neutral-200" />
      </div>
      {/* Second hand */}
      <div
        className="absolute inset-0 flex justify-center"
        style={{ transform: `rotate(${secondDeg}deg)` }}
      >
        <span className="mt-[11%] block h-[45%] w-px bg-neutral-400" />
      </div>
      {/* Center cap */}
      <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-neutral-950 bg-white" />
    </div>
  );
}

export function WorldClockStudio({ featuredSlugs, categories }: WorldClockStudioProps) {
  const [now, setNow] = useState<Date | null>(null);
  const [viewerTz, setViewerTz] = useState<string>('UTC');
  const [pinned, setPinned] = useState<string[]>(['london', 'new-york', 'dubai', 'tokyo']);
  const [use24h, setUse24h] = useState(true);
  const [showSeconds, setShowSeconds] = useState(true);
  const [refId, setRefId] = useState<(typeof REFERENCE_PRESETS)[number]['id']>('utc');
  const [wallMode, setWallMode] = useState(false);
  const [copiedUnix, setCopiedUnix] = useState(false);

  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('name');
  const [directoryQuery, setDirectoryQuery] = useState('');

  useEffect(() => {
    setNow(new Date());
    setPinned(getPinnedCitySlugs());
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setViewerTz(detected);
    } catch {
      setViewerTz('UTC');
    }

    const timer = window.setInterval(() => setNow(new Date()), 1000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        const input = document.querySelector<HTMLInputElement>('input[placeholder*="Search for a city"]');
        if (input) {
          e.preventDefault();
          input.focus();
        }
      } else if (e.key === 'Escape') {
        setWallMode(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const activePreset = REFERENCE_PRESETS.find((p) => p.id === refId) || REFERENCE_PRESETS[0];
  const refTz = activePreset.tz === 'LOCAL' ? viewerTz : activePreset.tz;
  const refParts = now ? getTimeParts(now, refTz) : null;
  const unixNow = now ? Math.floor(now.getTime() / 1000) : 0;

  const pinnedCities = useMemo(
    () =>
      pinned
        .map((slug) => cities.find((c) => c.citySlug === slug))
        .filter((c): c is City => Boolean(c)),
    [pinned]
  );

  const featuredCities = useMemo(
    () =>
      featuredSlugs
        .map((slug) => cities.find((c) => c.citySlug === slug || c.id === slug))
        .filter((c): c is City => Boolean(c)),
    [featuredSlugs]
  );

  const filteredDirectory = useMemo(() => {
    const q = directoryQuery.trim().toLowerCase();
    const referenceInstant = now ?? new Date('2027-01-01T12:00:00Z');
    const matched = cities.filter((city) => {
      if (regionFilter !== 'all' && getRegionBucket(city) !== regionFilter) return false;
      if (!q) return true;
      return (
        city.name.toLowerCase().includes(q) ||
        city.country.toLowerCase().includes(q) ||
        city.timezone.toLowerCase().includes(q)
      );
    });

    return matched.sort((a, b) => {
      if (sortMode === 'offset') {
        return getTimezoneOffset(a.timezone, referenceInstant) - getTimezoneOffset(b.timezone, referenceInstant);
      }
      if (sortMode === 'population') {
        return b.population - a.population;
      }
      return a.name.localeCompare(b.name);
    });
  }, [directoryQuery, regionFilter, sortMode, now]);

  const handleTogglePin = (slug: string) => {
    setPinned(togglePinnedCity(slug));
  };

  const handleCopyUnix = async () => {
    if (!unixNow) return;
    try {
      await navigator.clipboard.writeText(String(unixNow));
      setCopiedUnix(true);
      window.setTimeout(() => setCopiedUnix(false), 1800);
    } catch {
      setCopiedUnix(false);
    }
  };

  return (
    <div className="w-full">
      {/* Band 1: Full-bleed Architectural Horology Hero */}
      <section className="relative border-b border-white/10 bg-neutral-950 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/editorial/world-timezones.jpg"
            alt="Global architectural skyline at dusk symbolizing synchronized world time zones"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover grayscale opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/75 via-neutral-950/90 to-neutral-950" />
        </div>

        <div className="relative mx-auto max-w-[1320px] px-6 py-16 sm:py-20 lg:px-10 lg:py-24">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Editorial Headline & Instant Search */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-neutral-400">
                  Global Timekeeping
                </p>
                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06] [text-wrap:balance]">
                  World Clock
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
                  Precision live time across 58 major cities with solar daylight tracking,
                  automatic DST accuracy, and your own personal clock board.
                </p>

                <div className="mt-8 max-w-lg">
                  <CitySearch
                    placeholder="Search for a city, country, or timezone..."
                    variant="cockpit"
                    className="w-full"
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-xs text-neutral-400">
                <span>58 IANA time zones</span>
                <span aria-hidden="true">·</span>
                <span>Live solar progress</span>
                <span aria-hidden="true">·</span>
                <span>
                  Press <kbd className="border border-white/20 px-1.5 py-0.5 font-mono text-[11px] text-neutral-200">/</kbd> to search
                </span>
              </div>
            </div>

            {/* Precision Master Reference Instrument */}
            <div className="lg:col-span-6">
              <div className="flex h-full flex-col justify-between border border-white/15 bg-neutral-950/90 p-6 backdrop-blur-md sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs font-medium text-neutral-400">Reference Instrument</p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {activePreset.id === 'local' ? viewerTz.replace(/_/g, ' ') : activePreset.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {REFERENCE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setRefId(preset.id)}
                        className={`whitespace-nowrap px-2.5 py-1 text-xs font-medium transition-colors ${
                          refId === preset.id
                            ? 'bg-white text-neutral-950'
                            : 'border border-white/15 text-neutral-400 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="my-8 flex flex-col items-center gap-8 sm:flex-row sm:items-center sm:justify-between">
                  {now ? (
                    <AnalogReferenceDial date={now} timezone={refTz} />
                  ) : (
                    <div className="mx-auto h-40 w-40 shrink-0 rounded-full border border-white/15 bg-neutral-900/50 animate-pulse sm:h-44 sm:w-44" />
                  )}

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="font-mono text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                      {now ? formatClockText(now, refTz, use24h, true) : '--:--:--'}
                    </p>
                    <p className="mt-2 text-sm text-neutral-300">
                      {refParts ? `${refParts.shortDate} · ${getTimezoneOffsetString(refTz, now!)}` : 'Synchronizing clock...'}
                    </p>
                    <p className="mt-1 font-mono text-xs text-neutral-500">
                      {refTz} {now ? `· ${getTimezoneAbbreviation(refTz)}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                  <div className="flex items-center gap-2 font-mono text-neutral-400 tabular-nums">
                    <span>Unix</span>
                    <span className="text-neutral-200">{unixNow || '----------'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUnix}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-white/40 hover:bg-white/5 hover:text-white"
                  >
                    {copiedUnix ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedUnix ? 'Copied' : 'Copy Unix'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Personal Pinned Clock Board */}
      <section className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Personal Board</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Pinned Cities
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {pinned.length} of 8 pinned slots saved automatically in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pinned.length < 8 && (
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) handleTogglePin(e.target.value);
                }}
                aria-label="Pin a city"
                className="h-9 border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="">+ Pin city...</option>
                {cities
                  .filter((c) => !pinned.includes(c.citySlug))
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((city) => (
                    <option key={city.citySlug} value={city.citySlug}>
                      {city.name}, {city.country}
                    </option>
                  ))}
              </select>
            )}

            <div className="inline-flex border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setUse24h((v) => !v)}
                className="whitespace-nowrap px-3 py-1.5 font-mono font-medium transition-colors hover:bg-background"
              >
                {use24h ? '24h' : '12h'}
              </button>
              <button
                type="button"
                onClick={() => setShowSeconds((v) => !v)}
                className={`whitespace-nowrap px-3 py-1.5 font-mono font-medium transition-colors ${
                  showSeconds
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Seconds
              </button>
            </div>

            <button
              type="button"
              onClick={() => setWallMode(true)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-border px-3 text-xs font-medium transition-colors hover:border-foreground hover:bg-muted/50"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Wall Mode</span>
            </button>

            <SaveToDashboardLink href="/dashboard/clocks" label="Sync" className="h-9 px-3 text-xs" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pinnedCities.map((city) => {
            const parts = now ? getTimeParts(now, city.timezone) : null;
            const diffLabel = now ? formatRelativeOffset(city.timezone, viewerTz, now) : '';
            return (
              <div
                key={city.citySlug}
                className="group flex flex-col justify-between bg-card p-6 transition-colors hover:bg-muted/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/clock/${city.citySlug}`}
                      className="block truncate text-base font-semibold tracking-tight hover:underline"
                    >
                      {city.name}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {city.country}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePin(city.citySlug)}
                    aria-label={`Unpin ${city.name}`}
                    className="p-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-8">
                  <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                    {now ? formatClockText(now, city.timezone, use24h, showSeconds) : '--:--'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span>{parts ? parts.shortDate : ''}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {now ? getTimezoneOffsetString(city.timezone, now) : ''}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-border/70 pt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{parts ? parts.phaseLabel : ''}</span>
                    <span className="font-mono tabular-nums">{diffLabel}</span>
                  </div>
                  <div className="relative h-1 w-full bg-muted">
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 top-0 bg-foreground/20"
                      style={{ left: '25%', width: '50%' }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -top-0.5 h-2 w-1 bg-foreground"
                      style={{ left: `${parts ? parts.dayRatio * 100 : 50}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Band 3: Global Financial Markets Session Strip */}
      <section className="border-y border-border bg-muted/20">
        <div className="mx-auto max-w-[1320px] px-6 py-10 lg:px-10">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Exchange Hours</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight">Global Trading Sessions</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Regular local weekday session windows (excluding exchange holidays).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
            {MARKETS.map((market) => {
              let status = 'Syncing';
              let detail = '--';
              let isOpen = false;
              if (now) {
                const parts = getTimeParts(now, market.tz);
                const isWeekend = parts.dow === 0 || parts.dow === 6;
                isOpen = !isWeekend && parts.minutesOfDay >= market.openMin && parts.minutesOfDay < market.closeMin;
                if (isOpen) {
                  const minsLeft = market.closeMin - parts.minutesOfDay;
                  status = 'Open';
                  detail = `Closes in ${Math.floor(minsLeft / 60)}h ${minsLeft % 60}m`;
                } else if (isWeekend) {
                  status = 'Closed';
                  detail = 'Weekend';
                } else if (parts.minutesOfDay < market.openMin) {
                  const minsUntil = market.openMin - parts.minutesOfDay;
                  status = 'Closed';
                  detail = `Opens in ${Math.floor(minsUntil / 60)}h ${minsUntil % 60}m`;
                } else {
                  status = 'Closed';
                  detail = 'After hours';
                }
              }

              return (
                <div key={market.code} className="bg-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tracking-wide">
                      {market.code}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isOpen ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{market.city}</p>
                  <p className="mt-3 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 4: Featured 12-City Live Matrix */}
      <section className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Live Reference</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Major World Cities
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Compare live times side by side or pin any city to your board.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {featuredCities.map((city) => {
            const parts = now ? getTimeParts(now, city.timezone) : null;
            const isPinned = pinned.includes(city.citySlug);
            const diffText = now ? formatRelativeOffset(city.timezone, viewerTz, now) : '';
            return (
              <div
                key={city.citySlug}
                className="group flex flex-col justify-between bg-card p-6 transition-colors hover:bg-muted/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/clock/${city.citySlug}`}
                      className="block truncate text-base font-semibold tracking-tight hover:underline"
                    >
                      {city.name}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {city.country}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePin(city.citySlug)}
                    aria-label={isPinned ? `Unpin ${city.name}` : `Pin ${city.name}`}
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors ${
                      isPinned
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-7">
                  <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
                    {now ? formatClockText(now, city.timezone, use24h, showSeconds) : '--:--'}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {parts ? `${parts.shortDate} · ${parts.isBusinessHours ? 'Business hours' : 'Outside business hours'}` : ''}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3.5 text-xs">
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {now ? `${getTimezoneAbbreviation(city.timezone)} · ${diffText}` : ''}
                  </span>
                  <Link
                    href={`/clock/${city.citySlug}`}
                    className="inline-flex items-center gap-1 font-medium text-foreground/80 transition-colors hover:text-foreground"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Band 5: Curated City Desks (3 Editorial Columns) */}
      <section className="border-y border-border bg-muted/15">
        <div className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-border">
            {categories.map((category, idx) => {
              const catCities = category.slugs
                .map((slug) => cities.find((c) => c.citySlug === slug || c.id === slug))
                .filter((c): c is City => Boolean(c));
              return (
                <div
                  key={category.name}
                  className={idx === 0 ? 'lg:pr-10' : idx === 1 ? 'lg:px-10' : 'lg:pl-10'}
                >
                  <p className="text-xs font-medium text-muted-foreground">
                    0{idx + 1}. Directory Desk
                  </p>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{category.subtitle}</p>

                  <div className="mt-6 divide-y divide-border/80 border-t border-border/80">
                    {catCities.map((city) => (
                      <Link
                        key={city.citySlug}
                        href={`/clock/${city.citySlug}`}
                        className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-foreground"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium group-hover:underline">
                            {city.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {city.country} · {now ? getTimezoneOffsetString(city.timezone, now) : ''}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-medium tabular-nums">
                          {now ? formatClockText(now, city.timezone, use24h, false) : '--:--'}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 6: Complete 58-City Filterable Directory Table */}
      <section className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Complete Index</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              All 58 Cities
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={directoryQuery}
                onChange={(e) => setDirectoryQuery(e.target.value)}
                placeholder="Filter city, country, or zone..."
                aria-label="Filter directory"
                className="h-9 w-full border border-border bg-background pl-9 pr-3 text-xs focus:border-foreground focus:outline-none sm:w-64"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort cities"
              className="h-9 border border-border bg-background px-3 text-xs font-medium focus:border-foreground focus:outline-none"
            >
              <option value="name">Sort: A–Z</option>
              <option value="offset">Sort: UTC Offset</option>
              <option value="population">Sort: Population</option>
            </select>
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-b border-border pb-5">
          {REGION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegionFilter(tab.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-medium transition-colors ${
                regionFilter === tab.id
                  ? 'bg-foreground text-background'
                  : 'border border-border text-muted-foreground hover:border-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Precision Directory Table */}
        <div className="mt-4 overflow-x-auto border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">City</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Country</th>
                <th className="px-4 py-3 font-medium text-right">Local Time</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">IANA Zone</th>
                <th className="px-4 py-3 font-medium text-right">UTC Offset</th>
                <th className="hidden px-4 py-3 font-medium text-right sm:table-cell">DST</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredDirectory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No cities match &ldquo;{directoryQuery}&rdquo;. Try clearing the filter.
                  </td>
                </tr>
              ) : (
                filteredDirectory.map((city) => {
                  const isPinned = pinned.includes(city.citySlug);
                  return (
                    <tr
                      key={city.citySlug}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/clock/${city.citySlug}`}
                          className="hover:underline"
                        >
                          {city.name}
                        </Link>
                        <p className="text-xs font-normal text-muted-foreground md:hidden">
                          {city.country}
                        </p>
                      </td>
                      <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                        {city.country}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium tabular-nums">
                        {now ? formatClockText(now, city.timezone, use24h, false) : '--:--'}
                      </td>
                      <td className="hidden px-4 py-3 font-mono text-xs text-muted-foreground lg:table-cell">
                        {city.timezone}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {now ? getTimezoneOffsetString(city.timezone, now) : ''}
                      </td>
                      <td className="hidden px-4 py-3 text-right text-xs text-muted-foreground sm:table-cell">
                        {observesDST(city.timezone) ? 'Yes' : 'No'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleTogglePin(city.citySlug)}
                            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {isPinned ? 'Pinned' : 'Pin'}
                          </button>
                          <Link
                            href={`/clock/${city.citySlug}`}
                            className="inline-flex items-center text-muted-foreground transition-colors hover:text-foreground"
                            aria-label={`Open ${city.name} clock`}
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Fullscreen Wall / Studio Clock Overlay */}
      {wallMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wall clock display"
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-neutral-950 p-8 text-white sm:p-14"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
              TimePilot Wall Clock
            </span>
            <button
              type="button"
              onClick={() => setWallMode(false)}
              className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium transition-colors hover:bg-white/10"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>

          <div className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 gap-10 py-10 sm:grid-cols-2 lg:gap-14">
            {pinnedCities.slice(0, 6).map((city) => (
              <div key={city.citySlug} className="border-t border-white/15 pt-6">
                <p className="text-base font-medium text-neutral-400">
                  {city.name} ·{' '}
                  <span className="font-mono text-sm text-neutral-500">
                    {now ? getTimezoneAbbreviation(city.timezone) : ''}
                  </span>
                </p>
                <p className="mt-2 font-mono text-5xl font-semibold tracking-tight tabular-nums text-white sm:text-7xl">
                  {now ? formatClockText(now, city.timezone, use24h, showSeconds) : '--:--:--'}
                </p>
                <p className="mt-2 text-sm text-neutral-500">
                  {now ? getTimeParts(now, city.timezone).shortDate : ''}
                </p>
              </div>
            ))}
          </div>

          <p className="text-center font-mono text-xs text-neutral-600">
            Press Esc to return to TimePilot
          </p>
        </div>
      )}
    </div>
  );
}
