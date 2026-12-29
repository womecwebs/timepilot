'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { cities } from '@/lib/timezone-data';
import { countryInfo } from '@/lib/country-info';
import {
  getTimezoneAbbreviation,
  getTimezoneOffset,
  getTimezoneOffsetString,
  zonedDateTimeToUtc,
} from '@/lib/timezone-utils';
import { findZoneTransitionsForYear } from '@/lib/dst-radar';
import { PublicHolidays } from '@/components/public-holidays';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';

const ALL_COUNTRIES = Object.entries(countryInfo)
  .map(([name, info]) => ({ name, code: info.code }))
  .sort((a, b) => a.name.localeCompare(b.name));

function formatOffsetDelta(hoursDelta: number): string {
  const absMinutes = Math.round(Math.abs(hoursDelta) * 60);
  if (absMinutes === 0) return 'Same time';
  const h = Math.floor(absMinutes / 60);
  const m = absMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} ${h === 1 ? 'hour' : 'hours'}`;
  return `${h}h ${m}m`;
}

function getLocalHourMinutes(date: Date, timezone: string): { h: number; m: number; dow: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const val = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value || '0';
  const wdMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    h: parseInt(val('hour'), 10) % 24,
    m: parseInt(val('minute'), 10),
    dow: wdMap[val('weekday')] ?? 1,
  };
}

function copyToClipboard(text: string, label = 'Copied') {
  if (typeof navigator === 'undefined') return;
  navigator.clipboard.writeText(text).then(
    () => toast.success(label),
    () => toast.error('Clipboard access was blocked.')
  );
}

function formatMilitaryTime(date: Date, timezone: string): string {
  const { h, m } = getLocalHourMinutes(date, timezone);
  return `${String(h).padStart(2, '0')}${String(m).padStart(2, '0')} hrs`;
}

function toIcsTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function ToolSpecialistPanel({ purpose }: { purpose: string }) {
  switch (purpose) {
    case 'meeting':
      return <MeetingPresetsPanel />;
    case 'business':
      return <LiveOpenBoardPanel />;
    case 'offset':
      return <UtcFormatMatrixPanel />;
    case 'difference':
      return <OneToManyDiffPanel />;
    case 'event':
      return <EventInviteBuilderPanel />;
    case 'conference':
      return <ConferenceAgendaPanel />;
    case 'shift':
      return <ShiftCoveragePanel />;
    case 'call':
      return <CallEtiquettePanel />;
    case 'freelancer':
      return <FreelancerRetainerPanel />;
    case 'holiday':
      return <HolidayComparisonPanel />;
    case 'dst':
      return <DstLookupPanel />;
    case 'api':
      return <PublicApiPlaygroundPanel />;
    default:
      return null;
  }
}

/* 1. meeting-time-calculator */
function MeetingPresetsPanel() {
  const [snap, setSnap] = useState<15 | 30>(30);
  const [activePreset, setActivePreset] = useState('US+EU');
  const presets = [
    { id: 'US+EU', label: 'US + EU', cities: 'new-york,london,berlin', note: 'Best overlap 13:00–16:00 UTC' },
    { id: 'US+IN', label: 'US + India', cities: 'new-york,chicago,mumbai', note: 'Best overlap 13:00–14:30 UTC (half-hour IST)' },
    { id: 'EU+JP', label: 'EU + Japan', cities: 'london,berlin,tokyo', note: 'Best overlap 07:00–09:00 UTC' },
    { id: 'FTS', label: 'Follow-the-Sun', cities: 'san-francisco,london,dubai,tokyo', note: 'Zero full-team work overlap — rotate slots' },
  ];
  const current = presets.find((p) => p.id === activePreset) || presets[0];
  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Quick team presets &amp; snap interval</h2>
          <p className="text-xs text-muted-foreground">{current.note}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex border border-border bg-background p-0.5 text-xs">
            {([15, 30] as const).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setSnap(step)}
                className={`px-2.5 py-1 font-mono ${
                  snap === step ? 'bg-foreground text-background font-semibold' : 'text-muted-foreground'
                }`}
              >
                {step}m snap
              </button>
            ))}
          </div>
          <SaveToDashboardLink href="/dashboard/scrubber" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <Link
            key={p.id}
            href={`/tools/meeting-time-calculator?cities=${p.cities}`}
            onClick={() => setActivePreset(p.id)}
            className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
              activePreset === p.id
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-muted/40 text-foreground hover:border-foreground/50'
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Slot snap set to <span className="font-mono text-foreground">{snap} minutes</span>. Remember to verify national holidays for participating countries below before sending recurring invites.
      </p>
    </section>
  );
}

/* 2. business-hours-calculator */
function LiveOpenBoardPanel() {
  const [lunchBreak, setLunchBreak] = useState(true);
  const [now, setNow] = useState<Date | null>(null);
  const hubs = ['new-york', 'london', 'berlin', 'dubai', 'mumbai', 'singapore', 'tokyo', 'sydney'];

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Is it open right now? (Live Office Board)</h2>
          <p className="text-xs text-muted-foreground">Real-time status across 8 major business hubs (09:00–17:00 local).</p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={lunchBreak}
            onChange={(e) => setLunchBreak(e.target.checked)}
            className="rounded border-border"
          />
          Flag 12:00–13:00 lunch
        </label>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {hubs.map((slug) => {
          const city = cities.find((c) => c.citySlug === slug);
          if (!city) return null;
          const hm = now ? getLocalHourMinutes(now, city.timezone) : { h: 12, m: 0, dow: 1 };
          const isFriSat = city.country === 'UAE' || city.country === 'Saudi Arabia' || city.country === 'Egypt';
          const isWeekend = isFriSat ? hm.dow === 5 || hm.dow === 6 : hm.dow === 0 || hm.dow === 6;
          const mins = hm.h * 60 + hm.m;
          const isLunch = lunchBreak && mins >= 720 && mins < 780 && !isWeekend;
          const isOpen = !isWeekend && mins >= 540 && mins < 1020 && !isLunch;
          const deltaLabel = isOpen
            ? `Closes in ${Math.floor((1020 - mins) / 60)}h ${(1020 - mins) % 60}m`
            : isLunch
              ? `Back in ${780 - mins}m`
              : isWeekend
                ? 'Weekend'
                : mins < 540
                  ? `Opens in ${Math.floor((540 - mins) / 60)}h ${(540 - mins) % 60}m`
                  : 'Closed for today';

          return (
            <div key={slug} className="border border-border bg-muted/30 p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-foreground truncate">{city.name}</span>
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    isOpen ? 'bg-emerald-500' : isLunch ? 'bg-amber-400' : 'bg-neutral-500'
                  }`}
                />
              </div>
              <p className="font-mono text-sm font-bold tabular-nums text-foreground">
                {now ? `${String(hm.h).padStart(2, '0')}:${String(hm.m).padStart(2, '0')}` : '--:--'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isOpen ? 'OPEN' : isLunch ? 'LUNCH' : 'CLOSED'} · {deltaLabel}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* 3. utc-offset-calculator */
