'use client';

import { useMemo, useState } from 'react';
import { cities, City } from '@/lib/timezone-data';
import {
  getTimezoneOffset,
  parseTimeToHours,
  getUTCOffsetString,
} from '@/lib/timezone-utils';
import { scoreMeetingTimes, formatLocalSlot } from '@/lib/scheduling-engine';
import { LiveClock } from '@/components/live-clock';
import { CitySearch } from '@/components/city-search';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Briefcase, CalendarDays, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const DEFAULT_TEAM: Array<{ id: string; role: string }> = [
  { id: 'london', role: 'Engineering' },
  { id: 'new-york', role: 'Product' },
  { id: 'tokyo', role: 'Design' },
  { id: 'singapore', role: 'Operations' },
  { id: 'berlin', role: 'Marketing' },
];

function getUtcSegments(city: City, date: Date): Array<{ left: number; width: number }> {
  const offset = getTimezoneOffset(city.timezone, date);
  const startUtc = parseTimeToHours(city.businessHoursStart) - offset;
  const endUtc = parseTimeToHours(city.businessHoursEnd) - offset;
  const duration = endUtc - startUtc;

  let normalizedStart = ((startUtc % 24) + 24) % 24;
  if (normalizedStart + duration <= 24) {
    return [{ left: (normalizedStart / 24) * 100, width: (duration / 24) * 100 }];
  }
  const firstWidth = 24 - normalizedStart;
  return [
    { left: (normalizedStart / 24) * 100, width: (firstWidth / 24) * 100 },
    { left: 0, width: ((duration - firstWidth) / 24) * 100 },
  ];
}

export function TeamPlannerClient() {
  const [members, setMembers] = useState<Array<{ city: City; role: string }>>(() =>
    DEFAULT_TEAM.map((item) => ({
      city: cities.find((c) => c.id === item.id)!,
      role: item.role,
    })).filter((item) => Boolean(item.city))
  );
  const [dateStr, setDateStr] = useState<string>(() => {
    const now = new Date();
    return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(
      now.getUTCDate()
    ).padStart(2, '0')}`;
  });
  const [duration, setDuration] = useState<number>(60);

  const selectedDate = useMemo(() => new Date(`${dateStr}T12:00:00Z`), [dateStr]);
  const memberCities = useMemo(() => members.map((m) => m.city), [members]);

  const topSlots = useMemo(() => {
    if (!memberCities.length) return [];
    const ranked = scoreMeetingTimes(memberCities, selectedDate, duration);
    // Keep distinct whole-hour or top-scoring windows for readability
    return ranked.slice(0, 6);
  }, [memberCities, selectedDate, duration]);

  const handleAddCity = (city: City) => {
    if (members.some((m) => m.city.id === city.id)) {
      toast.info(`${city.name} is already on your team.`);
      return;
    }
    if (members.length >= 8) {
      toast.warning('You can compare up to 8 team locations at once.');
      return;
    }
    setMembers((prev) => [...prev, { city, role: 'Team member' }]);
    toast.success(`Added ${city.name}`);
  };

  const handleRemoveCity = (id: string) => {
    if (members.length <= 2) {
      toast.info('Keep at least 2 cities to compare overlap.');
      return;
    }
    setMembers((prev) => prev.filter((m) => m.city.id !== id));
  };

  return (
    <div className="space-y-12">
      {/* Controls */}
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Configure your team
            </CardTitle>
            <CardDescription>
              Add or remove cities and choose a date to account for Daylight Saving Time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-4 items-end">
              <div>
                <label className="text-sm font-medium block mb-1">Add team city</label>
                <CitySearch
                  placeholder="Search a city to add..."
                  redirectOnClick={false}
                  onSelect={handleAddCity}
                />
              </div>
              <div>
                <label htmlFor="team-date" className="text-sm font-medium block mb-1">
                  Date
                </label>
                <input
                  id="team-date"
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="h-12 w-full rounded-lg border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="team-duration" className="text-sm font-medium block mb-1">
                  Duration
                </label>
                <select
                  id="team-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="h-12 w-full rounded-lg border bg-background px-3 text-sm"
                >
                  {[30, 60, 90, 120].map((min) => (
                    <option key={min} value={min}>
                      {min} min
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Team Clocks */}
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Team Current Time
            </CardTitle>
            <CardDescription>
              Live local clocks and UTC offsets on {dateStr}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {members.map(({ city, role }) => (
                <div
                  key={city.id}
                  className="p-4 rounded-lg border bg-muted/30 relative"
                >
                  {members.length > 2 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCity(city.id)}
                      aria-label={`Remove ${city.name}`}
                      className="h-7 w-7 absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  <div className="flex items-center justify-between gap-2 mb-1 pr-6">
                    <span className="font-medium truncate">{city.name}</span>
                    <span className="text-[11px] bg-primary/10 px-2 py-0.5 rounded whitespace-nowrap">
                      {role}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {getUTCOffsetString(getTimezoneOffset(city.timezone, selectedDate))}
                  </div>
                  <LiveClock city={city} size="sm" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Working Hours Timeline (Aligned to UTC) */}
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Working Hours Timeline (UTC Aligned)
            </CardTitle>
            <CardDescription>
              Each city&apos;s local business hours plotted against the 24-hour UTC axis for {dateStr}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {members.map(({ city }) => {
                const segments = getUtcSegments(city, selectedDate);
                return (
                  <div key={city.id} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{city.name}</span>
                      <span className="text-muted-foreground">
                        {city.businessHoursStart} – {city.businessHoursEnd} local
                      </span>
                    </div>
                    <div className="h-8 rounded-lg bg-muted relative overflow-hidden">
                      {[0, 6, 12, 18, 24].map((h) => (
                        <div
                          key={h}
                          className="absolute top-0 bottom-0 w-px bg-border"
                          style={{ left: `${(h / 24) * 100}%` }}
                        />
                      ))}
                      {segments.map((seg, idx) => (
                        <div
                          key={idx}
                          className="absolute top-0 bottom-0 bg-primary/50 rounded"
                          style={{
                            left: `${seg.left}%`,
                            width: `${seg.width}%`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-4">
              <span>00:00 UTC</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00 UTC</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* DST-Aware Recommended Meeting Times */}
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Top Recommended Meeting Windows
            </CardTitle>
            <CardDescription>
              Ranked dynamically for business-hour fit, sleep protection, and fairness
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {topSlots.map((slot) => (
                <div
                  key={`${slot.utcHour}-${slot.utcMinute}`}
                  className="p-4 rounded-lg border bg-muted/30 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-lg">
                      {String(slot.utcHour).padStart(2, '0')}:
                      {String(slot.utcMinute).padStart(2, '0')} UTC
                    </span>
                    <Badge
                      variant={
                        slot.quality === 'Excellent'
                          ? 'default'
                          : slot.quality === 'Good'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {slot.score}/100 · {slot.quality}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {slot.localTimes.map((lt) => (
                      <span
                        key={lt.city}
                        className={`text-xs px-2 py-0.5 rounded ${
                          lt.band === 'business'
                            ? 'bg-green-500/15 text-green-700 dark:text-green-300'
                            : lt.band === 'awake'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-red-500/15 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {lt.city}: {formatLocalSlot(lt)}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{slot.explanation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
