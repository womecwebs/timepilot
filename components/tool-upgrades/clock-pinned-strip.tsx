'use client';

import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, X } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { getTimezoneAbbreviation } from '@/lib/timezone-utils';
import { getPinnedCitySlugs, togglePinnedCity } from '@/lib/user-pins';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { COCKPIT_BTN_GHOST, COCKPIT_SELECT_CLS } from '@/components/tool-cockpit';

function getSolarRatio(date: Date, timezone: string): { hour: number; pct: number; isDay: boolean } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const h = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10) % 24;
  const m = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  const total = h + m / 60;
  return { hour: h, pct: (total / 24) * 100, isDay: h >= 6 && h < 18 };
}

export function ClockPinnedStrip() {
  const [pinned, setPinned] = useState<string[]>(['london', 'new-york', 'dubai', 'tokyo']);
  const [now, setNow] = useState<Date | null>(null);
  const [use24h, setUse24h] = useState(true);
  const [showSeconds, setShowSeconds] = useState(true);
  const [wallMode, setWallMode] = useState(false);

  useEffect(() => {
    setPinned(getPinnedCitySlugs());
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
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
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const formatClock = (date: Date, tz: string) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: showSeconds ? '2-digit' : undefined,
      hour12: !use24h,
    }).format(date);

  const pinnedCities = pinned
    .map((slug) => cities.find((c) => c.citySlug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <>
      <div className="border-b border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-neutral-900/60 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold text-white">Pinned Cities</span>
            <span className="font-mono text-[11px] text-neutral-500">
              {pinned.length}/8 · Press <kbd className="border border-white/15 px-1 text-neutral-300">/</kbd> to search
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setUse24h((v) => !v)}
                className="px-2 py-0.5 font-mono text-white hover:bg-white/10"
              >
                {use24h ? '24h' : '12h'}
              </button>
              <button
                type="button"
                onClick={() => setShowSeconds((v) => !v)}
                className={`px-2 py-0.5 font-mono transition-colors ${
                  showSeconds ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                :sec
              </button>
            </div>
            <button
              type="button"
              onClick={() => setWallMode(true)}
              className={`${COCKPIT_BTN_GHOST} h-7 px-2.5 text-[11px]`}
            >
              <Maximize2 className="h-3 w-3" />
              Wall Mode
            </button>
            <SaveToDashboardLink href="/dashboard/clocks" label="Sync" className="h-7 px-2.5 text-[11px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
          {pinnedCities.map((city) => {
            const solar = now ? getSolarRatio(now, city.timezone) : { hour: 12, pct: 50, isDay: true };
            return (
              <div key={city.citySlug} className="bg-neutral-950 px-4 py-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{city.name}</p>
                    <p className="text-[10px] font-mono text-neutral-500">
                      {getTimezoneAbbreviation(city.timezone)} · {solar.isDay ? 'Day' : 'Night'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPinned(togglePinnedCity(city.citySlug))}
                    aria-label={`Unpin ${city.name}`}
                    className="text-neutral-600 hover:text-white transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-mono text-xl font-bold tabular-nums text-white">
                  {now ? formatClock(now, city.timezone) : '--:--:--'}
                </p>
                <div className="relative h-1 w-full overflow-hidden bg-neutral-800">
                  <div
                    className="absolute top-0 bottom-0 bg-neutral-500/45"
                    style={{ left: '25%', width: '50%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white"
                    style={{ left: `${solar.pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {pinned.length < 8 && (
          <div className="border-t border-white/10 bg-neutral-900/30 px-4 py-2 flex items-center gap-2">
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) setPinned(togglePinnedCity(e.target.value));
              }}
              className={`${COCKPIT_SELECT_CLS} h-8 w-auto min-w-[210px] text-xs`}
            >
              <option value="">+ Pin city ({pinned.length}/8)...</option>
              {cities
                .filter((c) => !pinned.includes(c.citySlug))
                .map((c) => (
                  <option key={c.citySlug} value={c.citySlug}>
                    {c.name}, {c.country}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {/* Fullscreen Wall / TV Clock Overlay */}
      {wallMode && (
        <div className="fixed inset-0 z-[120] bg-neutral-950 text-white p-6 sm:p-12 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-neutral-400">
              TimePilot Wall Clock Mode
            </span>
            <button
              type="button"
              onClick={() => setWallMode(false)}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Exit (Esc)
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 max-w-6xl mx-auto w-full my-auto py-8">
            {pinnedCities.slice(0, 6).map((city) => (
              <div key={city.citySlug} className="border-t border-white/15 pt-5">
                <p className="text-lg text-neutral-400 font-medium">
                  {city.name}{' '}
                  <span className="text-sm font-mono text-neutral-500">
                    {getTimezoneAbbreviation(city.timezone)}
                  </span>
                </p>
                <p className="mt-1 font-mono text-5xl sm:text-7xl font-bold tabular-nums tracking-tight text-white">
                  {now ? formatClock(now, city.timezone) : '--:--:--'}
                </p>
              </div>
            ))}
          </div>
          <p className="text-center font-mono text-[11px] text-neutral-600">
            timepilots.netlify.app
          </p>
        </div>
      )}
    </>
  );
}