function UtcFormatMatrixPanel() {
  const [citySlug, setCitySlug] = useState('london');
  const [date, setDate] = useState('2026-06-15');
  const [time, setTime] = useState('14:30');
  const [yearInspect, setYearInspect] = useState(2026);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    setDate(now.toISOString().slice(0, 10));
    setYearInspect(now.getUTCFullYear());
  }, []);

  const city = cities.find((c) => c.citySlug === citySlug) || cities[0];
  const instant = useMemo(() => {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    if (!y || !m || !d) return new Date();
    try {
      return zonedDateTimeToUtc({ year: y, month: m, day: d, hour: hh || 0, minute: mm || 0 }, city.timezone);
    } catch {
      return new Date();
    }
  }, [date, time, city.timezone]);

  const offsetStr = getTimezoneOffsetString(city.timezone, instant);
  const histJan = getTimezoneOffsetString(city.timezone, new Date(`${yearInspect}-01-15T12:00:00Z`));
  const histJul = getTimezoneOffsetString(city.timezone, new Date(`${yearInspect}-07-15T12:00:00Z`));

  const formats = [
    { key: 'iso', label: 'ISO-8601 (UTC)', value: instant.toISOString() },
    { key: 'rfc', label: 'RFC-2822', value: instant.toUTCString() },
    { key: 'mil', label: 'Military Time', value: `${formatMilitaryTime(instant, city.timezone)} ${getTimezoneAbbreviation(city.timezone)}` },
    { key: 'sql', label: 'SQL TIMESTAMPTZ', value: `${instant.toISOString().replace('T', ' ').slice(0, 19)}+00` },
    { key: 'unix', label: 'Unix Epoch (s)', value: String(Math.floor(instant.getTime() / 1000)) },
  ];

  const handleCopy = (k: string, val: string) => {
    copyToClipboard(val, `Copied ${k.toUpperCase()}`);
    setCopiedKey(k);
    setTimeout(() => setCopiedKey(null), 1400);
  };

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">ISO-8601, RFC-2822, Military &amp; SQL Matrix</h2>
          <p className="text-xs text-muted-foreground">Instant developer &amp; operations formatting plus historical offset lookup (1990–2035).</p>
        </div>
        <span className="font-mono text-xs border border-border bg-muted/40 px-2.5 py-1 text-foreground">
          {offsetStr} ({city.timezone})
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <CitySelect label="City" value={citySlug} onChange={setCitySlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        </label>
        <label className="text-xs font-medium text-muted-foreground">
          Local Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        </label>
        <label className="text-xs font-medium text-muted-foreground">
          Inspect Year (1990–2035)
          <input
            type="number"
            min={1990}
            max={2035}
            value={yearInspect}
            onChange={(e) => setYearInspect(Math.max(1990, Math.min(2035, Number(e.target.value) || 2026)))}
            className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground"
          />
        </label>
      </div>
      <div className="divide-y divide-border rounded-md border border-border overflow-hidden">
        {formats.map((f) => (
          <div key={f.key} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-background/60 text-xs">
            <span className="font-medium text-muted-foreground w-36">{f.label}</span>
            <code className="flex-1 font-mono text-foreground break-all">{f.value}</code>
            <button
              type="button"
              onClick={() => handleCopy(f.key, f.value)}
              className="inline-flex items-center gap-1 border border-border px-2.5 py-1 hover:bg-foreground hover:text-background transition-colors"
            >
              {copiedKey === f.key ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              Copy
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground font-mono">
        {yearInspect} historical offset check ({city.name}): Jan {histJan} · Jul {histJul}
      </p>
    </section>
  );
}

/* 4. timezone-difference-calculator */
function OneToManyDiffPanel() {
  const [baseSlug, setBaseSlug] = useState('new-york');
  const [date, setDate] = useState('2026-06-15');
  const [targets, setTargets] = useState<string[]>(['london', 'berlin', 'dubai', 'mumbai', 'tokyo', 'sydney']);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
  }, []);

  const base = cities.find((c) => c.citySlug === baseSlug) || cities[0];
  const instant = useMemo(() => new Date(`${date}T12:00:00Z`), [date]);
  const baseOffset = getTimezoneOffset(base.timezone, instant);
  const baseJan = getTimezoneOffset(base.timezone, new Date(`${date.slice(0, 4)}-01-15T12:00:00Z`));
  const baseJul = getTimezoneOffset(base.timezone, new Date(`${date.slice(0, 4)}-07-15T12:00:00Z`));

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">1-to-6 Comparison Matrix</h2>
          <p className="text-xs text-muted-foreground">Exact ±HH:MM offset delta and seasonal DST mismatch flags against one base city.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CitySelect label="Base city" value={baseSlug} onChange={setBaseSlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Reference date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        </label>
      </div>
      <div className="overflow-x-auto tp-scrollbar border border-border rounded-md">
        <table className="w-full min-w-[480px] text-left text-xs tabular-nums">
          <thead className="border-b border-border bg-muted/50 uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">Target City</th>
              <th className="px-4 py-2.5">Offset</th>
              <th className="px-4 py-2.5">Delta vs {base.name}</th>
              <th className="px-4 py-2.5">DST Match</th>
              <th className="px-4 py-2.5 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {targets.map((slug) => {
              const t = cities.find((c) => c.citySlug === slug);
              if (!t) return null;
              const off = getTimezoneOffset(t.timezone, instant);
              const diff = off - baseOffset;
              const tJan = getTimezoneOffset(t.timezone, new Date(`${date.slice(0, 4)}-01-15T12:00:00Z`));
              const tJul = getTimezoneOffset(t.timezone, new Date(`${date.slice(0, 4)}-07-15T12:00:00Z`));
              const mismatch = baseJan - baseJul !== tJan - tJul;
              return (
                <tr key={slug}>
                  <td className="px-4 py-2.5 font-medium text-foreground">{t.name}</td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">{getTimezoneOffsetString(t.timezone, instant)}</td>
                  <td className="px-4 py-2.5 font-mono font-semibold text-foreground">
                    {diff === 0 ? '±0h' : `${diff > 0 ? '+' : '−'}${formatOffsetDelta(diff)}`}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={mismatch ? 'text-amber-400 font-medium' : 'text-emerald-400'}>
                      {mismatch ? 'Gap shifts yearly' : 'Fixed gap'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setTargets((prev) => (prev.length > 1 ? prev.filter((x) => x !== slug) : prev))}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {targets.length < 6 && (
        <select
          value=""
          onChange={(e) => {
            if (e.target.value && !targets.includes(e.target.value)) {
              setTargets((prev) => [...prev, e.target.value]);
            }
          }}
          className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="">+ Add target city ({targets.length}/6)...</option>
          {cities.map((c) => (
            <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
          ))}
        </select>
      )}
    </section>
  );
}

/* 5. event-time-planner */
function EventInviteBuilderPanel() {
  const [title, setTitle] = useState('Global Product Launch Webinar');
  const [hostSlug, setHostSlug] = useState('new-york');
  const [date, setDate] = useState('2026-12-30');
  const [time, setTime] = useState('14:00');
  const [durationMin, setDurationMin] = useState(60);

  const host = cities.find((c) => c.citySlug === hostSlug) || cities[0];
  const startUtc = useMemo(() => {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    if (!y || !m || !d) return new Date();
    try {
      return zonedDateTimeToUtc({ year: y, month: m, day: d, hour: hh || 0, minute: mm || 0 }, host.timezone);
    } catch {
      return new Date();
    }
  }, [date, time, host.timezone]);
  const endUtc = new Date(startUtc.getTime() + durationMin * 60_000);

  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${toIcsTimestamp(startUtc)}/${toIcsTimestamp(endUtc)}`;
  const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&startdt=${encodeURIComponent(startUtc.toISOString())}&enddt=${encodeURIComponent(endUtc.toISOString())}`;

  const downloadIcs = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TimePilot//Event Planner//EN',
      'BEGIN:VEVENT',
      `UID:evt-${Date.now()}@timepilots.netlify.app`,
      `DTSTART:${toIcsTimestamp(startUtc)}`,
      `DTEND:${toIcsTimestamp(endUtc)}`,
      `SUMMARY:${title.replace(/[\r\n]/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timepilot-event.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success('Downloaded .ics invite');
  };

  const blurb = `${title}\n${['new-york', 'london', 'dubai', 'tokyo']
    .map((slug) => {
      const c = cities.find((x) => x.citySlug === slug);
      if (!c) return '';
      return `• ${c.name}: ${new Intl.DateTimeFormat('en-US', { timeZone: c.timezone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(startUtc)}`;
    })
    .filter(Boolean)
    .join('\n')}`;

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h2 className="text-base font-semibold text-foreground">Event Invitation Builder (Google / Outlook / Apple .ics)</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="text-xs font-medium text-muted-foreground sm:col-span-2">
          Event title
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground" />
        </label>
        <CitySelect label="Host city" value={hostSlug} onChange={setHostSlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Duration (min)
          <select value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground">
            {[30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>{m} minutes</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 max-w-sm">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-9 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={googleUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 bg-foreground px-3.5 text-xs font-semibold text-background hover:opacity-90">
          Google Calendar <ExternalLink className="h-3 w-3" />
        </a>
        <a href={outlookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 border border-border px-3.5 text-xs font-medium text-foreground hover:bg-muted">
          Outlook <ExternalLink className="h-3 w-3" />
        </a>
        <button type="button" onClick={downloadIcs} className="inline-flex h-9 items-center gap-1.5 border border-border px-3.5 text-xs font-medium text-foreground hover:bg-muted">
          <Download className="h-3.5 w-3.5" /> Apple / .ics
        </button>
        <button type="button" onClick={() => copyToClipboard(blurb, 'Copied Luma/LinkedIn blurb')} className="inline-flex h-9 items-center gap-1.5 border border-border px-3.5 text-xs font-medium text-foreground hover:bg-muted">
          <Copy className="h-3.5 w-3.5" /> Copy Luma/LinkedIn blurb
        </button>
      </div>
    </section>
  );
}

/* 6. conference-planner */
function ConferenceAgendaPanel() {
  const [hostSlug, setHostSlug] = useState('london');
  const [attendeeSlug, setAttendeeSlug] = useState('new-york');
  const [date, setDate] = useState('2026-10-14');
  const [sessions, setSessions] = useState([
    { id: '1', time: '09:00', title: 'Opening Keynote' },
    { id: '2', time: '11:00', title: 'Distributed Systems Panel' },
    { id: '3', time: '14:30', title: 'Closing Workshop & Q&A' },
  ]);

  const host = cities.find((c) => c.citySlug === hostSlug) || cities[0];
  const attendee = cities.find((c) => c.citySlug === attendeeSlug) || cities[1];

  const convert = (hhmm: string) => {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = hhmm.split(':').map(Number);
    if (!y || !m || !d) return '--:--';
    try {
      const utc = zonedDateTimeToUtc({ year: y, month: m, day: d, hour: hh || 0, minute: mm || 0 }, host.timezone);
      return new Intl.DateTimeFormat('en-GB', { timeZone: attendee.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(utc);
    } catch {
      return '--:--';
    }
  };

  const mdExport = [
    `## Agenda (${date})`,
    `| Session | ${host.name} | ${attendee.name} |`,
    '|---|---|---|',
    ...sessions.map((s) => `| ${s.title} | ${s.time} | ${convert(s.time)} |`),
  ].join('\n');

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">Multi-Session Agenda Converter</h2>
        <button type="button" onClick={() => copyToClipboard(mdExport, 'Copied Markdown agenda')} className="inline-flex h-8 items-center gap-1.5 border border-border px-3 text-xs hover:bg-muted">
          <Copy className="h-3.5 w-3.5" /> Export Markdown
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <CitySelect label="Host City" value={hostSlug} onChange={setHostSlug} />
        <CitySelect label="Attendee City" value={attendeeSlug} onChange={setAttendeeSlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Conference Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        </label>
      </div>
      <div className="space-y-2">
        {sessions.map((s) => (
          <div key={s.id} className="grid grid-cols-[100px_minmax(0,1fr)_90px_auto] gap-2 items-center">
            <input
              type="time"
              value={s.time}
              onChange={(e) => setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, time: e.target.value } : x)))}
              className="h-9 rounded-md border border-border bg-background px-2 font-mono text-xs text-foreground"
            />
            <input
              value={s.title}
              onChange={(e) => setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)))}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            />
            <span className="font-mono text-xs font-semibold text-foreground text-right">
              {convert(s.time)}
            </span>
            <button
              type="button"
              onClick={() => setSessions((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== s.id) : prev))}
              className="text-muted-foreground hover:text-foreground p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      {sessions.length < 10 && (
        <button
          type="button"
          onClick={() => setSessions((prev) => [...prev, { id: String(Date.now()), time: '16:00', title: 'New Session' }])}
          className="inline-flex items-center gap-1 border border-border px-3 py-1.5 text-xs hover:bg-muted"
        >
          <Plus className="h-3.5 w-3.5" /> Add session
        </button>
      )}
    </section>
  );
}

