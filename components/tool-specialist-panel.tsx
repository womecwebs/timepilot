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
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_CHIP_ACTIVE_CLS,
  COCKPIT_CHIP_CLS,
  COCKPIT_INPUT_CLS,
  COCKPIT_SELECT_CLS,
  CockpitFieldLabel,
  CockpitTabs,
} from '@/components/tool-cockpit';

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

function CitySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (slug: string) => void;
}) {
  return (
    <div>
      <CockpitFieldLabel>{label}</CockpitFieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={COCKPIT_SELECT_CLS}
      >
        {cities.map((c) => (
          <option key={c.citySlug} value={c.citySlug}>
            {c.name}, {c.country}
          </option>
        ))}
      </select>
    </div>
  );
}

function CountrySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (code: string) => void;
}) {
  return (
    <div>
      <CockpitFieldLabel>{label}</CockpitFieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={COCKPIT_SELECT_CLS}
      >
        {ALL_COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} ({c.code})
          </option>
        ))}
      </select>
    </div>
  );
}

export function ToolSpecialistPanel({
  purpose,
  embedded = false,
}: {
  purpose: string;
  embedded?: boolean;
}) {
  const content = (() => {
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
  })();

  if (!content) return null;
  if (embedded) return content;
  return (
    <section className="border border-white/15 bg-neutral-950 p-4 text-white">
      {content}
    </section>
  );
}

