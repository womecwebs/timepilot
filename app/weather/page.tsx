'use client';

import { useEffect, useMemo, useState } from 'react';
import { CloudSun, X } from 'lucide-react';
import { CitySearch } from '@/components/city-search';
import { WeatherCard } from '@/components/weather-card';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import {
  AdLeaderboard728x90,
  AdBanner320x100,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import { City, cities } from '@/lib/timezone-data';
import { getSunriseSunset } from '@/lib/timezone-utils';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitFooterBar,
} from '@/components/tool-cockpit';

function parseClockMinutes(clock: string): number | null {
  const m = clock.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  if (m[3]) {
    const isPm = m[3].toUpperCase() === 'PM';
    if (isPm && h !== 12) h += 12;
    if (!isPm && h === 12) h = 0;
  }
  return h * 60 + min;
}

export default function WeatherPage() {
  const [city, setCity] = useState<City>(cities[0]);
  const [compareCity, setCompareCity] = useState<City | null>(null);
  const [todayDate, setTodayDate] = useState<Date | null>(null);

  useEffect(() => {
    setTodayDate(new Date());
    const params = new URLSearchParams(window.location.search);
    const selected = cities.find((item) => item.citySlug === params.get('city'));
    if (selected) setCity(selected);
    const second = cities.find((item) => item.citySlug === params.get('compare'));
    if (second) setCompareCity(second);
  }, []);

  const daylightDelta = useMemo(() => {
    if (!todayDate) return null;
    const sunA = getSunriseSunset(city.latitude, city.longitude, todayDate, city.timezone);
    const srA = parseClockMinutes(sunA.sunrise);
    const ssA = parseClockMinutes(sunA.sunset);
    const durA = srA !== null && ssA !== null ? (ssA - srA + 1440) % 1440 : null;
    if (!compareCity) return { primary: durA, compare: null, diff: null };
    const sunB = getSunriseSunset(compareCity.latitude, compareCity.longitude, todayDate, compareCity.timezone);
    const srB = parseClockMinutes(sunB.sunrise);
    const ssB = parseClockMinutes(sunB.sunset);
    const durB = srB !== null && ssB !== null ? (ssB - srB + 1440) % 1440 : null;
    return {
      primary: durA,
      compare: durB,
      diff: durA !== null && durB !== null ? durA - durB : null,
    };
  }, [city, compareCity, todayDate]);

  const fmtDur = (mins: number | null) =>
    mins === null ? '--' : `${Math.floor(mins / 60)}h ${Math.round(mins % 60)}m`;

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot World Weather & Daylight Compare"
        description="Compare live coordinate-based weather forecasts, 7-day outlooks, local times, and daylight duration deltas side-by-side."
        url={canonicalUrl('/weather')}
        featureList={[
          '7-day local weather forecast',
          'Side-by-side 2-city weather comparison',
          'Daylight duration comparison',
          'Synchronized local timezone context',
        ]}
      />
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <CloudSun className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          World Weather Forecast
        </h1>
        <p className="text-muted-foreground mt-2.5 max-w-2xl mx-auto">
          Current model conditions and a seven-day forecast alongside each city&rsquo;s local timezone.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={5} />}
        sidebar={<AdSkyscraper300x600 startIndex={5} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={2} />
            <section className="border-t border-border pt-6 space-y-2">
              <h2 className="text-xl font-bold">About this forecast</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Forecasts are coordinate-based model estimates supplied by Open-Meteo, not observations from a specific airport station. Conditions can change quickly; use official local warnings for safety-critical decisions.
              </p>
            </section>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="weather" />}
      >
        <CockpitFrame>
          <CockpitHeader
            title="Weather & Daylight Compare"
            meta={
              compareCity
                ? `${city.name} vs ${compareCity.name}`
                : `${city.name} · 7-day coordinate forecast`
            }
            actions={<SaveToDashboardLink href="/dashboard/clocks" label="Save" className="h-9" />}
          />

          <CockpitSubBar className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <CitySearch
              variant="cockpit"
              placeholder={`Primary city (${city.name})...`}
              redirectOnClick={false}
              onSelect={setCity}
            />
            <div className="flex items-center gap-1.5">
              <CitySearch
                variant="cockpit"
                placeholder={compareCity ? `Comparing ${compareCity.name}...` : 'Compare 2nd city (optional)...'}
                redirectOnClick={false}
                onSelect={setCompareCity}
                className="flex-1"
              />
              {compareCity && (
                <button
                  type="button"
                  onClick={() => setCompareCity(null)}
                  aria-label="Clear comparison city"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 bg-neutral-900 text-neutral-400 hover:border-white/40 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </CockpitSubBar>

          <div className="p-4">
            <div className={compareCity ? 'grid grid-cols-1 lg:grid-cols-2 gap-4' : ''}>
              <WeatherCard
                variant="cockpit"
                city={city.name}
                citySlug={city.citySlug}
                latitude={city.latitude}
                longitude={city.longitude}
                timezone={city.timezone}
                detailed={!compareCity}
              />
              {compareCity && (
                <WeatherCard
                  variant="cockpit"
                  city={compareCity.name}
                  citySlug={compareCity.citySlug}
                  latitude={compareCity.latitude}
                  longitude={compareCity.longitude}
                  timezone={compareCity.timezone}
                />
              )}
            </div>
          </div>

          <CockpitFooterBar
            left={
              daylightDelta && daylightDelta.primary !== null ? (
                <span className="font-mono text-[11px] tabular-nums">
                  Daylight: {city.name} {fmtDur(daylightDelta.primary)}
                  {compareCity && daylightDelta.compare !== null && (
                    <> · {compareCity.name} {fmtDur(daylightDelta.compare)}</>
                  )}
                </span>
              ) : (
                <span>Open-Meteo coordinate model</span>
              )
            }
            right={
              compareCity && daylightDelta && daylightDelta.diff !== null ? (
                <span className="font-mono text-[11px] text-white tabular-nums">
                  {city.name} has {fmtDur(Math.abs(daylightDelta.diff))}{' '}
                  {daylightDelta.diff >= 0 ? 'more' : 'less'} daylight
                </span>
              ) : undefined
            }
          />
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
