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
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Calculator,
  Briefcase,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { RecentPairsStrip } from '@/components/recent-pairs-strip';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { recordRecentPair } from '@/lib/user-pins';
import { canonicalUrl } from '@/lib/seo-config';

export default function TimeDifferencePage() {
  const [city1, setCity1] = useState<City | null>(null);
  const [city2, setCity2] = useState<City | null>(null);
  const [refYear, setRefYear] = useState(2026);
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

    const diff = getTimeDifference(c1, c2);
    const overlap = calculateWorkingHoursOverlap(c1, c2);

    recordRecentPair(c1.citySlug, c2.citySlug);
    setResult({ diff, overlap });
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

  const quickComparison = city1 && city2 ? (
    `${city1.name} (${getUTCOffsetString(getTimezoneOffset(city1.timezone))}) and ${city2.name} (${getUTCOffsetString(getTimezoneOffset(city2.timezone))})`
  ) : null;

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

      {/* Input Card */}
      <Card className="max-w-3xl mx-auto mb-12">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle>Compare Two Cities</CardTitle>
          <SaveToDashboardLink href="/dashboard/difference" label="Save to Dashboard" />
        </CardHeader>
        <CardContent className="space-y-6">
          <RecentPairsStrip
            onSelect={(fromSlug, toSlug) => {
              const c1 = cities.find((c) => c.citySlug === fromSlug) || null;
              const c2 = cities.find((c) => c.citySlug === toSlug) || null;
              setCity1(c1);
              setCity2(c2);
              if (c1 && c2) handleCalculate(c1, c2);
            }}
          />
          {/* City 1 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">First City</label>
            <CitySearch
              placeholder="Select first city..."
              redirectOnClick={false}
              onSelect={setCity1}
              className="w-full"
            />
            {city1 && (
              <div className="text-sm text-muted-foreground">
                {city1.name}, {city1.country} - {getTimezoneAbbreviation(city1.timezone)}
              </div>
            )}
          </div>

          {/* City 2 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Second City</label>
            <CitySearch
              placeholder="Select second city..."
              redirectOnClick={false}
              onSelect={setCity2}
              className="w-full"
            />
            {city2 && (
              <div className="text-sm text-muted-foreground">
                {city2.name}, {city2.country} - {getTimezoneAbbreviation(city2.timezone)}
              </div>
            )}
          </div>

          {/* Calculate Button */}
          <Button
            onClick={() => handleCalculate()}
            disabled={!city1 || !city2}
            className="w-full"
          >
            <Calculator className="mr-2 h-4 w-4" />
            Calculate Difference
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      {result && city1 && city2 && (
        <div className="max-w-3xl mx-auto mb-12 space-y-6">
          {/* Main Result */}
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle>Time Difference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-5xl font-bold mb-4">
                  {Math.abs(result.diff)}
                  <span className="text-3xl ml-2">hours</span>
                </div>
                <p className="text-lg text-muted-foreground">
                  {city2.name} is <strong>{Math.abs(result.diff)} hours</strong>{' '}
                  {result.diff >= 0 ? 'ahead of' : 'behind'} {city1.name}
                </p>
                <div className="mt-4 text-sm text-muted-foreground">
                  {city1.name}: {getUTCOffsetString(getTimezoneOffset(city1.timezone))} |{' '}
                  {city2.name}: {getUTCOffsetString(getTimezoneOffset(city2.timezone))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>24-Hour Visual Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* City 1 Line */}
                <div>
                  <div className="text-sm font-medium mb-2">{city1.name}</div>
                  <div className="h-10 rounded-lg bg-muted relative overflow-hidden">
                    {[0, 6, 12, 18, 24].map((h) => (
                      <div
                        key={h}
                        className="absolute top-0 bottom-0 w-px bg-border"
                        style={{ left: `${(h / 24) * 100}%` }}
                      />
                    ))}
                    <div
                      className="absolute top-0 bottom-0 bg-primary/30 rounded"
                      style={{
                        left: `${(parseInt(city1.businessHoursStart) / 24) * 100}%`,
                        width: `${((parseInt(city1.businessHoursEnd) - parseInt(city1.businessHoursStart)) / 24) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>00:00</span>
                    <span className="text-primary">Business Hours</span>
                    <span>24:00</span>
                  </div>
                </div>

                {/* City 2 Line */}
                <div>
                  <div className="text-sm font-medium mb-2">{city2.name}</div>
                  <div className="h-10 rounded-lg bg-muted relative overflow-hidden">
                    {[0, 6, 12, 18, 24].map((h) => (
                      <div
                        key={h}
                        className="absolute top-0 bottom-0 w-px bg-border"
                        style={{ left: `${(h / 24) * 100}%` }}
                      />
                    ))}
                    <div
                      className="absolute top-0 bottom-0 bg-green-500/30 rounded"
                      style={{
                        left: `${(parseInt(city2.businessHoursStart) / 24) * 100}%`,
                        width: `${((parseInt(city2.businessHoursEnd) - parseInt(city2.businessHoursStart)) / 24) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>00:00</span>
                    <span className="text-green-600">Business Hours</span>
                    <span>24:00</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Business Hours Overlap */}
          <Card>
            <CardHeader>
              <CardTitle>
                <Briefcase className="inline mr-2 h-5 w-5" />
                Working Hours Overlap
              </CardTitle>
            </CardHeader>
            <CardContent>
              {result.overlap.length > 0 ? (
                <div className="space-y-2">
                  {result.overlap.map((o, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg bg-green-500/10 border border-green-500/30"
                    >
                      <div className="font-semibold text-green-700 dark:text-green-400">
                        {o.start} - {o.end} ({city1.name} time)
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {o.hours} hours of overlapping business hours in both cities
                      </div>
                    </div>
                  ))}
                  {quickComparison && (
                    <Link
                      href={`/meeting-planner/${city1.citySlug}/${city2.citySlug}`}
                      className="block mt-4"
                    >
                      <Button variant="outline" className="w-full">
                        Open Meeting Planner
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
                  <div className="font-semibold text-orange-700 dark:text-orange-400">
                    No Overlapping Business Hours
                  </div>
                  <div className="text-sm text-muted-foreground">
                    These cities&apos; business hours don&apos;t overlap without adjusting schedules.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 12-Month DST Gap Variation Strip */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">12-Month Time Gap ({refYear})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                {monthlyGaps.map((m) => {
                  const shifted = Math.abs(m.diff - baseGap) > 0.01;
                  return (
                    <div
                      key={m.label}
                      className={`border p-2 text-center ${
                        shifted
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                          : 'border-border bg-muted/30 text-foreground'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-muted-foreground">{m.label}</div>
                      <div className="font-mono text-xs font-bold">
                        {m.diff > 0 ? `+${m.diff}` : m.diff}h
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Sampled on the 18th of each month. Highlighted months reflect seasonal DST mismatches (e.g. 4h vs 5h).
              </p>
            </CardContent>
          </Card>

          {/* Polite Call Window Strip */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Polite Calling Window (08:00–21:00 Both Cities)</CardTitle>
            </CardHeader>
            <CardContent>
              {politeHours.length > 0 ? (
                <p className="text-sm text-foreground">
                  Best polite range in <strong>{city1.name}</strong>:{' '}
                  <span className="font-mono">
                    {String(politeHours[0]).padStart(2, '0')}:00–{String(politeHours[politeHours.length - 1] + 1).padStart(2, '0')}:00
                  </span>{' '}
                  ({politeHours.length} awake hours overlapping).
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No shared 08:00–21:00 window — consider async voice notes or scheduling a brief edge-hour check-in.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      </FocusToolShell>
    </main>
  );
}
