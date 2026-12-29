'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Plus, X } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { getTimezoneAbbreviation, getTimezoneOffset, getUTCOffsetString } from '@/lib/timezone-utils';
import { useDashboard } from './dashboard-provider';

export function DashboardClocksClient() {
  const { preferences, togglePinnedCity } = useDashboard();
  const [now, setNow] = useState<Date | null>(null);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pinnedCities = preferences.pinnedCitySlugs
    .map((slug) => cities.find((c) => c.citySlug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const suggestions = search.trim()
    ? cities
        .filter(
          (c) =>
            !preferences.pinnedCitySlugs.includes(c.citySlug) &&
            (`${c.name} ${c.country}`.toLowerCase().includes(search.toLowerCase()))
        )
        .slice(0, 6)
    : [];

  const copyTime = async (slug: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(slug);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">World Clock Board</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Pin up to 8 key cities for your team and clients. Saved automatically.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pin another city..."
            className="h-10 w-full border border-white/20 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
          />
          {suggestions.length > 0 && (
            <div className="absolute right-0 z-20 mt-1 w-full border border-white/20 bg-neutral-950 shadow-xl">
              {suggestions.map((c) => (
                <button
                  key={c.citySlug}
                  type="button"
                  onClick={() => {
                    togglePinnedCity(c.citySlug);
                    setSearch('');
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-neutral-200 hover:bg-white/10"
                >
                  <span>
                    {c.name}, <span className="text-neutral-400">{c.country}</span>
                  </span>
                  <Plus className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {pinnedCities.map((city) => {
          const timeText = now
            ? new Intl.DateTimeFormat('en-US', {
                timeZone: city.timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: preferences.clockFormat === '12h',
              }).format(now)
            : '--:--:--';
          const dateText = now
            ? new Intl.DateTimeFormat('en-US', {
                timeZone: city.timezone,
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              }).format(now)
            : '';
          const abbr = now ? getTimezoneAbbreviation(city.timezone) : '';
          const offset = now ? getUTCOffsetString(getTimezoneOffset(city.timezone, now)) : '';

          return (
            <div
              key={city.citySlug}
              className="border border-white/10 bg-neutral-900/60 p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-white">{city.name}</h2>
                  <p className="text-xs text-neutral-400">
                    {city.country} · {abbr} ({offset})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => togglePinnedCity(city.citySlug)}
                  aria-label={`Unpin ${city.name}`}
                  className="text-neutral-500 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-white">
                  {timeText}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-neutral-400">
                  <span>{dateText}</span>
                  <button
                    type="button"
                    onClick={() => copyTime(city.citySlug, `${city.name}: ${timeText} ${abbr} (${dateText})`)}
                    className="inline-flex items-center gap-1 text-neutral-300 hover:text-white"
                  >
                    {copied === city.citySlug ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-green-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
