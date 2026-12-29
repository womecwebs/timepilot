'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  Download,
  Info,
  Minus,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { countryInfo } from '@/lib/country-info';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_CHIP_CLS,
  COCKPIT_INPUT_CLS,
  COCKPIT_SELECT_CLS,
  CockpitFieldLabel,
  CockpitFooterBar,
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
} from '@/components/tool-cockpit';

interface HolidayItem {
  date: string;
  name: string;
  localName: string;
  global: boolean;
}

type BizTab = 'calendar' | 'holidays' | 'clause';

const COUNTRY_NAMES = Object.keys(countryInfo).sort();

function getWeekendDays(countryName: string): number[] {
  const info = countryInfo[countryName];
  if (!info) return [0, 6];
  if (info.weekend === 'Friday and Saturday') return [5, 6];
  return [0, 6];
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
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [copiedClause, setCopiedClause] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<BizTab>('calendar');

  const [holidayCache, setHolidayCache] = useState<Record<string, HolidayItem[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchWarning, setFetchWarning] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date();
    setStartDate(today.toISOString().slice(0, 10));
    setEndDate(new Date(today.getTime() + 30 * 86_400_000).toISOString().slice(0, 10));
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
          'Live holiday feed temporarily unavailable — showing weekend-adjusted business days.'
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
    const calendarCells: Array<{ date: string; kind: 'work' | 'weekend' | 'holiday'; title: string }> = [];

    for (let i = 0; i < totalCalendarDays; i++) {
      const cur = new Date(lo + i * 86_400_000);
      const iso = formatUtcDate(cur);
      const dow = cur.getUTCDay();
      const isWknd1 = primaryWeekend.includes(dow);
      const isWknd2 = compareEnabled && secondaryWeekend.includes(dow);

      if (isWknd1 || isWknd2) {
        weekendDays += 1;
        if (i < 42) calendarCells.push({ date: iso, kind: 'weekend', title: `${iso} (Weekend)` });
        continue;
      }

      const name1 = h1.get(iso);
      const name2 = compareEnabled ? h2.get(iso) : undefined;
      if (name1 || name2) {
        const parts: string[] = [];
        if (name1) parts.push(`${primaryCountry}: ${name1}`);
        if (name2) parts.push(`${secondaryCountry}: ${name2}`);
        const label = parts.join(' · ');
        excludedHolidays.push({ date: iso, label });
        if (i < 42) calendarCells.push({ date: iso, kind: 'holiday', title: `${iso} (${label})` });
        continue;
      }

      businessDays += 1;
      if (i < 42) calendarCells.push({ date: iso, kind: 'work', title: `${iso} (Business day)` });
    }

    return { totalCalendarDays, businessDays, weekendDays, excludedHolidays, calendarCells };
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

  const applySla = (days: number) => {
    setMode('add');
    setDirection('add');
    setAddCount(days);
    toast.success(`Set SLA preset: Net ${days} business days`);
  };

  const activeHolidays =
    mode === 'between'
      ? betweenResult?.excludedHolidays ?? []
      : addResult?.excludedHolidays ?? [];
  const activeBusinessDays =
    mode === 'between' ? betweenResult?.businessDays ?? 0 : addResult?.counted ?? 0;
  const primaryNote = countryInfo[primaryCountry]?.weekend;

  const contractClause = useMemo(() => {
    const scope = compareEnabled ? `${primaryCountry} and ${secondaryCountry}` : primaryCountry;
    if (mode === 'between' && betweenResult) {
      return `The delivery period from ${startDate} through ${endDate} comprises ${betweenResult.businessDays} business days (${activeBusinessDays * hoursPerDay} billable hours at ${hoursPerDay}h/day), excluding weekends and ${betweenResult.excludedHolidays.length} public holiday(s) observed in ${scope}.`;
    }
    if (mode === 'add' && addResult) {
      return `Payment/delivery is due within ${addResult.counted} business days of ${startDate} (target date: ${addResult.resultIso}), excluding local weekends and ${addResult.excludedHolidays.length} public holiday(s) observed in ${scope}.`;
    }
    return '';
  }, [compareEnabled, primaryCountry, secondaryCountry, mode, betweenResult, addResult, startDate, endDate, activeBusinessDays, hoursPerDay]);

  const handleCopyClause = async () => {
    if (!contractClause) return;
    try {
      await navigator.clipboard.writeText(contractClause);
      setCopiedClause(true);
      toast.success('Copied contract clause');
      setTimeout(() => setCopiedClause(false), 1800);
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      'date,reason',
      ...activeHolidays.map((h) => `${h.date},"${h.label.replace(/"/g, '""')}"`),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `timepilot-excluded-holidays-${startDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Downloaded excluded-dates CSV');
  };

  return (
    <CockpitFrame>
      <CockpitHeader
        title={
          <>
            <CalendarDays className="h-4 w-4 text-neutral-400" aria-hidden="true" />
            <span>Business Days Calculator</span>
          </>
        }
        meta={loading ? 'Refreshing public holidays...' : `Local weekends & holidays across 42 countries`}
        actions={
          <>
            <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setMode('between')}
                className={`px-2.5 py-1 transition-colors whitespace-nowrap ${
                  mode === 'between' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Between Dates
              </button>
              <button
                type="button"
                onClick={() => setMode('add')}
                className={`px-2.5 py-1 transition-colors whitespace-nowrap ${
                  mode === 'add' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Add / Subtract
              </button>
            </div>
            <SaveToDashboardLink href="/dashboard/business-days" label="Dashboard" />
          </>
        }
      />

      <CockpitSubBar>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500 mr-1">SLA</span>
          {[15, 30, 60, 90].map((d) => (
            <button key={d} type="button" onClick={() => applySla(d)} className={COCKPIT_CHIP_CLS}>
              Net {d}
            </button>
          ))}
        </div>

        <CockpitTabs<BizTab>
          items={[
            { id: 'calendar', label: 'Calendar Grid' },
            { id: 'holidays', label: 'Excluded Holidays', count: activeHolidays.length },
            { id: 'clause', label: 'Contract Clause' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
          ariaLabel="Business days view"
        />
      </CockpitSubBar>

      {/* Compact Controls */}
      <div className="border-b border-white/10 bg-neutral-950 p-4 space-y-3">
        {mode === 'between' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div>
              <CockpitFieldLabel htmlFor="bd-start">Start date</CockpitFieldLabel>
              <input
                id="bd-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <CockpitFieldLabel htmlFor="bd-end">End date</CockpitFieldLabel>
              <input
                id="bd-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <CockpitFieldLabel htmlFor="bd-country-1">Primary country</CockpitFieldLabel>
              <select
                id="bd-country-1"
                value={primaryCountry}
                onChange={(e) => setPrimaryCountry(e.target.value)}
                className={COCKPIT_SELECT_CLS}
              >
                {COUNTRY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex h-9 items-center gap-2 border border-white/15 bg-neutral-900 px-3 text-xs text-neutral-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={compareEnabled}
                onChange={(e) => setCompareEnabled(e.target.checked)}
                className="accent-white"
              />
              <span className="truncate">Intersect 2nd country</span>
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[150px_140px_100px_minmax(0,1fr)_auto] gap-3 items-end">
            <div>
              <CockpitFieldLabel htmlFor="bd-base">Start date</CockpitFieldLabel>
              <input
                id="bd-base"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <CockpitFieldLabel>Operation</CockpitFieldLabel>
              <div className="grid grid-cols-2 border border-white/15 bg-neutral-950 p-0.5 h-9">
                <button
                  type="button"
                  onClick={() => setDirection('add')}
                  className={`flex items-center justify-center gap-1 text-[11px] transition-colors ${
                    direction === 'add' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('sub')}
                  className={`flex items-center justify-center gap-1 text-[11px] transition-colors ${
                    direction === 'sub' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Minus className="h-3 w-3" /> Sub
                </button>
              </div>
            </div>
            <div>
              <CockpitFieldLabel htmlFor="bd-count">Days</CockpitFieldLabel>
              <input
                id="bd-count"
                type="number"
                min={1}
                max={365}
                value={addCount}
                onChange={(e) => setAddCount(parseInt(e.target.value, 10) || 1)}
                className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <CockpitFieldLabel htmlFor="bd-country-1">Primary country</CockpitFieldLabel>
              <select
                id="bd-country-1"
                value={primaryCountry}
                onChange={(e) => setPrimaryCountry(e.target.value)}
                className={COCKPIT_SELECT_CLS}
              >
                {COUNTRY_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex h-9 items-center gap-2 border border-white/15 bg-neutral-900 px-3 text-xs text-neutral-300 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={compareEnabled}
                onChange={(e) => setCompareEnabled(e.target.checked)}
                className="accent-white"
              />
              <span>2nd country</span>
            </label>
          </div>
        )}

        {compareEnabled && (
          <div className="max-w-xs">
            <CockpitFieldLabel htmlFor="bd-country-2">Second country</CockpitFieldLabel>
            <select
              id="bd-country-2"
              value={secondaryCountry}
              onChange={(e) => setSecondaryCountry(e.target.value)}
              className={COCKPIT_SELECT_CLS}
            >
              {COUNTRY_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}

        {(primaryNote?.includes('some agencies') || primaryNote === 'Varies by local policy') && (
          <div className="flex items-start gap-2 border border-white/10 bg-neutral-900/50 px-3 py-2 text-[11px] text-neutral-400">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              {primaryCountry} lists &ldquo;{primaryNote}&rdquo;. Standard Sat–Sun weekend applied here.
            </span>
          </div>
        )}

        {fetchWarning && (
          <div className="border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            {fetchWarning}
          </div>
        )}
      </div>

      {/* Unified KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 border-b border-white/10">
        {mode === 'between' && betweenResult ? (
          <>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Business days</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">{betweenResult.businessDays}</p>
            </div>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Calendar days</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-neutral-200">{betweenResult.totalCalendarDays}</p>
            </div>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Billable ({hoursPerDay}h)</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-400">{activeBusinessDays * hoursPerDay}h</p>
            </div>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Excluded</p>
              <p className="mt-1 font-mono text-xs text-neutral-300 tabular-nums">
                {betweenResult.weekendDays}w · {betweenResult.excludedHolidays.length}h
              </p>
            </div>
          </>
        ) : addResult ? (
          <>
            <div className="bg-neutral-950 px-4 py-3 col-span-2">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Target business date</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-xl font-bold tabular-nums text-white">{addResult.resultIso}</span>
                <span className="text-xs text-neutral-400">{formatReadable(addResult.resultIso)}</span>
              </div>
            </div>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Billable ({hoursPerDay}h)</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-400">{activeBusinessDays * hoursPerDay}h</p>
            </div>
            <div className="bg-neutral-950 px-4 py-3">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">Skipped</p>
              <p className="mt-1 font-mono text-xs text-neutral-300 tabular-nums">
                {addResult.weekendSkipped}w · {addResult.excludedHolidays.length}h
              </p>
            </div>
          </>
        ) : null}
      </div>

      {/* Tab Body */}
      <div className="p-4">
        {activeTab === 'calendar' && (
          <div className="space-y-3">
            {mode === 'between' && betweenResult && betweenResult.calendarCells.length > 0 ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400">
                  <span>First {betweenResult.calendarCells.length} days</span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 bg-emerald-500/70" /> Workday
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 bg-neutral-700" /> Weekend
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 bg-amber-500/80" /> Holiday
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
                  {betweenResult.calendarCells.map((cell) => (
                    <div
                      key={cell.date}
                      title={cell.title}
                      className={`h-7 flex items-center justify-center font-mono text-[10px] border ${
                        cell.kind === 'work'
                          ? 'border-emerald-500/30 bg-emerald-500/20 text-white'
                          : cell.kind === 'holiday'
                          ? 'border-amber-500/50 bg-amber-500/30 text-amber-200 font-bold'
                          : 'border-white/10 bg-neutral-900 text-neutral-500'
                      }`}
                    >
                      {cell.date.slice(8)}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300 border border-white/10 bg-neutral-900/50 p-4">
                <span className="font-mono text-white">{startDate}</span>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
                <span>{direction === 'add' ? '+' : '−'}{addCount} working days</span>
                <ArrowRight className="h-3.5 w-3.5 text-neutral-500" />
                <span className="font-mono font-semibold text-white">{addResult?.resultIso}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'holidays' && (
          <div className="space-y-3">
            {activeHolidays.length === 0 ? (
              <p className="text-xs text-neutral-400">
                No weekday public holidays fall inside this window for{' '}
                {compareEnabled ? `${primaryCountry} or ${secondaryCountry}` : primaryCountry}.
              </p>
            ) : (
              <ul className="divide-y divide-white/10 border border-white/10 text-xs">
                {activeHolidays.map((h) => (
                  <li key={`${h.date}-${h.label}`} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
                    <span className="font-mono font-semibold text-white tabular-nums">{h.date}</span>
                    <span className="text-neutral-300">{h.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'clause' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-neutral-400">Hours per day</span>
              <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
                {[6, 7, 7.5, 8].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHoursPerDay(h)}
                    className={`px-2 py-1 font-mono ${
                      hoursPerDay === h ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>
            <p className="border border-white/10 bg-neutral-900 p-3.5 text-xs leading-relaxed text-neutral-200">
              {contractClause}
            </p>
          </div>
        )}
      </div>

      <CockpitFooterBar
        left={
          <span className="font-mono text-[11px] tabular-nums">
            {activeBusinessDays}d × {hoursPerDay}h = {activeBusinessDays * hoursPerDay}h billable
          </span>
        }
        right={
          <>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={activeHolidays.length === 0}
              className={COCKPIT_BTN_GHOST}
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button type="button" onClick={handleCopyClause} className={COCKPIT_BTN_PRIMARY}>
              {copiedClause ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedClause ? 'Copied' : 'Copy Clause'}
            </button>
          </>
        }
      />
    </CockpitFrame>
  );
}
