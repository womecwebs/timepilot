'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  findBestMeetingTimes,
} from '@/lib/timezone-utils';
import {
  CalendarDays,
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
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
  CockpitFooterBar,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_BTN_GHOST,
  COCKPIT_CHIP_CLS,
  COCKPIT_CHIP_ACTIVE_CLS,
} from '@/components/tool-cockpit';

interface CitySelection extends City {
  selected: boolean;
}

export default function MeetingPlannerPage() {
  const [citiesList, setCitiesList] = useState<CitySelection[]>([]);
  const [priorityMode, setPriorityMode] = useState<'equal' | 'early' | 'client'>('equal');
  const [activeTab, setActiveTab] = useState<'timeline' | 'suggestions'>('timeline');
  const [copiedTop, setCopiedTop] = useState(false);

  useEffect(() => {
    const defaults = ['london', 'new-york', 'tokyo']
      .map((slug) => cities.find((c) => c.citySlug === slug))
      .filter((c): c is City => Boolean(c))
      .map((c) => ({ ...c, selected: true }));
    if (defaults.length >= 2) {
      setCitiesList(defaults);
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

  const activeCities = citiesList.filter((c) => c.selected);
  const rawSuggestions = activeCities.length >= 2 ? findBestMeetingTimes(activeCities) : [];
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
        <CockpitFrame>
          <CockpitHeader
            title="Meeting Planner"
            meta={`${citiesList.length} participants · ${meetingSuggestions.length} overlapping slots`}
            actions={<SaveToDashboardLink href="/dashboard/scrubber" label="Save" className="h-9" />}
          />

          <CockpitSubBar>
            <CockpitTabs
              ariaLabel="Meeting planner views"
              active={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'timeline', label: '24h Timeline', count: activeCities.length },
                { id: 'suggestions', label: 'Top Suggestions', count: Math.min(meetingSuggestions.length, 12) },
              ]}
            />
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'equal', label: 'Equal Fairness' },
                { id: 'early', label: 'Protect Early' },
                { id: 'client', label: 'Client-First' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPriorityMode(mode.id as 'equal' | 'early' | 'client')}
                  className={priorityMode === mode.id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </CockpitSubBar>

          <div className="p-4 space-y-4">
            {/* Search + Participant chips */}
            <div className="space-y-2.5">
              <CitySearch
                variant="cockpit"
                placeholder="Add a participant city..."
                redirectOnClick={false}
                onSelect={addCity}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                {citiesList.map((city) => (
                  <span
                    key={city.id}
                    className="inline-flex h-7 items-center gap-1.5 border border-white/25 bg-neutral-900 px-2.5 text-xs text-white"
                  >
                    <span>{city.name}</span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {getTimezoneAbbreviation(city.timezone)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCity(city.id)}
                      aria-label={`Remove ${city.name}`}
                      className="text-neutral-500 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {['london', 'new-york', 'tokyo', 'dubai', 'sydney', 'singapore', 'paris', 'berlin'].map((id) => {
                  const city = cities.find((c) => c.id === id);
                  if (!city || citiesList.some((c) => c.id === id)) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => addCity(city)}
                      className={COCKPIT_CHIP_CLS}
                    >
                      <Plus className="h-2.5 w-2.5" />
                      {city.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeCities.length < 2 ? (
              <div className="border border-white/10 bg-neutral-900/30 p-8 text-center text-xs text-neutral-400">
                Add at least 2 cities to visualize overlap and calculate meeting windows.
              </div>
            ) : activeTab === 'timeline' ? (
              <div className="border border-white/10 bg-neutral-900/30 p-4 space-y-3">
                {activeCities.map((city) => (
                  <div key={city.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-white">
                        {city.name}{' '}
                        <span className="font-mono text-[10px] text-neutral-500">
                          {getTimezoneAbbreviation(city.timezone)}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-neutral-400">
                        {city.businessHoursStart}–{city.businessHoursEnd}
                      </span>
                    </div>
                    <div className="relative h-6 overflow-hidden border border-white/10 bg-neutral-950">
                      {[0, 6, 12, 18, 24].map((h) => (
                        <div
                          key={h}
                          className="absolute top-0 bottom-0 w-px bg-white/10"
                          style={{ left: `${(h / 24) * 100}%` }}
                        />
                      ))}
                      <div
                        className="absolute top-0 bottom-0 bg-white/65"
                        style={{
                          left: `${(parseInt(city.businessHoursStart, 10) / 24) * 100}%`,
                          width: `${((parseInt(city.businessHoursEnd, 10) - parseInt(city.businessHoursStart, 10)) / 24) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex justify-between font-mono text-[10px] text-neutral-500 pt-1">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>24:00</span>
                </div>
              </div>
            ) : meetingSuggestions.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
                {meetingSuggestions.slice(0, 12).map((suggestion, i) => (
                  <div key={i} className="bg-neutral-950 p-3.5 space-y-1">
                    <div className="font-mono text-sm font-bold text-white tabular-nums">
                      {suggestion.time}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      {suggestion.overlapHours}h overlap
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-white/10 bg-neutral-900/30 p-6 text-center space-y-2">
                <AlertCircle className="h-6 w-6 text-amber-400 mx-auto" />
                <p className="text-xs font-semibold text-white">No Overlapping Business Hours</p>
                <p className="text-xs text-neutral-400">
                  Selected cities don’t share standard office hours. Consider flexible or async check-ins.
                </p>
              </div>
            )}
          </div>

          <CockpitFooterBar
            left={
              <span>
                {meetingSuggestions.length > 0
                  ? `Showing ${Math.min(meetingSuggestions.length, 12)} shared slots · Priority: ${priorityMode}`
                  : 'Adjust participants to find overlap'}
              </span>
            }
            right={
              <>
                <button
                  type="button"
                  onClick={copyTopThree}
                  disabled={!meetingSuggestions.length}
                  className={COCKPIT_BTN_GHOST}
                >
                  {copiedTop ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedTop ? 'Copied Top 3' : 'Copy Top 3'}
                </button>
                <Link href="/poll" className={COCKPIT_BTN_PRIMARY}>
                  <Vote className="h-3.5 w-3.5" />
                  Send Top 3 to Poll
                </Link>
              </>
            }
          />
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
