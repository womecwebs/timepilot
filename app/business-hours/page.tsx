'use client';

import { useEffect, useState } from 'react';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import { isBusinessHours, getTimezoneAbbreviation, observesDST } from '@/lib/timezone-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Briefcase,
  Globe,
  Plus,
  X,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { MarketsTicker } from '@/components/tool-upgrades/markets-ticker';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  COCKPIT_CHIP_CLS,
  COCKPIT_CHIP_ACTIVE_CLS,
} from '@/components/tool-cockpit';

const SUN_THU_COUNTRIES = new Set(['UAE', 'United Arab Emirates', 'Qatar', 'Saudi Arabia', 'Israel', 'Egypt']);

export default function BusinessHoursPage() {
  const [selectedCities, setSelectedCities] = useState<City[]>([]);
  const [filterMode, setFilterMode] = useState<'all' | 'open' | 'sun-thu' | 'no-dst' | 'closing'>('all');

  useEffect(() => {
    const defaults = ['london', 'new-york', 'dubai', 'tokyo', 'singapore', 'sydney']
      .map((slug) => cities.find((c) => c.citySlug === slug))
      .filter((c): c is City => Boolean(c));
    setSelectedCities(defaults);
  }, []);

  const addCity = (city: City) => {
    if (!selectedCities.some((c) => c.id === city.id)) {
      setSelectedCities([...selectedCities, city]);
    }
  };

  const removeCity = (cityId: string) => {
    setSelectedCities(selectedCities.filter((c) => c.id !== cityId));
  };

  const isClosingSoon = (city: City): boolean => {
    if (!isBusinessHours(city)) return false;
    const endHour = parseInt(city.businessHoursEnd, 10) || 17;
    const localHour =
      parseInt(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: city.timezone,
          hour: '2-digit',
          hourCycle: 'h23',
        }).format(new Date()),
        10
      ) % 24;
    return endHour - localHour <= 2 && endHour - localHour >= 0;
  };

  const visibleCities = selectedCities.filter((city) => {
    if (filterMode === 'open') return isBusinessHours(city);
    if (filterMode === 'sun-thu') return SUN_THU_COUNTRIES.has(city.country);
    if (filterMode === 'no-dst') return !observesDST(city.timezone);
    if (filterMode === 'closing') return isClosingSoon(city);
    return true;
  });

  const openCount = selectedCities.filter((c) => isBusinessHours(c)).length;

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Business Hours & Markets Checker"
        description="Check live business hours, financial exchange status, Sun–Thu workweeks, and DST rules across global cities."
        url={canonicalUrl('/business-hours')}
        featureList={[
          'Live global financial markets ticker',
          'Open Now and Closing Soon filters',
          'Sun–Thu workweek filtering',
          'No-DST hub filtering',
        ]}
      />
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <Briefcase className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Business Hours Checker
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Check if businesses are open in any city around the world. Perfect for
          calling international offices, clients, or partners.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={3} />}
        sidebar={<AdSkyscraper300x600 startIndex={3} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={0} />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Understanding Business Hours Worldwide
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  <strong>Standard Hours:</strong> Most businesses operate from 9 AM to 5 PM
                  local time, Monday through Friday. However, this varies significantly by region.
                </p>
                <p>
                  <strong>Middle East:</strong> In many Middle Eastern countries like Dubai and
                  Doha, business hours often start earlier (8 AM) and may include Sunday-Thursday
                  work weeks.
                </p>
                <p>
                  <strong>Asia:</strong> In cities like Tokyo and Seoul, business hours often
                  extend to 6 PM or later. Some countries have lunch breaks from 12-1 PM.
                </p>
                <p>
                  <strong>Europe:</strong> Many European countries observe longer lunch breaks,
                  with some businesses closing from 1-3 PM in countries like Italy and Spain.
                </p>
              </CardContent>
            </Card>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="business-hours" />}
      >
        <CockpitFrame>
          <CockpitHeader
            title="Business Hours & Markets"
            meta={`${openCount}/${selectedCities.length} offices open right now`}
            actions={
              <SaveToDashboardLink href="/dashboard/clocks" label="Save" className="h-9" />
            }
          />

          <MarketsTicker />

          <CockpitSubBar>
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all', label: `All (${selectedCities.length})` },
                { id: 'open', label: 'Open Now' },
                { id: 'sun-thu', label: 'Sun–Thu' },
                { id: 'no-dst', label: 'No DST' },
                { id: 'closing', label: 'Closing Soon' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() =>
                    setFilterMode(chip.id as 'all' | 'open' | 'sun-thu' | 'no-dst' | 'closing')
                  }
                  className={filterMode === chip.id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <div className="w-full sm:w-64">
              <CitySearch
                variant="cockpit"
                placeholder="Add city..."
                redirectOnClick={false}
                onSelect={addCity}
              />
            </div>
          </CockpitSubBar>

          {/* Quick Add strip */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-neutral-900/30 px-4 py-2">
            <span className="text-[10px] uppercase tracking-wider text-neutral-500 mr-1">Quick add:</span>
            {['london', 'new-york', 'tokyo', 'dubai', 'sydney', 'singapore', 'paris', 'berlin', 'mumbai'].map((id) => {
              const city = cities.find((c) => c.id === id);
              if (!city || selectedCities.some((c) => c.id === id)) return null;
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

          {visibleCities.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-neutral-400">
              No cities match the selected filter right now. Switch back to All.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10">
              {visibleCities.map((city) => {
                const isOpen = isBusinessHours(city);
                const tzAbbr = getTimezoneAbbreviation(city.timezone);
                return (
                  <div
                    key={city.id}
                    className="bg-neutral-950 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              isOpen ? 'bg-emerald-400' : 'bg-neutral-600'
                            }`}
                          />
                          <h3 className="truncate text-sm font-semibold text-white">{city.name}</h3>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                          {city.country}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCity(city.id)}
                        aria-label={`Remove ${city.name}`}
                        className="text-neutral-600 hover:text-white transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px]">
                      <span className="text-neutral-300 tabular-nums">
                        {city.businessHoursStart}–{city.businessHoursEnd} {tzAbbr}
                      </span>
                      <span className={isOpen ? 'text-emerald-400 font-semibold' : 'text-neutral-500'}>
                        {isOpen ? 'OPEN' : 'CLOSED'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
