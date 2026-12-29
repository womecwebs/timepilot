'use client';

import { useState } from 'react';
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
import { Slider } from '@/components/ui/slider';
import {
  Calculator,
  Clock,
  Globe,
  Briefcase,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';

export default function TimeDifferencePage() {
  const [city1, setCity1] = useState<City | null>(null);
  const [city2, setCity2] = useState<City | null>(null);
  const [result, setResult] = useState<{
    diff: number;
    overlap: ReturnType<typeof calculateWorkingHoursOverlap>;
  } | null>(null);

  const handleCalculate = () => {
    if (!city1 || !city2) return;

    const diff = getTimeDifference(city1, city2);
    const overlap = calculateWorkingHoursOverlap(city1, city2);

    setResult({ diff, overlap });
  };

  const quickComparison = city1 && city2 ? (
    `${city1.name} (${getUTCOffsetString(getTimezoneOffset(city1.timezone))}) and ${city2.name} (${getUTCOffsetString(getTimezoneOffset(city2.timezone))})`
  ) : null;

  return (
    <main className="w-full">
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
        <CardHeader>
          <CardTitle>Compare Two Cities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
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
            onClick={handleCalculate}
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
        </div>
      )}

      </FocusToolShell>
    </main>
  );
}