/* 7. shift-planner */
function ShiftCoveragePanel() {
  const [template, setTemplate] = useState<'8h' | '12h'>('8h');
  const shifts =
    template === '8h'
      ? [
          { hub: 'APAC (Tokyo/Sydney)', start: 0, end: 8 },
          { hub: 'EMEA (London/Berlin)', start: 8, end: 16 },
          { hub: 'AMER (New York)', start: 13, end: 21 },
        ]
      : [
          { hub: 'EMEA + APAC Shift', start: 0, end: 12 },
          { hub: 'AMER Shift', start: 12, end: 24 },
        ];

  const uncovered = Array.from({ length: 24 }, (_, hr) => hr).filter(
    (hr) => !shifts.some((s) => hr >= s.start && hr < s.end)
  );

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">24h Coverage Gap Detector (UTC)</h2>
          <p className="text-xs text-muted-foreground">
            {uncovered.length === 0 ? 'Full 24-hour coverage achieved.' : `${uncovered.length} uncovered UTC hour(s): ${uncovered.map((h) => `${String(h).padStart(2, '0')}:00`).join(', ')}`}
          </p>
        </div>
        <div className="inline-flex border border-border bg-background p-0.5 text-xs">
          {(['8h', '12h'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTemplate(t)} className={`px-2.5 py-1 font-mono ${template === t ? 'bg-foreground text-background font-semibold' : 'text-muted-foreground'}`}>
              {t} rotation
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-12 sm:grid-cols-[repeat(24,minmax(0,1fr))] gap-0.5">
        {Array.from({ length: 24 }, (_, hr) => {
          const count = shifts.filter((s) => hr >= s.start && hr < s.end).length;
          return (
            <div
              key={hr}
              title={`${String(hr).padStart(2, '0')}:00 UTC — ${count} hub(s) active`}
              className={`h-8 flex items-center justify-center font-mono text-[10px] border ${
                count === 0
                  ? 'border-red-500/50 bg-red-500/20 text-red-300 font-bold'
                  : count >= 2
                    ? 'border-emerald-500/50 bg-emerald-500/30 text-foreground font-bold'
                    : 'border-border bg-muted/40 text-muted-foreground'
              }`}
            >
              {hr}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-[11px] text-muted-foreground">
        {shifts.map((s) => (
          <span key={s.hub}>
            <strong className="text-foreground">{s.hub}:</strong> {String(s.start).padStart(2, '0')}:00–{String(s.end).padStart(2, '0')}:00 UTC
          </span>
        ))}
      </div>
    </section>
  );
}

/* 8. call-scheduler */
const CALLING_CODES: Record<string, string> = {
  'United States': '+1',
  'Canada': '+1',
  'United Kingdom': '+44',
  'Germany': '+49',
  'France': '+33',
  'UAE': '+971',
  'India': '+91',
  'Japan': '+81',
  'Australia': '+61',
  'Singapore': '+65',
  'Egypt': '+20',
};

function CallEtiquettePanel() {
  const [targetSlug, setTargetSlug] = useState('tokyo');
  const city = cities.find((c) => c.citySlug === targetSlug) || cities[0];
  const dialCode = CALLING_CODES[city.country] || '+';
  const hm = getLocalHourMinutes(new Date(), city.timezone);
  const politeness =
    hm.h >= 9 && hm.h < 18
      ? { score: '95/100', label: 'Ideal business call window', color: 'text-emerald-400' }
      : hm.h >= 7 && hm.h < 21
        ? { score: '68/100', label: 'Ask before dialing (off-peak)', color: 'text-amber-300' }
        : { score: '15/100', label: 'Avoid calling (likely asleep)', color: 'text-red-400' };

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h2 className="text-base font-semibold text-foreground">Call Etiquette &amp; International Dialing Card</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <CitySelect label="Calling city" value={targetSlug} onChange={setTargetSlug} />
        <div className="border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
          <span className="text-muted-foreground block">Calling code</span>
          <span className="font-mono text-base font-bold text-foreground">{dialCode}</span>
        </div>
        <div className="border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
          <span className="text-muted-foreground block">Politeness right now</span>
          <span className={`font-mono text-sm font-bold ${politeness.color}`}>{politeness.score}</span>
          <span className="block text-[11px] text-muted-foreground">{politeness.label}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => copyToClipboard(`tel:${dialCode}`, `Copied tel:${dialCode}`)} className="inline-flex h-8 items-center gap-1.5 border border-border px-3 text-xs hover:bg-muted">
          <Copy className="h-3.5 w-3.5" /> Copy tel:{dialCode}
        </button>
        <button type="button" onClick={() => copyToClipboard(`Hi — calling ${city.name} (${dialCode}) during local window ${String(hm.h).padStart(2, '0')}:${String(hm.m).padStart(2, '0')}.`, 'Copied polite call note')} className="inline-flex h-8 items-center gap-1.5 border border-border px-3 text-xs hover:bg-muted">
          <Copy className="h-3.5 w-3.5" /> Copy call intro
        </button>
      </div>
    </section>
  );
}

/* 9. freelancer-time-planner */
function FreelancerRetainerPanel() {
  const [mySlug, setMySlug] = useState('london');
  const [clientSlug, setClientSlug] = useState('new-york');
  const [weeklyHours, setWeeklyHours] = useState(20);
  const myCity = cities.find((c) => c.citySlug === mySlug) || cities[0];
  const clientCity = cities.find((c) => c.citySlug === clientSlug) || cities[1];

  const signature = `Working hours: Mon–Fri, 09:00–17:00 ${myCity.name} (${getTimezoneAbbreviation(myCity.timezone)})\nClient EOD cutoff: 17:00 ${clientCity.name} · Retainer capacity: ${weeklyHours}h/week`;

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">Retainer Hours &amp; Email Signature Builder</h2>
        <button type="button" onClick={() => copyToClipboard(signature, 'Copied working-hours signature')} className="inline-flex h-8 items-center gap-1.5 bg-foreground px-3 text-xs font-semibold text-background hover:opacity-90">
          <Copy className="h-3.5 w-3.5" /> Copy email signature
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <CitySelect label="Your Base City" value={mySlug} onChange={setMySlug} />
        <CitySelect label="Client City" value={clientSlug} onChange={setClientSlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Weekly Retainer Hours
          <input type="number" min={1} max={60} value={weeklyHours} onChange={(e) => setWeeklyHours(Number(e.target.value) || 1)} className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground" />
        </label>
      </div>
      <pre className="whitespace-pre-wrap rounded-md border border-border bg-muted/40 p-3 font-mono text-xs text-foreground">
        {signature}
      </pre>
    </section>
  );
}

/* 10. world-holiday-calendar */
function HolidayComparisonPanel() {
  const [firstCode, setFirstCode] = useState('US');
  const [secondCode, setSecondCode] = useState('GB');

  const getCountryName = (code: string) =>
    ALL_COUNTRIES.find((item) => item.code === code)?.name || code;

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Multi-Country Holiday Comparison
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Compare upcoming public holidays side by side across all {ALL_COUNTRIES.length} supported countries.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <CountrySelect label="First country" value={firstCode} onChange={setFirstCode} />
        <CountrySelect label="Second country" value={secondCode} onChange={setSecondCode} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <PublicHolidays country={getCountryName(firstCode)} countryCode={firstCode} />
        <PublicHolidays country={getCountryName(secondCode)} countryCode={secondCode} />
      </div>
    </section>
  );
}

/* 11. dst-checker */
function DstLookupPanel() {
  const [citySlug, setCitySlug] = useState('london');
  const [noDstOnly, setNoDstOnly] = useState(false);
  const year = new Date().getUTCFullYear();
  const filteredCities = noDstOnly
    ? cities.filter((c) => getTimezoneOffset(c.timezone, new Date(`${year}-01-15T12:00:00Z`)) === getTimezoneOffset(c.timezone, new Date(`${year}-07-15T12:00:00Z`)))
    : cities;
  const city = filteredCities.find((c) => c.citySlug === citySlug) || filteredCities[0] || cities[0];
  const transitions = findZoneTransitionsForYear(city.timezone, year);

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">Single-City DST Lookup Card</h2>
        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input type="checkbox" checked={noDstOnly} onChange={(e) => setNoDstOnly(e.target.checked)} className="rounded border-border" />
          No-DST safe cities only
        </label>
      </div>
      <select
        value={city.citySlug}
        onChange={(e) => setCitySlug(e.target.value)}
        className="h-10 w-full max-w-sm rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        {filteredCities.map((c) => (
          <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
        ))}
      </select>
      {transitions.length === 0 ? (
        <div className="border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
          {city.name} ({city.timezone}) does <strong>not</strong> observe Daylight Saving Time in {year}. Fixed offset year-round.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {transitions.map((t) => (
            <div key={t.dateIso} className="border border-border bg-muted/40 p-3.5 space-y-1">
              <p className="font-semibold text-foreground">{t.direction}</p>
              <p className="font-mono text-sm font-bold text-foreground">{t.dateIso}</p>
              <p className="font-mono text-muted-foreground">{t.fromOffsetStr} → {t.toOffsetStr}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* 12. time-api-playground */
type EndpointKey = 'time' | 'convert' | 'overlap' | 'dst';

const ENDPOINT_PRESETS: Record<EndpointKey, { label: string; path: string; description: string }> = {
  time: { label: 'GET /api/v1/time', path: '/api/v1/time?tz=Asia/Tokyo', description: 'Live UTC instant, offset, Unix timestamp, abbreviation, and DST flag.' },
  convert: { label: 'GET /api/v1/convert', path: '/api/v1/convert?from=America/New_York&to=Europe/London&at=2026-03-20T14:00:00Z', description: 'Convert any ISO-8601 or Unix instant between two IANA timezones.' },
  overlap: { label: 'GET /api/v1/overlap', path: '/api/v1/overlap?cities=london,new-york,mumbai&date=2026-06-15&duration=60', description: 'Score the top 5 global meeting windows across 2–8 cities.' },
  dst: { label: 'GET /api/v1/dst', path: '/api/v1/dst?tz=Europe/London&year=2026', description: 'Exact calendar-year DST spring-forward and fall-back transitions.' },
};

function PublicApiPlaygroundPanel() {
  const [endpoint, setEndpoint] = useState<EndpointKey>('time');
  const [requestPath, setRequestPath] = useState<string>(ENDPOINT_PRESETS.time.path);
  const [lang, setLang] = useState<'curl' | 'js' | 'python' | 'go' | 'rust'>('curl');
  const [responseText, setResponseText] = useState<string>('');
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const selectEndpoint = (key: EndpointKey) => {
    setEndpoint(key);
    setRequestPath(ENDPOINT_PRESETS[key].path);
    setResponseText('');
    setStatusCode(null);
    setLatencyMs(null);
  };

  const fullUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${requestPath}`
      : `https://timepilots.netlify.app${requestPath}`;

  const snippet =
    lang === 'curl'
      ? `curl -s "${fullUrl}" | jq`
      : lang === 'js'
        ? `const res = await fetch("${fullUrl}");\nconst data = await res.json();\nconsole.log(data);`
        : lang === 'python'
          ? `import requests\n\nres = requests.get("${fullUrl}", timeout=10)\nprint(res.json())`
          : lang === 'go'
            ? `resp, err := http.Get("${fullUrl}")\nif err != nil { log.Fatal(err) }\ndefer resp.Body.Close()`
            : `let body = reqwest::get("${fullUrl}").await?.text().await?;\nprintln!("{}", body);`;

  const runLiveRequest = async () => {
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch(requestPath);
      setLatencyMs(Math.round(performance.now() - t0));
      setStatusCode(res.status);
      const data = await res.json();
      setResponseText(JSON.stringify(data, null, 2));
    } catch {
      setLatencyMs(Math.round(performance.now() - t0));
      setStatusCode(0);
      setResponseText(JSON.stringify({ error: 'Network error calling endpoint' }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">Live /api/v1/* Request Builder</h2>
          <p className="text-xs text-muted-foreground">Free public REST API · CORS enabled · No authentication required.</p>
        </div>
        <a
          href="/openapi.json"
          download="timepilot-openapi.json"
          className="inline-flex h-8 items-center gap-1.5 border border-border bg-muted/40 px-3 text-xs font-medium text-foreground hover:bg-foreground hover:text-background transition-colors"
        >
          <Download className="h-3.5 w-3.5" /> OpenAPI 3.1 JSON
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(ENDPOINT_PRESETS) as EndpointKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => selectEndpoint(key)}
            className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
              endpoint === key ? 'border-foreground bg-foreground text-background font-semibold' : 'border-border bg-muted/40 hover:border-foreground/50'
            }`}
          >
            {ENDPOINT_PRESETS[key].label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={requestPath}
          onChange={(e) => setRequestPath(e.target.value)}
          className="flex-1 h-10 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground"
        />
        <button
          type="button"
          onClick={runLiveRequest}
          disabled={loading}
          className="h-10 rounded-md bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? 'Sending…' : 'Send Live Request'}
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['curl', 'js', 'python', 'go', 'rust'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`border px-2.5 py-1 text-[11px] font-medium uppercase ${
                  lang === l ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {l === 'js' ? 'fetch' : l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              copyToClipboard(snippet, `Copied ${lang} snippet`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }}
            className="border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {copied ? 'Copied!' : 'Copy snippet'}
          </button>
        </div>
        <pre className="overflow-auto tp-scrollbar rounded-lg border border-border bg-neutral-950 p-3.5 font-mono text-xs text-neutral-100">
          <code>{snippet}</code>
        </pre>
      </div>

      {responseText && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Response</span>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              {latencyMs !== null && (
                <span className="border border-border bg-muted/40 px-2 py-0.5 text-muted-foreground">
                  {latencyMs} ms
                </span>
              )}
              <span
                className={`px-2 py-0.5 font-semibold ${
                  statusCode && statusCode >= 200 && statusCode < 300
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                HTTP {statusCode}
              </span>
            </div>
          </div>
          <pre className="max-h-80 overflow-auto tp-scrollbar rounded-lg border border-border bg-neutral-950 p-4 font-mono text-xs text-neutral-100">
            <code>{responseText}</code>
          </pre>
        </div>
      )}
    </section>
  );
}

function CitySelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        {cities.map((city) => (
          <option key={city.id} value={city.citySlug}>
            {city.name}, {city.country}
          </option>
        ))}
      </select>
    </label>
  );
}

function CountrySelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        {ALL_COUNTRIES.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}