/* 1. meeting-time-calculator */
function MeetingPresetsPanel() {
  const [snap, setSnap] = useState<15 | 30>(30);
  const [activePreset, setActivePreset] = useState('US+EU');
  const presets = [
    { id: 'US+EU', label: 'US + EU', cities: 'new-york,london,berlin', note: 'Best overlap 13:00–16:00 UTC', window: '09:00–12:00 NY · 14:00–17:00 London · 15:00–18:00 Berlin' },
    { id: 'US+IN', label: 'US + India', cities: 'new-york,chicago,mumbai', note: 'Best overlap 13:00–14:30 UTC (half-hour IST)', window: '09:00–10:30 NY · 08:00–09:30 Chicago · 18:30–20:00 Mumbai' },
    { id: 'EU+JP', label: 'EU + Japan', cities: 'london,berlin,tokyo', note: 'Best overlap 07:00–09:00 UTC', window: '08:00–10:00 London · 09:00–11:00 Berlin · 16:00–18:00 Tokyo' },
    { id: 'FTS', label: 'Follow-the-Sun', cities: 'san-francisco,london,dubai,tokyo', note: 'No single full-team work hour — rotate weekly', window: 'Alternate AMER/EMEA and EMEA/APAC anchors' },
  ];
  const current = presets.find((p) => p.id === activePreset) || presets[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <Link
              key={p.id}
              href={`/tools/meeting-time-calculator?cities=${p.cities}`}
              onClick={() => setActivePreset(p.id)}
              className={activePreset === p.id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
            >
              {p.label}
            </Link>
          ))}
        </div>

        <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
          {([15, 30] as const).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => setSnap(step)}
              className={`px-2 py-1 font-mono ${
                snap === step ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {step}m
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10">
        {presets.map((p) => (
          <Link
            key={p.id}
            href={`/tools/meeting-time-calculator?cities=${p.cities}`}
            onClick={() => setActivePreset(p.id)}
            className={`p-3.5 transition-colors ${
              activePreset === p.id ? 'bg-neutral-900' : 'bg-neutral-950 hover:bg-neutral-900/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">{p.label}</span>
              <span className="font-mono text-[10px] text-neutral-400">{snap}m snap</span>
            </div>
            <p className="mt-1 text-xs text-neutral-300">{p.note}</p>
            <p className="mt-1 font-mono text-[11px] text-neutral-500 tabular-nums">{p.window}</p>
          </Link>
        ))}
      </div>

      <p className="text-[11px] text-neutral-400">
        Selected: <span className="text-white font-medium">{current.label}</span>. Switch to the <span className="text-white">24h Scrubber</span> tab to drag exact times and export calendar invites.
      </p>
    </div>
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-neutral-400">
          Standard 09:00–17:00 local window across 8 major business hubs.
        </span>
        <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
          <input
            type="checkbox"
            checked={lunchBreak}
            onChange={(e) => setLunchBreak(e.target.checked)}
            className="accent-white"
          />
          Flag 12:00–13:00 lunch
        </label>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 border border-white/10">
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
            ? `Closes ${Math.floor((1020 - mins) / 60)}h ${(1020 - mins) % 60}m`
            : isLunch
            ? `Back ${780 - mins}m`
            : isWeekend
            ? 'Weekend'
            : mins < 540
            ? `Opens ${Math.floor((540 - mins) / 60)}h ${(540 - mins) % 60}m`
            : 'Closed';

          return (
            <div key={slug} className="bg-neutral-950 p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-white truncate">{city.name}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    isOpen ? 'bg-emerald-400' : isLunch ? 'bg-amber-400' : 'bg-neutral-600'
                  }`}
                />
              </div>
              <p className="font-mono text-lg font-bold tabular-nums text-white">
                {now ? `${String(hm.h).padStart(2, '0')}:${String(hm.m).padStart(2, '0')}` : '--:--'}
              </p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                <span className={isOpen ? 'text-emerald-400' : isLunch ? 'text-amber-400' : 'text-neutral-500'}>
                  {isOpen ? 'Open' : isLunch ? 'Lunch' : 'Closed'}
                </span>{' '}
                · {deltaLabel}
              </p>
            </div>
          );
        })}
      </div>
    </div>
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
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <CitySelect label="City" value={citySlug} onChange={setCitySlug} />
        <div>
          <CockpitFieldLabel>Date</CockpitFieldLabel>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        <div>
          <CockpitFieldLabel>Local Time</CockpitFieldLabel>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        <div>
          <CockpitFieldLabel>Inspect Year</CockpitFieldLabel>
          <input
            type="number"
            min={1990}
            max={2035}
            value={yearInspect}
            onChange={(e) => setYearInspect(Math.max(1990, Math.min(2035, Number(e.target.value) || 2026)))}
            className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="divide-y divide-white/10 border border-white/10">
        {formats.map((f) => (
          <div key={f.key} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs hover:bg-white/5">
            <span className="text-neutral-400 w-36">{f.label}</span>
            <code className="flex-1 font-mono text-white tabular-nums break-all">{f.value}</code>
            <button
              type="button"
              onClick={() => handleCopy(f.key, f.value)}
              className={copiedKey === f.key ? COCKPIT_BTN_PRIMARY : COCKPIT_BTN_GHOST}
            >
              {copiedKey === f.key ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              Copy
            </button>
          </div>
        ))}
      </div>

      <p className="font-mono text-[11px] text-neutral-400 tabular-nums">
        {city.timezone} · Current {offsetStr} · {yearInspect} offsets: Jan {histJan} · Jul {histJul}
      </p>
    </div>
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
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <CitySelect label="Base city" value={baseSlug} onChange={setBaseSlug} />
        <div>
          <CockpitFieldLabel>Reference date</CockpitFieldLabel>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        {targets.length < 6 && (
          <div>
            <CockpitFieldLabel>Add target ({targets.length}/6)</CockpitFieldLabel>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value && !targets.includes(e.target.value)) {
                  setTargets((prev) => [...prev, e.target.value]);
                }
              }}
              className={COCKPIT_SELECT_CLS}
            >
              <option value="">Select city...</option>
              {cities.map((c) => (
                <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-x-auto tp-scrollbar border border-white/10">
        <table className="w-full min-w-[480px] text-left text-xs tabular-nums">
          <thead className="border-b border-white/10 bg-neutral-900/60 text-[10px] uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="px-3.5 py-2 font-medium">Target</th>
              <th className="px-3.5 py-2 font-medium">Offset</th>
              <th className="px-3.5 py-2 font-medium">vs {base.name}</th>
              <th className="px-3.5 py-2 font-medium">Seasonal Gap</th>
              <th className="px-3.5 py-2 font-medium text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {targets.map((slug) => {
              const t = cities.find((c) => c.citySlug === slug);
              if (!t) return null;
              const off = getTimezoneOffset(t.timezone, instant);
              const diff = off - baseOffset;
              const tJan = getTimezoneOffset(t.timezone, new Date(`${date.slice(0, 4)}-01-15T12:00:00Z`));
              const tJul = getTimezoneOffset(t.timezone, new Date(`${date.slice(0, 4)}-07-15T12:00:00Z`));
              const mismatch = baseJan - baseJul !== tJan - tJul;
              return (
                <tr key={slug} className="hover:bg-white/5">
                  <td className="px-3.5 py-2 font-medium text-white">{t.name}</td>
                  <td className="px-3.5 py-2 font-mono text-neutral-400">{getTimezoneOffsetString(t.timezone, instant)}</td>
                  <td className="px-3.5 py-2 font-mono font-semibold text-white">
                    {diff === 0 ? '±0h' : `${diff > 0 ? '+' : '−'}${formatOffsetDelta(diff)}`}
                  </td>
                  <td className="px-3.5 py-2">
                    <span className={mismatch ? 'text-amber-400 font-medium' : 'text-emerald-400'}>
                      {mismatch ? 'Shifts yearly' : 'Fixed gap'}
                    </span>
                  </td>
                  <td className="px-3.5 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setTargets((prev) => (prev.length > 1 ? prev.filter((x) => x !== slug) : prev))}
                      className="text-neutral-500 hover:text-white p-1"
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
    </div>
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
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_160px_130px_110px_100px] gap-3 items-end">
        <div>
          <CockpitFieldLabel>Event title</CockpitFieldLabel>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={COCKPIT_INPUT_CLS} />
        </div>
        <CitySelect label="Host city" value={hostSlug} onChange={setHostSlug} />
        <div>
          <CockpitFieldLabel>Date</CockpitFieldLabel>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        <div>
          <CockpitFieldLabel>Time</CockpitFieldLabel>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        <div>
          <CockpitFieldLabel>Duration</CockpitFieldLabel>
          <select value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className={COCKPIT_SELECT_CLS}>
            {[30, 45, 60, 90, 120].map((m) => (
              <option key={m} value={m}>{m}m</option>
            ))}
          </select>
        </div>
      </div>

      <pre className="whitespace-pre-wrap border border-white/10 bg-neutral-900 p-3 font-mono text-xs text-neutral-200 leading-relaxed">
        {blurb}
      </pre>

      <div className="flex flex-wrap gap-2">
        <a href={googleUrl} target="_blank" rel="noopener noreferrer" className={COCKPIT_BTN_PRIMARY}>
          Google Calendar <ExternalLink className="h-3 w-3" />
        </a>
        <a href={outlookUrl} target="_blank" rel="noopener noreferrer" className={COCKPIT_BTN_GHOST}>
          Outlook <ExternalLink className="h-3 w-3" />
        </a>
        <button type="button" onClick={downloadIcs} className={COCKPIT_BTN_GHOST}>
          <Download className="h-3.5 w-3.5" /> Apple / .ics
        </button>
        <button type="button" onClick={() => copyToClipboard(blurb, 'Copied Luma/LinkedIn blurb')} className={COCKPIT_BTN_GHOST}>
          <Copy className="h-3.5 w-3.5" /> Copy Blurb
        </button>
      </div>
    </div>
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
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px_auto] gap-3 items-end">
        <CitySelect label="Host city" value={hostSlug} onChange={setHostSlug} />
        <CitySelect label="Attendee city" value={attendeeSlug} onChange={setAttendeeSlug} />
        <div>
          <CockpitFieldLabel>Date</CockpitFieldLabel>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
        </div>
        <button type="button" onClick={() => copyToClipboard(mdExport, 'Copied Markdown agenda')} className={COCKPIT_BTN_PRIMARY}>
          <Copy className="h-3.5 w-3.5" /> Markdown
        </button>
      </div>

      <div className="divide-y divide-white/10 border border-white/10">
        {sessions.map((s) => (
          <div key={s.id} className="grid grid-cols-[100px_minmax(0,1fr)_80px_auto] gap-2 items-center px-3 py-2">
            <input
              type="time"
              value={s.time}
              onChange={(e) => setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, time: e.target.value } : x)))}
              className="h-8 border border-white/15 bg-neutral-900 px-2 font-mono text-xs text-white"
            />
            <input
              value={s.title}
              onChange={(e) => setSessions((prev) => prev.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)))}
              className="h-8 border border-white/15 bg-neutral-900 px-2.5 text-xs text-white"
            />
            <span className="font-mono text-xs font-semibold text-white text-right tabular-nums">
              {convert(s.time)}
            </span>
            <button
              type="button"
              onClick={() => setSessions((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== s.id) : prev))}
              className="text-neutral-500 hover:text-white p-1"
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
          className={COCKPIT_BTN_GHOST}
        >
          <Plus className="h-3.5 w-3.5" /> Add Session
        </button>
      )}
    </div>
  );
}

/* 7. shift-planner */
function ShiftCoveragePanel() {
  const [template, setTemplate] = useState<'8h' | '12h'>('8h');
  const shifts =
    template === '8h'
      ? [
          { hub: 'APAC (Tokyo / Sydney)', start: 0, end: 8 },
          { hub: 'EMEA (London / Berlin)', start: 8, end: 16 },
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-neutral-300">
          {uncovered.length === 0 ? (
            <span className="text-emerald-400 font-medium">Full 24-hour UTC coverage achieved.</span>
          ) : (
            <span>
              <strong className="text-rose-400">{uncovered.length} uncovered UTC hour(s):</strong>{' '}
              <span className="font-mono">{uncovered.map((h) => `${String(h).padStart(2, '0')}:00`).join(', ')}</span>
            </span>
          )}
        </p>
        <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
          {(['8h', '12h'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTemplate(t)}
              className={`px-2.5 py-1 font-mono ${template === t ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'}`}
            >
              {t} rotation
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 sm:grid-cols-[repeat(24,minmax(0,1fr))] gap-px bg-white/10 border border-white/10">
        {Array.from({ length: 24 }, (_, hr) => {
          const count = shifts.filter((s) => hr >= s.start && hr < s.end).length;
          return (
            <div
              key={hr}
              title={`${String(hr).padStart(2, '0')}:00 UTC — ${count} hub(s) active`}
              className={`h-9 flex items-center justify-center font-mono text-[10px] ${
                count === 0
                  ? 'bg-rose-500/25 text-rose-300 font-bold'
                  : count >= 2
                  ? 'bg-emerald-500/30 text-white font-bold'
                  : 'bg-neutral-950 text-neutral-400'
              }`}
            >
              {hr}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10 text-xs">
        {shifts.map((s) => (
          <div key={s.hub} className="bg-neutral-950 px-3 py-2">
            <p className="font-medium text-white">{s.hub}</p>
            <p className="font-mono text-[11px] text-neutral-400 tabular-nums">
              {String(s.start).padStart(2, '0')}:00–{String(s.end).padStart(2, '0')}:00 UTC
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 8. call-scheduler */
const CALLING_CODES: Record<string, string> = {
  'United States': '+1',
  Canada: '+1',
  'United Kingdom': '+44',
  Germany: '+49',
  France: '+33',
  UAE: '+971',
  India: '+91',
  Japan: '+81',
  Australia: '+61',
  Singapore: '+65',
  Egypt: '+20',
};

function CallEtiquettePanel() {
  const [targetSlug, setTargetSlug] = useState('tokyo');
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
  }, []);

  const city = cities.find((c) => c.citySlug === targetSlug) || cities[0];
  const dialCode = CALLING_CODES[city.country] || '+';
  const hm = now ? getLocalHourMinutes(now, city.timezone) : { h: 12, m: 0, dow: 1 };
  const politeness =
    hm.h >= 9 && hm.h < 18
      ? { score: '95/100', label: 'Ideal business call window', color: 'text-emerald-400' }
      : hm.h >= 7 && hm.h < 21
      ? { score: '68/100', label: 'Ask before dialing (off-peak)', color: 'text-amber-400' }
      : { score: '15/100', label: 'Avoid calling (likely asleep)', color: 'text-rose-400' };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
        <div className="bg-neutral-950 p-3">
          <CitySelect label="Calling city" value={targetSlug} onChange={setTargetSlug} />
        </div>
        <div className="bg-neutral-950 p-3 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500">Calling code</span>
          <span className="font-mono text-2xl font-bold text-white tabular-nums">{dialCode}</span>
        </div>
        <div className="bg-neutral-950 p-3 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500">Politeness now</span>
          <span className={`font-mono text-lg font-bold tabular-nums ${politeness.color}`}>{politeness.score}</span>
          <span className="text-[11px] text-neutral-400">{politeness.label}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => copyToClipboard(`tel:${dialCode}`, `Copied tel:${dialCode}`)} className={COCKPIT_BTN_PRIMARY}>
          <Copy className="h-3.5 w-3.5" /> Copy tel:{dialCode}
        </button>
        <button
          type="button"
          onClick={() =>
            copyToClipboard(
              `Hi — calling ${city.name} (${dialCode}) during local window ${String(hm.h).padStart(2, '0')}:${String(hm.m).padStart(2, '0')}.`,
              'Copied call intro'
            )
          }
          className={COCKPIT_BTN_GHOST}
        >
          <Copy className="h-3.5 w-3.5" /> Copy Call Intro
        </button>
      </div>
    </div>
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
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <CitySelect label="Your base city" value={mySlug} onChange={setMySlug} />
        <CitySelect label="Client city" value={clientSlug} onChange={setClientSlug} />
        <div>
          <CockpitFieldLabel>Weekly retainer hours</CockpitFieldLabel>
          <input
            type="number"
            min={1}
            max={60}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value) || 1)}
            className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
          />
        </div>
      </div>

      <pre className="whitespace-pre-wrap border border-white/10 bg-neutral-900 p-3 font-mono text-xs text-neutral-200 leading-relaxed">
        {signature}
      </pre>

      <button type="button" onClick={() => copyToClipboard(signature, 'Copied email signature')} className={COCKPIT_BTN_PRIMARY}>
        <Copy className="h-3.5 w-3.5" /> Copy Email Signature
      </button>
    </div>
  );
}

/* 10. world-holiday-calendar */
function HolidayComparisonPanel() {
  const [firstCode, setFirstCode] = useState('US');
  const [secondCode, setSecondCode] = useState('GB');
  const getCountryName = (code: string) => ALL_COUNTRIES.find((item) => item.code === code)?.name || code;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <CountrySelect label="First country" value={firstCode} onChange={setFirstCode} />
        <CountrySelect label="Second country" value={secondCode} onChange={setSecondCode} />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <PublicHolidays country={getCountryName(firstCode)} countryCode={firstCode} />
        <PublicHolidays country={getCountryName(secondCode)} countryCode={secondCode} />
      </div>
    </div>
  );
}

