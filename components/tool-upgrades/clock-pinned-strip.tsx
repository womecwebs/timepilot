'use client';

import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Plus, X } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { getTimezoneAbbreviation } from '@/lib/timezone-utils';
import { getPinnedCitySlugs, togglePinnedCity } from '@/lib/user-pins';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';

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

  const formatTime = (date: Date, tz: string) =>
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
      <div className="mb-6 rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">My Pinned Cities</h2>
            <p className="text-[11px] text-muted-foreground">
              Saved in your browser · Press <kbd className="font-mono border border-border px-1">/</kbd> to jump to search
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-border bg-background p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setUse24h((v) => !v)}
                className="px-2 py-1 font-mono font-medium text-foreground hover:bg-muted"
              >
                {use24h ? '24h' : '12h'}
              </button>
              <button
                type="button"
                onClick={() => setShowSeconds((v) => !v)}
                className={`border-l border-border px-2 py-1 font-mono ${
                  showSeconds ? 'bg-foreground text-background font-semibold' : 'text-muted-foreground'
                }`}
              >
                :sec
              </button>
            </div>
            <button
              type="button"
              onClick={() => setWallMode(true)}
              className="inline-flex h-7 items-center gap-1 border border-border bg-background px-2.5 text-[11px] font-medium text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              <Maximize2 className="h-3 w-3" />
              TV / Wall Mode
            </button>
            <SaveToDashboardLink href="/dashboard/clocks" label="Sync" className="h-7 py-0" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pinnedCities.map((city) => {
            const solar = now ? getSolarRatio(now, city.timezone) : { hour: 12, pct: 50, isDay: true };
            return (
              <div key={city.citySlug} className="border border-border bg-background/70 p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{city.name}</p>
                    <p className="text-[11px] font-mono text-muted-foreground">
                      {getTimezoneAbbreviation(city.timezone)} · {solar.isDay ? 'Daylight' : 'Night'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPinned(togglePinnedCity(city.citySlug))}
                    aria-label={`Unpin ${city.name}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                  {now ? formatTime(now, city.timezone) : '--:--:--'}
                </p>
                {/* Solar day/night progress bar */}
                <div className="relative h-1.5 w-full overflow-hidden bg-neutral-800">
                  <div
                    className="absolute top-0 bottom-0 bg-amber-300/35"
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
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) setPinned(togglePinnedCity(e.target.value));
              }}
              className="h-8 border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="">+ Pin another city ({pinned.length}/8)...</option>
              {cities
                .filter((c) => !pinned.includes(c.citySlug))
                .map((c) => (
                  <option key={c.citySlug} value={c.citySlug}>
                    {c.name}, {c.country}
                  </option>
                ))}
            </select>
            <Plus className="h-3.5 w-3.5 text-muted-foreground hidden sm:inline" />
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
                  {city.name} <span className="text-sm font-mono text-neutral-500">{getTimezoneAbbreviation(city.timezone)}</span>
                </p>
                <p className="mt-1 font-mono text-5xl sm:text-7xl font-bold tabular-nums tracking-tight text-white">
                  {now ? formatTime(now, city.timezone) : '--:--:--'}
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
