'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import {
  getTimeDifference,
  getUTCOffsetString,
  getTimezoneOffset,
  calculateWorkingHoursOverlap,
  getTimezoneAbbreviation,
} from '@/lib/timezone-utils';
import {
  Calculator,
  ArrowRight,
  ChevronRight,
  ArrowRightLeft,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { RecentPairsStrip } from '@/components/recent-pairs-strip';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { recordRecentPair } from '@/lib/user-pins';
import { canonicalUrl } from '@/lib/seo-config';
import { isTier1MeetingPair } from '@/lib/indexing-config';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
  CockpitFieldLabel,
  CockpitFooterBar,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_BTN_GHOST,
} from '@/components/tool-cockpit';

export default function TimeDifferencePage() {
  const [city1, setCity1] = useState<City | null>(null);
  const [city2, setCity2] = useState<City | null>(null);
  const [refYear, setRefYear] = useState(2026);
  const [activeTab, setActiveTab] = useState<'compare' | 'annual'>('compare');
  const [result, setResult] = useState<{
    diff: number;
    overlap: ReturnType<typeof calculateWorkingHoursOverlap>;
  } | null>(null);

  useEffect(() => {
    const now = new Date();
    setRefYear(now.getUTCFullYear());
    const london = cities.find((c) => c.citySlug === 'london') || null;
    const ny = cities.find((c) => c.citySlug === 'new-york') || null;
    setCity1(london);
    setCity2(ny);
    if (london && ny) {
      setResult({
        diff: getTimeDifference(london, ny),
        overlap: calculateWorkingHoursOverlap(london, ny),
      });
    }
  }, []);

  const handleCalculate = (c1 = city1, c2 = city2) => {
    if (!c1 || !c2) return;
    recordRecentPair(c1.citySlug, c2.citySlug);
    setResult({
      diff: getTimeDifference(c1, c2),
      overlap: calculateWorkingHoursOverlap(c1, c2),
    });
  };

  const swapCities = () => {
    if (!city1 || !city2) return;
    const next1 = city2;
    const next2 = city1;
    setCity1(next1);
    setCity2(next2);
    handleCalculate(next1, next2);
  };

  const monthlyGaps = useMemo(() => {
    if (!city1 || !city2) return [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((label, idx) => {
      const sample = new Date(Date.UTC(refYear, idx, 18, 12, 0, 0));
      const diff = getTimezoneOffset(city2.timezone, sample) - getTimezoneOffset(city1.timezone, sample);
      return { label, diff };
    });
  }, [city1, city2, refYear]);

  const baseGap = monthlyGaps.length ? monthlyGaps[0].diff : 0;

  const politeHours = useMemo(() => {
    if (!city1 || !city2 || !result) return [];
    const hours: number[] = [];
    for (let h1 = 8; h1 <= 21; h1++) {
      const h2 = ((h1 + result.diff) % 24 + 24) % 24;
      if (h2 >= 8 && h2 <= 21) hours.push(h1);
    }
    return hours;
  }, [city1, city2, result]);

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Time Difference Calculator"
        description="Calculate exact time difference, 12-month DST gap variation, polite calling windows, and working-hours overlap between any two cities."
        url={canonicalUrl('/time-difference')}
        featureList={[
          'Exact IANA hour difference',
          '12-month DST offset shift strip',
          'Polite calling window indicator',
          'Business hours overlap finder',
        ]}
      />
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <Calculator className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Time Difference Calculator
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Calculate the exact time difference between two cities and find overlapping
          business hours for meetings and calls.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={1} />}
        sidebar={<AdSkyscraper300x600 startIndex={1} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={4} />
            <div>
              <h2 className="text-xl font-bold mb-4">Popular Time Comparisons</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { c1: 'london', c2: 'new-york' },
                  { c1: 'dubai', c2: 'singapore' },
                  { c1: 'tokyo', c2: 'los-angeles' },
                  { c1: 'sydney', c2: 'london' },
                  { c1: 'paris', c2: 'tokyo' },
                  { c1: 'mumbai', c2: 'london' },
                  { c1: 'hong-kong', c2: 'new-york' },
                  { c1: 'berlin', c2: 'san-francisco' },
                ].map((pair) => {
                  const city1Data = cities.find((c) => c.id === pair.c1);
                  const city2Data = cities.find((c) => c.id === pair.c2);
                  if (!city1Data || !city2Data) return null;
                  return (
                    <Link
                      key={`${pair.c1}-${pair.c2}`}
                      href={`/time-difference/${city1Data.citySlug}/${city2Data.citySlug}`}
                      className="flex items-center justify-between p-4 border hover:border-primary transition-colors"
                    >
                      <div>
                        <span className="font-medium">{city1Data.name}</span>
                        <span className="text-muted-foreground mx-2">vs</span>
                        <span className="font-medium">{city2Data.name}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="time-difference" />}
      >
        <CockpitFrame>
          <CockpitHeader
            title="Time Difference"
            meta={
              city1 && city2 && result
                ? `${city1.name} vs ${city2.name} · ${Math.abs(result.diff)}h ${result.diff >= 0 ? 'ahead' : 'behind'}`
                : 'Side-by-side IANA delta and overlap'
            }
            actions={<SaveToDashboardLink href="/dashboard/converter" label="Save" className="h-9" />}
          />

          <CockpitSubBar>
            <CockpitTabs
              ariaLabel="Time difference views"
              active={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'compare', label: 'Compare' },
                { id: 'annual', label: `12-Month Gap (${refYear})` },
              ]}
            />
            <span className="font-mono text-[11px] text-neutral-500">
              {city1 && city2
                ? `${getUTCOffsetString(getTimezoneOffset(city1.timezone))} / ${getUTCOffsetString(getTimezoneOffset(city2.timezone))}`
                : ''}
            </span>
          </CockpitSubBar>

          <div className="p-4 space-y-4">
            <RecentPairsStrip
              onSelect={(fromSlug, toSlug) => {
                const c1 = cities.find((c) => c.citySlug === fromSlug) || null;
                const c2 = cities.find((c) => c.citySlug === toSlug) || null;
                setCity1(c1);
                setCity2(c2);
                if (c1 && c2) handleCalculate(c1, c2);
              }}
            />

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              <div>
                <CockpitFieldLabel>First City</CockpitFieldLabel>
                <CitySearch
                  variant="cockpit"
                  placeholder={city1 ? `${city1.name}, ${city1.country}` : 'Select first city...'}
                  redirectOnClick={false}
                  onSelect={(c) => {
                    setCity1(c);
                    if (city2) handleCalculate(c, city2);
                  }}
                />
                {city1 && (
                  <div className="mt-1 font-mono text-[11px] text-neutral-500">
                    {getTimezoneAbbreviation(city1.timezone)} · {getUTCOffsetString(getTimezoneOffset(city1.timezone))}
                  </div>
                )}
              </div>

              <div className="flex justify-center md:pb-5">
                <button
                  type="button"
                  onClick={swapCities}
                  disabled={!city1 || !city2}
                  aria-label="Swap cities"
                  className={`${COCKPIT_BTN_GHOST} w-9 px-0`}
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <CockpitFieldLabel>Second City</CockpitFieldLabel>
                <CitySearch
                  variant="cockpit"
                  placeholder={city2 ? `${city2.name}, ${city2.country}` : 'Select second city...'}
                  redirectOnClick={false}
                  onSelect={(c) => {
                    setCity2(c);
                    if (city1) handleCalculate(city1, c);
                  }}
                />
                {city2 && (
                  <div className="mt-1 font-mono text-[11px] text-neutral-500">
                    {getTimezoneAbbreviation(city2.timezone)} · {getUTCOffsetString(getTimezoneOffset(city2.timezone))}
                  </div>
                )}
              </div>
            </div>

            {activeTab === 'compare' && result && city1 && city2 && (
              <div className="space-y-4">
                {/* Hero delta + overlap KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
                  <div className="bg-neutral-900/50 p-4">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Time Gap</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {Math.abs(result.diff)}h
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {city2.name} is {result.diff >= 0 ? 'ahead' : 'behind'}
                    </div>
                  </div>
                  <div className="bg-neutral-900/50 p-4">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Work Overlap</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {result.overlap.length ? `${result.overlap[0].hours}h` : '0h'}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {result.overlap.length
                        ? `${result.overlap[0].start}–${result.overlap[0].end} (${city1.name})`
                        : 'No shared office window'}
                    </div>
                  </div>
                  <div className="bg-neutral-900/50 p-4">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Polite Call (08–21)</div>
                    <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                      {politeHours.length
                        ? `${String(politeHours[0]).padStart(2, '0')}:00–${String(politeHours[politeHours.length - 1] + 1).padStart(2, '0')}:00`
                        : 'None'}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {politeHours.length ? `${politeHours.length} awake hours` : 'Consider async note'}
                    </div>
                  </div>
                </div>

                {/* Compact 24h overlap timeline */}
                <div className="border border-white/10 bg-neutral-900/30 p-4 space-y-3">
                  {[
                    { city: city1, bar: 'bg-white/75' },
                    { city: city2, bar: 'bg-emerald-400/60' },
                  ].map(({ city, bar }) => (
                    <div key={city.id}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-neutral-200">{city.name}</span>
                        <span className="font-mono text-[11px] text-neutral-500">
                          {city.businessHoursStart}–{city.businessHoursEnd}
                        </span>
                      </div>
                      <div className="relative h-6 overflow-hidden bg-neutral-900 border border-white/10">
                        {[0, 6, 12, 18, 24].map((h) => (
                          <div
                            key={h}
                            className="absolute top-0 bottom-0 w-px bg-white/10"
                            style={{ left: `${(h / 24) * 100}%` }}
                          />
                        ))}
                        <div
                          className={`absolute top-0 bottom-0 ${bar}`}
                          style={{
                            left: `${(parseInt(city.businessHoursStart, 10) / 24) * 100}%`,
                            width: `${((parseInt(city.businessHoursEnd, 10) - parseInt(city.businessHoursStart, 10)) / 24) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between font-mono text-[10px] text-neutral-500">
                    <span>00:00</span>
                    <span>06:00</span>
                    <span>12:00</span>
                    <span>18:00</span>
                    <span>24:00</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'annual' && city1 && city2 && (
              <div className="space-y-3">
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-px bg-white/10 border border-white/10">
                  {monthlyGaps.map((m) => {
                    const shifted = Math.abs(m.diff - baseGap) > 0.01;
                    return (
                      <div
                        key={m.label}
                        className={`p-2 text-center ${
                          shifted ? 'bg-amber-500/20 text-amber-200' : 'bg-neutral-950 text-white'
                        }`}
                      >
                        <div className="text-[10px] uppercase text-neutral-400">{m.label}</div>
                        <div className="mt-0.5 font-mono text-xs font-bold tabular-nums">
                          {m.diff > 0 ? `+${m.diff}` : m.diff}h
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-neutral-400">
                  Sampled on the 18th of each month in {refYear}. Highlighted months reflect seasonal DST mismatches (e.g. 4h vs 5h).
                </p>
              </div>
            )}
          </div>

          {city1 && city2 && (
            <CockpitFooterBar
              left={
                <span>
                  {city1.name} vs {city2.name} · IANA seasonal rules
                </span>
              }
              right={
                <Link
                  href={
                    isTier1MeetingPair(city1.citySlug, city2.citySlug)
                      ? `/meeting-planner/${city1.citySlug}/${city2.citySlug}`
                      : '/meeting-planner'
                  }
                  className={COCKPIT_BTN_PRIMARY}
                >
                  Open Meeting Planner
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          )}
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