/* 11. dst-checker */
function DstLookupPanel() {
  const [citySlug, setCitySlug] = useState('london');
  const [noDstOnly, setNoDstOnly] = useState(false);
  const year = 2026;
  const filteredCities = noDstOnly
    ? cities.filter(
        (c) =>
          getTimezoneOffset(c.timezone, new Date(`${year}-01-15T12:00:00Z`)) ===
          getTimezoneOffset(c.timezone, new Date(`${year}-07-15T12:00:00Z`))
      )
    : cities;
  const city = filteredCities.find((c) => c.citySlug === citySlug) || filteredCities[0] || cities[0];
  const transitions = findZoneTransitionsForYear(city.timezone, year);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-sm">
          <CockpitFieldLabel>Select city</CockpitFieldLabel>
          <select
            value={city.citySlug}
            onChange={(e) => setCitySlug(e.target.value)}
            className={COCKPIT_SELECT_CLS}
          >
            {filteredCities.map((c) => (
              <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
            ))}
          </select>
        </div>
        <label className="inline-flex h-9 items-center gap-2 border border-white/15 bg-neutral-900 px-3 text-xs text-neutral-300 cursor-pointer">
          <input type="checkbox" checked={noDstOnly} onChange={(e) => setNoDstOnly(e.target.checked)} className="accent-white" />
          No-DST safe cities only
        </label>
      </div>

      {transitions.length === 0 ? (
        <div className="border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
          <strong>{city.name}</strong> ({city.timezone}) does not observe Daylight Saving Time in {year}. Fixed offset year-round.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-px bg-white/10 border border-white/10 text-xs">
          {transitions.map((t) => (
            <div key={t.dateIso} className="bg-neutral-950 p-4 space-y-1">
              <p className="text-[11px] uppercase tracking-wider text-neutral-400">{t.direction}</p>
              <p className="font-mono text-lg font-bold text-white tabular-nums">{t.dateIso}</p>
              <p className="font-mono text-neutral-400 tabular-nums">{t.fromOffsetStr} → {t.toOffsetStr}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 12. time-api-playground */
type EndpointKey = 'time' | 'convert' | 'overlap' | 'dst';

const ENDPOINT_PRESETS: Record<EndpointKey, { label: string; path: string }> = {
  time: { label: '/v1/time', path: '/api/v1/time?tz=Asia/Tokyo' },
  convert: { label: '/v1/convert', path: '/api/v1/convert?from=America/New_York&to=Europe/London&at=2026-03-20T14:00:00Z' },
  overlap: { label: '/v1/overlap', path: '/api/v1/overlap?cities=london,new-york,mumbai&date=2026-06-15&duration=60' },
  dst: { label: '/v1/dst', path: '/api/v1/dst?tz=Europe/London&year=2026' },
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(ENDPOINT_PRESETS) as EndpointKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectEndpoint(key)}
              className={`${endpoint === key ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS} font-mono`}
            >
              GET {ENDPOINT_PRESETS[key].label}
            </button>
          ))}
        </div>
        <a href="/openapi.json" download="timepilot-openapi.json" className={COCKPIT_BTN_GHOST}>
          <Download className="h-3.5 w-3.5" /> OpenAPI 3.1
        </a>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={requestPath}
          onChange={(e) => setRequestPath(e.target.value)}
          className={`${COCKPIT_INPUT_CLS} flex-1 font-mono text-xs`}
        />
        <button type="button" onClick={runLiveRequest} disabled={loading} className={COCKPIT_BTN_PRIMARY}>
          {loading ? 'Sending…' : 'Send Request'}
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CockpitTabs
            items={[
              { id: 'curl', label: 'cURL' },
              { id: 'js', label: 'fetch' },
              { id: 'python', label: 'Python' },
              { id: 'go', label: 'Go' },
              { id: 'rust', label: 'Rust' },
            ]}
            active={lang}
            onChange={setLang}
            ariaLabel="Code language"
          />
          <button
            type="button"
            onClick={() => {
              copyToClipboard(snippet, `Copied ${lang} snippet`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }}
            className={COCKPIT_BTN_GHOST}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre className="overflow-auto tp-scrollbar border border-white/10 bg-neutral-900 p-3 font-mono text-xs text-neutral-100">
          <code>{snippet}</code>
        </pre>
      </div>

      {responseText && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-neutral-400">
            <span className={statusCode && statusCode < 400 ? 'text-emerald-400' : 'text-rose-400'}>
              HTTP {statusCode}
            </span>
            <span>{latencyMs} ms</span>
          </div>
          <pre className="max-h-56 overflow-auto tp-scrollbar border border-white/10 bg-neutral-900 p-3 font-mono text-xs text-neutral-200">
            <code>{responseText}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
