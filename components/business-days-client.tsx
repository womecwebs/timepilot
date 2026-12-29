'use client';

import { useEffect, useMemo, useState } from 'react';
import { countryInfo } from '@/lib/country-info';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, CheckCircle2, Info, Plus, Minus, ArrowRight } from 'lucide-react';

interface HolidayItem {
  date: string;
  name: string;
  localName: string;
  global: boolean;
}

const COUNTRY_NAMES = Object.keys(countryInfo).sort();

function getWeekendDays(countryName: string): number[] {
  const info = countryInfo[countryName];
  if (!info) return [0, 6];
  if (info.weekend === 'Friday and Saturday') return [5, 6];
  return [0, 6]; // Sun=0, Sat=6 (covers standard Sat–Sun & UAE private Mon–Fri default)
}

function getYearsInRange(startIso: string, endIso: string): number[] {
  const y1 = Number(startIso.slice(0, 4));
  const y2 = Number(endIso.slice(0, 4));
  if (!y1 || !y2) return [2026];
  const lo = Math.min(y1, y2);
  const hi = Math.min(Math.max(y1, y2), lo + 3);
  const out: number[] = [];
  for (let y = lo; y <= hi; y++) out.push(y);
  return out;
}

function formatUtcDate(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

function formatReadable(iso: string): string {
  const dt = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function BusinessDaysClient() {
  const [mode, setMode] = useState<'between' | 'add'>('between');
  const [startDate, setStartDate] = useState<string>('2026-01-05');
  const [endDate, setEndDate] = useState<string>('2026-01-30');
  const [addCount, setAddCount] = useState<number>(15);
  const [direction, setDirection] = useState<'add' | 'sub'>('add');
  const [primaryCountry, setPrimaryCountry] = useState<string>('United States');
  const [compareEnabled, setCompareEnabled] = useState<boolean>(false);
  const [secondaryCountry, setSecondaryCountry] = useState<string>('United Kingdom');

  const [holidayCache, setHolidayCache] = useState<Record<string, HolidayItem[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchWarning, setFetchWarning] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date();
    const startIso = today.toISOString().slice(0, 10);
    const plus30 = new Date(today.getTime() + 30 * 86_400_000).toISOString().slice(0, 10);
    setStartDate(startIso);
    setEndDate(plus30);
  }, []);

  const neededKeys = useMemo(() => {
    const years =
      mode === 'between'
        ? getYearsInRange(startDate, endDate)
        : [Number(startDate.slice(0, 4)) || 2026, (Number(startDate.slice(0, 4)) || 2026) + 1];

    const codes = [countryInfo[primaryCountry]?.code].filter(Boolean) as string[];
    if (compareEnabled && countryInfo[secondaryCountry]?.code) {
      codes.push(countryInfo[secondaryCountry].code);
    }

    const keys: Array<{ key: string; code: string; year: number }> = [];
    codes.forEach((code) => {
      years.forEach((year) => {
        keys.push({ key: `${code}-${year}`, code, year });
      });
    });
    return keys;
  }, [mode, startDate, endDate, primaryCountry, compareEnabled, secondaryCountry]);

  useEffect(() => {
    const missing = neededKeys.filter((item) => !(item.key in holidayCache));
    if (missing.length === 0) return;

    let cancelled = false;
    setLoading(true);
    setFetchWarning(null);

    Promise.all(
      missing.map(async (item) => {
        try {
          const res = await fetch(`/api/holidays?country=${item.code}&year=${item.year}`);
          if (!res.ok) return { key: item.key, data: null as HolidayItem[] | null };
          const json = (await res.json()) as HolidayItem[];
          return { key: item.key, data: Array.isArray(json) ? json : [] };
        } catch {
          return { key: item.key, data: null as HolidayItem[] | null };
        }
      })
    ).then((results) => {
      if (cancelled) return;
      const next: Record<string, HolidayItem[]> = {};
      let hadFailure = false;
      results.forEach((r) => {
        if (r.data === null) {
          hadFailure = true;
          next[r.key] = [];
        } else {
          next[r.key] = r.data;
        }
      });
      setHolidayCache((prev) => ({ ...prev, ...next }));
      if (hadFailure) {
        setFetchWarning(
          'Live holiday feed temporarily unavailable for one or more years — showing weekend-adjusted business days.'
        );
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [neededKeys, holidayCache]);

  const primaryWeekend = useMemo(() => getWeekendDays(primaryCountry), [primaryCountry]);
  const secondaryWeekend = useMemo(() => getWeekendDays(secondaryCountry), [secondaryCountry]);

  const getHolidaysMap = (countryName: string): Map<string, string> => {
    const code = countryInfo[countryName]?.code;
    const map = new Map<string, string>();
    if (!code) return map;
    Object.entries(holidayCache).forEach(([key, list]) => {
      if (!key.startsWith(`${code}-`)) return;
      list.forEach((h) => {
        if (!map.has(h.date)) map.set(h.date, h.name);
      });
    });
    return map;
  };

  const betweenResult = useMemo(() => {
    if (mode !== 'between' || !startDate || !endDate) return null;
    const s = Date.parse(`${startDate}T12:00:00Z`);
    const e = Date.parse(`${endDate}T12:00:00Z`);
    if (Number.isNaN(s) || Number.isNaN(e)) return null;

    const lo = Math.min(s, e);
    const hi = Math.max(s, e);
    const totalCalendarDays = Math.min(1100, Math.floor((hi - lo) / 86_400_000) + 1);

    const h1 = getHolidaysMap(primaryCountry);
    const h2 = compareEnabled ? getHolidaysMap(secondaryCountry) : new Map<string, string>();

    let businessDays = 0;
    let weekendDays = 0;
    const excludedHolidays: Array<{ date: string; label: string }> = [];

    for (let i = 0; i < totalCalendarDays; i++) {
      const cur = new Date(lo + i * 86_400_000);
      const iso = formatUtcDate(cur);
      const dow = cur.getUTCDay();

      const isWknd1 = primaryWeekend.includes(dow);
      const isWknd2 = compareEnabled && secondaryWeekend.includes(dow);
      if (isWknd1 || isWknd2) {
        weekendDays += 1;
        continue;
      }

      const name1 = h1.get(iso);
      const name2 = compareEnabled ? h2.get(iso) : undefined;
      if (name1 || name2) {
        const parts: string[] = [];
        if (name1) parts.push(`${primaryCountry}: ${name1}`);
        if (name2) parts.push(`${secondaryCountry}: ${name2}`);
        excludedHolidays.push({ date: iso, label: parts.join(' · ') });
        continue;
      }

      businessDays += 1;
    }

    return { totalCalendarDays, businessDays, weekendDays, excludedHolidays };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, startDate, endDate, primaryCountry, secondaryCountry, compareEnabled, holidayCache, primaryWeekend, secondaryWeekend]);

  const addResult = useMemo(() => {
    if (mode !== 'add' || !startDate) return null;
    const startTs = Date.parse(`${startDate}T12:00:00Z`);
    if (Number.isNaN(startTs)) return null;

    const target = Math.max(1, Math.min(365, Math.round(addCount)));
    const step = direction === 'add' ? 1 : -1;
    const h1 = getHolidaysMap(primaryCountry);
    const h2 = compareEnabled ? getHolidaysMap(secondaryCountry) : new Map<string, string>();

    let counted = 0;
    let cursorTs = startTs;
    let weekendSkipped = 0;
    const excludedHolidays: Array<{ date: string; label: string }> = [];

    for (let guard = 0; guard < 1100 && counted < target; guard++) {
      cursorTs += step * 86_400_000;
      const cur = new Date(cursorTs);
      const iso = formatUtcDate(cur);
      const dow = cur.getUTCDay();

      if (primaryWeekend.includes(dow) || (compareEnabled && secondaryWeekend.includes(dow))) {
        weekendSkipped += 1;
        continue;
      }

      const name1 = h1.get(iso);
      const name2 = compareEnabled ? h2.get(iso) : undefined;
      if (name1 || name2) {
        const parts: string[] = [];
        if (name1) parts.push(`${primaryCountry}: ${name1}`);
        if (name2) parts.push(`${secondaryCountry}: ${name2}`);
        excludedHolidays.push({ date: iso, label: parts.join(' · ') });
        continue;
      }

      counted += 1;
    }

    return {
      resultIso: formatUtcDate(new Date(cursorTs)),
      weekendSkipped,
      excludedHolidays,
      counted,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, startDate, addCount, direction, primaryCountry, secondaryCountry, compareEnabled, holidayCache, primaryWeekend, secondaryWeekend]);

  const activeHolidays = mode === 'between' ? betweenResult?.excludedHolidays ?? [] : addResult?.excludedHolidays ?? [];
  const primaryNote = countryInfo[primaryCountry]?.weekend;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
                Working Days Calculator
              </CardTitle>
              <CardDescription>
                Accounts for local weekends (Mon–Fri or Sun–Thu) and live public holidays across 42 countries.
              </CardDescription>
            </div>
            <div className="inline-flex rounded-md border border-border overflow-hidden">
              <button
                type="button"
                onClick={() => setMode('between')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'between' ? 'bg-foreground text-background' : 'bg-muted/40 hover:bg-muted'
                }`}
              >
                Between Dates
              </button>
              <button
                type="button"
                onClick={() => setMode('add')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'add' ? 'bg-foreground text-background' : 'bg-muted/40 hover:bg-muted'
                }`}
              >
                Add / Subtract Days
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Date Controls */}
          {mode === 'between' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="bd-start" className="text-xs font-medium text-muted-foreground">
                  Start Date (Inclusive)
                </label>
                <input
                  id="bd-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="bd-end" className="text-xs font-medium text-muted-foreground">
                  End Date (Inclusive)
                </label>
                <input
                  id="bd-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="bd-base" className="text-xs font-medium text-muted-foreground">
                  Starting Date
                </label>
                <input
                  id="bd-base"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground block">Operation</span>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={direction === 'add' ? 'default' : 'outline'}
                    onClick={() => setDirection('add')}
                    className="h-10 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                  <Button
                    type="button"
                    variant={direction === 'sub' ? 'default' : 'outline'}
                    onClick={() => setDirection('sub')}
                    className="h-10 text-xs"
                  >
                    <Minus className="h-3.5 w-3.5 mr-1" />
                    Subtract
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="bd-count" className="text-xs font-medium text-muted-foreground">
                  Business Days (1–365)
                </label>
                <input
                  id="bd-count"
                  type="number"
                  min={1}
                  max={365}
                  value={addCount}
                  onChange={(e) => setAddCount(parseInt(e.target.value, 10) || 1)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm font-mono"
                />
              </div>
            </div>
          )}

          {/* Country Selectors */}
          <div className="space-y-4 border-t border-border pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <label htmlFor="bd-country-1" className="text-xs font-medium text-muted-foreground">
                  Primary Country
                </label>
                <select
                  id="bd-country-1"
                  value={primaryCountry}
                  onChange={(e) => setPrimaryCountry(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {COUNTRY_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 h-10 px-3 rounded-md border border-border bg-muted/40 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={compareEnabled}
                  onChange={(e) => setCompareEnabled(e.target.checked)}
                  className="rounded border-input accent-foreground"
                />
                <span>Intersect with a second country (both offices open)</span>
              </label>
            </div>

            {compareEnabled && (
              <div className="space-y-1.5 max-w-sm">
                <label htmlFor="bd-country-2" className="text-xs font-medium text-muted-foreground">
                  Second Country (Cross-Border Team)
                </label>
                <select
                  id="bd-country-2"
                  value={secondaryCountry}
                  onChange={(e) => setSecondaryCountry(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {COUNTRY_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {(primaryNote?.includes('some agencies') || primaryNote === 'Varies by local policy') && (
            <div className="rounded-md border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Note: <strong>{primaryCountry}</strong> weekend policy lists &ldquo;{primaryNote}&rdquo;.
                Standard Saturday–Sunday weekend is applied here; verify local public-sector hours before finalizing deadlines.
              </span>
            </div>
          )}

          {fetchWarning && (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
              {fetchWarning}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Output Summary */}
      {mode === 'between' && betweenResult && (
        <Card className="border-neutral-300 dark:border-neutral-700">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2 text-lg">
              <span>Working Day Breakdown</span>
              {loading && (
                <span className="text-xs font-normal text-muted-foreground">
                  Refreshing holidays…
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-foreground/30 bg-foreground/5 p-4 text-center">
                <div className="text-3xl font-bold font-mono">{betweenResult.businessDays}</div>
                <div className="text-xs text-muted-foreground mt-1">Business Days</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-4 text-center">
                <div className="text-2xl font-bold font-mono">{betweenResult.totalCalendarDays}</div>
                <div className="text-xs text-muted-foreground mt-1">Calendar Days</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-4 text-center">
                <div className="text-2xl font-bold font-mono">{betweenResult.weekendDays}</div>
                <div className="text-xs text-muted-foreground mt-1">Weekend Days</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-4 text-center">
                <div className="text-2xl font-bold font-mono">
                  {betweenResult.excludedHolidays.length}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Holidays Excluded</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {mode === 'add' && addResult && (
        <Card className="border-neutral-300 dark:border-neutral-700">
          <CardHeader>
            <CardTitle className="text-lg">Target Business Date</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-foreground/30 bg-foreground/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="font-mono">{startDate}</span>
                <ArrowRight className="h-4 w-4" />
                <span>
                  {direction === 'add' ? '+' : '−'}
                  {addResult.counted} working days
                </span>
              </div>
              <div className="sm:text-right">
                <div className="text-2xl font-bold font-mono">{addResult.resultIso}</div>
                <div className="text-xs text-muted-foreground">{formatReadable(addResult.resultIso)}</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground flex flex-wrap gap-4">
              <span>Weekends skipped: <strong className="text-foreground">{addResult.weekendSkipped}</strong></span>
              <span>Public holidays skipped: <strong className="text-foreground">{addResult.excludedHolidays.length}</strong></span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Excluded Holiday List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            Excluded Public Holidays ({activeHolidays.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeHolidays.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No weekday public holidays fall inside this selected window for{' '}
              {compareEnabled ? `${primaryCountry} or ${secondaryCountry}` : primaryCountry}.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-md border border-border overflow-hidden text-xs">
              {activeHolidays.map((h) => (
                <li
                  key={`${h.date}-${h.label}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-card"
                >
                  <span className="font-mono font-semibold">{h.date}</span>
                  <span className="text-muted-foreground">{h.label}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
