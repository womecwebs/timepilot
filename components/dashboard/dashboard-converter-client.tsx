'use client';

import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  getTimezoneOffset,
  getUTCOffsetString,
  zonedDateTimeToUtc,
} from '@/lib/timezone-utils';
import { useDashboard } from './dashboard-provider';

export function DashboardConverterClient() {
  const { preferences } = useDashboard();
  const [fromSlug, setFromSlug] = useState('new-york');
  const [toSlug, setToSlug] = useState('london');
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeStr, setTimeStr] = useState('09:00');
  const [copied, setCopied] = useState(false);

  const fromCity = useMemo(
    () => cities.find((c) => c.citySlug === fromSlug) || cities[0],
    [fromSlug]
  );
  const toCity = useMemo(
    () => cities.find((c) => c.citySlug === toSlug) || cities[1],
    [toSlug]
  );

  const conversion = useMemo(() => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
    const instant = zonedDateTimeToUtc(
      { year: y, month: m, day: d, hour: hh, minute: mm },
      fromCity.timezone
    );
    const fromAbbr = getTimezoneAbbreviation(fromCity.timezone);
    const toAbbr = getTimezoneAbbreviation(toCity.timezone);
    const fromOffset = getTimezoneOffset(fromCity.timezone, instant);
    const toOffset = getTimezoneOffset(toCity.timezone, instant);
    const diff = Number((toOffset - fromOffset).toFixed(2));
    const targetTime = new Intl.DateTimeFormat('en-US', {
      timeZone: toCity.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: preferences.clockFormat === '12h',
    }).format(instant);
    const targetDate = new Intl.DateTimeFormat('en-US', {
      timeZone: toCity.timezone,
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(instant);

    return {
      instant,
      fromAbbr,
      toAbbr,
      fromOffsetStr: getUTCOffsetString(fromOffset),
      toOffsetStr: getUTCOffsetString(toOffset),
      diff,
      targetTime,
      targetDate,
      utcIso: instant.toISOString(),
    };
  }, [dateStr, timeStr, fromCity, toCity, preferences.clockFormat]);

  const swap = () => {
    setFromSlug(toSlug);
    setToSlug(fromSlug);
  };

  const handleCopy = async () => {
    if (!conversion) return;
    const summary = `${timeStr} ${fromCity.name} (${conversion.fromAbbr}) = ${conversion.targetTime} ${toCity.name} (${conversion.toAbbr}) · ${conversion.targetDate}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Time Zone Converter</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Date-aware IANA conversion with automatic Daylight Saving Time precision.
        </p>
      </div>

      <div className="border border-white/10 bg-neutral-900/60 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">From city</label>
            <select
              value={fromSlug}
              onChange={(e) => setFromSlug(e.target.value)}
              className="h-10 w-full border border-white/20 bg-neutral-950 px-3 text-sm text-white focus:border-white focus:outline-none"
            >
              {cities.map((c) => (
                <option key={c.citySlug} value={c.citySlug}>
                  {c.name}, {c.country}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swap}
            aria-label="Swap cities"
            className="flex h-10 w-10 items-center justify-center border border-white/20 bg-white/5 text-white hover:bg-white/20"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">To city</label>
            <select
              value={toSlug}
              onChange={(e) => setToSlug(e.target.value)}
              className="h-10 w-full border border-white/20 bg-neutral-950 px-3 text-sm text-white focus:border-white focus:outline-none"
            >
              {cities.map((c) => (
                <option key={c.citySlug} value={c.citySlug}>
                  {c.name}, {c.country}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">Date</label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="h-10 w-full border border-white/20 bg-neutral-950 px-3 font-mono text-sm text-white focus:border-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-neutral-400">Time ({fromCity.name})</label>
            <input
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="h-10 w-full border border-white/20 bg-neutral-950 px-3 font-mono text-sm text-white focus:border-white focus:outline-none"
            />
          </div>
        </div>

        {conversion && (
          <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-neutral-400">
                {toCity.name} · {conversion.toAbbr} ({conversion.toOffsetStr}) ·{' '}
                {conversion.diff === 0
                  ? 'Same offset'
                  : `${conversion.diff > 0 ? '+' : ''}${conversion.diff}h vs ${fromCity.name}`}
              </p>
              <p className="mt-1 font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
                {conversion.targetTime}
              </p>
              <p className="mt-1 text-sm text-neutral-300">{conversion.targetDate}</p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-white px-4 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy result'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
