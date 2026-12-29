'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  findBestMeetingTimes,
} from '@/lib/timezone-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CalendarDays,
  Users,
  Plus,
  X,
  Check,
  Copy,
  AlertCircle,
  Vote,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';

interface CitySelection extends City {
  selected: boolean;
}

export default function MeetingPlannerPage() {
  const [citiesList, setCitiesList] = useState<CitySelection[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [priorityMode, setPriorityMode] = useState<'equal' | 'early' | 'client'>('equal');
  const [copiedTop, setCopiedTop] = useState(false);

  useEffect(() => {
    const defaults = ['london', 'new-york', 'tokyo']
      .map((slug) => cities.find((c) => c.citySlug === slug))
      .filter((c): c is City => Boolean(c))
      .map((c) => ({ ...c, selected: true }));
    if (defaults.length >= 2) {
      setCitiesList(defaults);
      setShowResults(true);
    }
  }, []);

  const addCity = (city: City) => {
    if (!citiesList.some((c) => c.id === city.id)) {
      setCitiesList([...citiesList, { ...city, selected: true }]);
    }
  };

  const removeCity = (cityId: string) => {
    setCitiesList(citiesList.filter((c) => c.id !== cityId));
  };

  const calculateMeetingTimes = () => {
    if (citiesList.length >= 2) {
      setShowResults(true);
    }
  };

  const activeCities = citiesList.filter((c) => c.selected);
  const rawSuggestions = findBestMeetingTimes(activeCities);
  const meetingSuggestions = rawSuggestions.slice().sort((a, b) => {
    if (priorityMode === 'early') return a.time.localeCompare(b.time);
    if (priorityMode === 'client') return b.overlapHours - a.overlapHours || b.time.localeCompare(a.time);
    return b.overlapHours - a.overlapHours;
  });

  const copyTopThree = async () => {
    const top = meetingSuggestions.slice(0, 3);
    if (!top.length) return;
    const text = [
      `Meeting options (${activeCities.map((c) => c.name).join(', ')}) · Priority: ${priorityMode}`,
      ...top.map((s, i) => `${i + 1}. ${s.time} (${s.overlapHours}h overlap)`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTop(true);
      setTimeout(() => setCopiedTop(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Meeting Planner"
        description="Find fair multi-city meeting windows across global time zones with priority weighting, visual overlap timelines, and async poll export."
        url={canonicalUrl('/meeting-planner')}
        featureList={[
          'Multi-city business-hour overlap finder',
          'Fairness priority weighting modes',
          'Copy top 3 meeting options',
          'One-click async poll handoff',
        ]}
      />
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <CalendarDays className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Meeting Planner
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Find the best meeting times across multiple time zones. Add cities to see
          the most convenient times that work for everyone.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={2} />}
        sidebar={<AdSkyscraper300x600 startIndex={2} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={5} />
            <div>
              <h2 className="text-xl font-bold mb-4">How to Use</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  <strong className="text-foreground">1. Add cities:</strong> Search for or click
                  to add cities where your meeting participants are located.
                </p>
                <p>
                  <strong className="text-foreground">2. Review timeline:</strong> See a visual
                  representation of business hours across all selected cities.
                </p>
                <p>
                  <strong className="text-foreground">3. Select meeting time:</strong> Choose from
                  the suggested times that work for everyone.
                </p>
              </div>
            </div>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="meeting-planner" />}
      >

      {/* City Selection */}
      <Card className="max-w-3xl mx-auto mb-8">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Add Participants ({citiesList.length} cities)
          </CardTitle>
          <SaveToDashboardLink href="/dashboard/scrubber" label="Save to Dashboard" />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search */}
          <CitySearch
            placeholder="Search for a city..."
            redirectOnClick={false}
            onSelect={addCity}
          />

          {/* Selected Cities */}
          {citiesList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">
                Selected Cities
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {citiesList.map((city) => (
                  <div
                    key={city.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/50"
                  >
                    <div>
                      <div className="font-medium">{city.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {getTimezoneAbbreviation(city.timezone)} | {city.timezone}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCity(city.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add Popular Cities */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">
              Quick Add Popular Cities
            </h3>
            <div className="flex flex-wrap gap-2">
              {['london', 'new-york', 'tokyo', 'dubai', 'sydney', 'singapore', 'paris', 'berlin'].map((id) => {
                const city = cities.find((c) => c.id === id);
                if (!city || citiesList.some((c) => c.id === id)) return null;
                return (
                  <Badge
                    key={id}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                    onClick={() => addCity(city)}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {city.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Calculate Button */}
          <Button
            onClick={calculateMeetingTimes}
            disabled={citiesList.length < 2}
            className="w-full"
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            Find Best Meeting Times
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {showResults && citiesList.length >= 2 && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Visual Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>24-Hour Timeline (All Cities)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeCities.map((city) => (
                  <div key={city.id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{city.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {city.businessHoursStart} - {city.businessHoursEnd}
                      </span>
                    </div>
                    <div className="h-6 rounded-lg bg-muted relative overflow-hidden">
                      {[0, 6, 12, 18, 24].map((h) => (
                        <div
                          key={h}
                          className="absolute top-0 bottom-0 w-px bg-border"
                          style={{ left: `${(h / 24) * 100}%` }}
                        />
                      ))}
                      <div
                        className="absolute top-0 bottom-0 bg-primary/40 rounded"
                        style={{
                          left: `${(parseInt(city.businessHoursStart) / 24) * 100}%`,
                          width: `${((parseInt(city.businessHoursEnd) - parseInt(city.businessHoursStart)) / 24) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Meeting Suggestions */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle>Recommended Meeting Times</CardTitle>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'equal', label: 'Equal Fairness' },
                  { id: 'early', label: 'Protect Early Birds' },
                  { id: 'client', label: 'Client-First' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setPriorityMode(mode.id as 'equal' | 'early' | 'client')}
                    className={`border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      priorityMode === mode.id
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              {meetingSuggestions.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-green-500" />
                      All times shown are within business hours for all selected cities
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={copyTopThree}>
                        {copiedTop ? <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                        {copiedTop ? 'Copied Top 3' : 'Copy Top 3 Options'}
                      </Button>
                      <Button size="sm" asChild variant="outline">
                        <Link href="/poll">
                          <Vote className="mr-1.5 h-3.5 w-3.5" />
                          Send Top 3 to Poll
                        </Link>
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {meetingSuggestions.slice(0, 12).map((suggestion, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg border bg-green-500/10 border-green-500/30"
                      >
                        <div className="font-semibold">{suggestion.time}</div>
                        <div className="text-sm text-muted-foreground">
                          {suggestion.overlapHours}h of overlap available
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No Overlapping Hours Found</h3>
                  <p className="text-muted-foreground">
                    The selected cities don&apos;t have overlapping business hours.
                    Try selecting cities in nearer time zones, or consider flexible
                    meeting times outside standard hours.
                  </p>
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
