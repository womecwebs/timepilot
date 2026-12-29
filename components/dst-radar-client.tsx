'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, Radio } from 'lucide-react';
import { toast } from 'sonner';
import { cities } from '@/lib/timezone-data';
import { getTimezoneOffset, zonedDateTimeToUtc } from '@/lib/timezone-utils';
import {
  buildAnnualMismatchWindows,
  buildDstReminderIcs,
  findZoneTransitionsForYear,
} from '@/lib/dst-radar';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_CHIP_ACTIVE_CLS,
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

const MONITORED_ZONES = [
  { id: 'us', label: 'US East (New York)', timezone: 'America/New_York' },
  { id: 'uk', label: 'United Kingdom (London)', timezone: 'Europe/London' },
  { id: 'eu', label: 'Central Europe (Berlin)', timezone: 'Europe/Berlin' },
  { id: 'au', label: 'Australia (Sydney)', timezone: 'Australia/Sydney' },
  { id: 'eg', label: 'Egypt (Cairo)', timezone: 'Africa/Cairo' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
];

type RadarTab = 'timeline' | 'drift' | 'transitions';

function dayOfYearRatio(dateIso: string, year: number): number {
  const start = Date.UTC(year, 0, 1);
  const target = Date.parse(`${dateIso}T00:00:00Z`);
  const daysInYear = Date.UTC(year + 1, 0, 1) - start;
  return Math.max(0, Math.min(100, ((target - start) / daysInYear) * 100));
}

function downloadBlob(filename: string, contents: string, mime = 'text/calendar;charset=utf-8') {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildAnnualIcsFeed(year: number): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TimePilot//DST Mismatch Radar//EN',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:TimePilot Global DST Transitions ${year}`,
  ];
  MONITORED_ZONES.forEach((z) => {
    findZoneTransitionsForYear(z.timezone, year).forEach((t) => {
      const dt = t.dateIso.replace(/-/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `UID:dst-${z.id}-${dt}@timepilots.netlify.app`,
        `DTSTART;VALUE=DATE:${dt}`,
        `SUMMARY:Clock Change: ${z.label} (${t.direction})`,
        `DESCRIPTION:${z.label} (${z.timezone}) shifts from ${t.fromOffsetStr} to ${t.toOffsetStr}.`,
        'END:VEVENT'
      );
    });
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function formatHourInZone(instant: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(instant);
}

export function DstRadarClient() {
  const [year, setYear] = useState<number>(2026);
  const [todayIso, setTodayIso] = useState<string>('2026-01-01');
  const [anchorId, setAnchorId] = useState<string>('new-york');
  const [peerIds, setPeerIds] = useState<string[]>(['london', 'berlin', 'dubai']);
  const [weekday, setWeekday] = useState<number>(1);
  const [meetingTime, setMeetingTime] = useState<string>('10:00');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [copiedAlert, setCopiedAlert] = useState(false);
  const [activeTab, setActiveTab] = useState<RadarTab>('timeline');

  useEffect(() => {
    const now = new Date();
    setYear(now.getUTCFullYear());
    setTodayIso(now.toISOString().slice(0, 10));
  }, []);

  const mismatchWindows = useMemo(() => buildAnnualMismatchWindows(year), [year]);

  const liveStatus = useMemo(() => {
    const active = mismatchWindows.find((w) => todayIso >= w.startDate && todayIso <= w.endDate);
    if (active) {
      return {
        active: true,
        label: `ACTIVE MISMATCH: ${active.corridor} (${active.startDate} → ${active.endDate})`,
      };
    }
    const todayTs = Date.parse(`${todayIso}T00:00:00Z`);
    const next = mismatchWindows
      .filter((w) => Date.parse(`${w.startDate}T00:00:00Z`) > todayTs)
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
    if (next) {
      const days = Math.ceil((Date.parse(`${next.startDate}T00:00:00Z`) - todayTs) / 86_400_000);
      return {
        active: false,
        label: `Next mismatch in ${days}d (${next.corridor})`,
      };
    }
    return { active: false, label: `No remaining mismatch windows in ${year}` };
  }, [mismatchWindows, todayIso, year]);

  const zoneCards = useMemo(() => {
    const todayTs = Date.parse(`${todayIso}T00:00:00Z`);
    return MONITORED_ZONES.map((z) => {
      const transitions = findZoneTransitionsForYear(z.timezone, year);
      const next = transitions.find((t) => Date.parse(`${t.dateIso}T00:00:00Z`) >= todayTs) ?? null;
      const daysUntil = next
        ? Math.ceil((Date.parse(`${next.dateIso}T00:00:00Z`) - todayTs) / 86_400_000)
        : null;
      return { ...z, transitions, next, daysUntil };
    });
  }, [year, todayIso]);

  const anchorCity = useMemo(
    () => cities.find((c) => c.id === anchorId) ?? cities[0],
    [anchorId]
  );

  const peerCities = useMemo(
    () =>
      peerIds
        .map((id) => cities.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [peerIds]
  );

  const weeklyDriftRows = useMemo(() => {
    const [hh, mm] = meetingTime.split(':').map((n) => parseInt(n, 10) || 0);
    const jan1 = new Date(Date.UTC(year, 0, 1));
    const firstDowOffset = (weekday - jan1.getUTCDay() + 7) % 7;
    const baselineTimes = new Map<string, string>();
    const rows: Array<{
      week: number;
      dateIso: string;
      localTimes: Record<string, string>;
      driftedCities: string[];
    }> = [];

    for (let w = 0; w < 52; w++) {
      const cur = new Date(Date.UTC(year, 0, 1 + firstDowOffset + w * 7));
      if (cur.getUTCFullYear() !== year) break;
      const instant = zonedDateTimeToUtc(
        {
          year: cur.getUTCFullYear(),
          month: cur.getUTCMonth() + 1,
          day: cur.getUTCDate(),
          hour: hh,
          minute: mm,
        },
        anchorCity.timezone
      );
      const localTimes: Record<string, string> = {};
      const driftedCities: string[] = [];

      peerCities.forEach((pc) => {
        const formatted = formatHourInZone(instant, pc.timezone);
        localTimes[pc.id] = formatted;
        if (!baselineTimes.has(pc.id)) baselineTimes.set(pc.id, formatted);
        else if (baselineTimes.get(pc.id) !== formatted) driftedCities.push(pc.name);
      });

      rows.push({
        week: w + 1,
        dateIso: cur.toISOString().slice(0, 10),
        localTimes,
        driftedCities,
      });
    }
    return rows;
  }, [year, weekday, meetingTime, anchorCity, peerCities]);

  const driftedWeeks = weeklyDriftRows.filter((r) => r.driftedCities.length > 0);
  const displayedDriftWeeks = useMemo(() => {
    const picks: typeof weeklyDriftRows = [];
    weeklyDriftRows.forEach((row, idx) => {
      const prev = weeklyDriftRows[idx - 1];
      const changed =
        idx === 0 ||
        !prev ||
        peerCities.some((pc) => row.localTimes[pc.id] !== prev.localTimes[pc.id]);
      if (changed) picks.push(row);
    });
    return picks;
  }, [weeklyDriftRows, peerCities]);

  const slackHeadsUp = useMemo(() => {
    const first = displayedDriftWeeks[0];
    return [
      `Heads-up: DST shifts affect our recurring ${WEEKDAYS.find((d) => d.value === weekday)?.label || 'Monday'} ${meetingTime} ${anchorCity.name} call in ${year}.`,
      driftedWeeks.length > 0
        ? `${driftedWeeks.length} week(s) shift local times for: ${Array.from(new Set(driftedWeeks.flatMap((r) => r.driftedCities))).join(', ')}.`
        : `No shift detected for selected cities in ${year}.`,
      first
        ? `Baseline (${first.dateIso}): ${peerCities.map((p) => `${p.name} ${first.localTimes[p.id]}`).join(' · ')}`
        : '',
      `Check exact schedule: https://timepilots.netlify.app/tools/dst-mismatch-radar`,
    ]
      .filter(Boolean)
      .join('\n');
  }, [weekday, meetingTime, anchorCity.name, year, driftedWeeks, displayedDriftWeeks, peerCities]);

  const handleCopyAlert = async () => {
    try {
      await navigator.clipboard.writeText(slackHeadsUp);
      setCopiedAlert(true);
      toast.success('Copied Slack / Email DST alert');
      setTimeout(() => setCopiedAlert(false), 1800);
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  const handleDownloadReminder = (id: string, title: string, dateIso: string, description: string) => {
    downloadBlob(`timepilot-dst-reminder-${dateIso}.ics`, buildDstReminderIcs(title, dateIso, description));
    setDownloadedId(id);
    setTimeout(() => setDownloadedId(null), 2000);
  };

  const handleDownloadAnnualFeed = () => {
    downloadBlob(`timepilot-global-dst-${year}.ics`, buildAnnualIcsFeed(year));
    toast.success(`Downloaded ${year} Global DST .ics feed`);
  };

  const buildDatasetRows = () =>
    [2027, 2028].flatMap((y) =>
      buildAnnualMismatchWindows(y).map((w) => ({
        year: y,
        corridor: w.corridor,
        start_date: w.startDate,
        end_date: w.endDate,
        summary: w.summary,
        ny_offset_jan: getTimezoneOffset('America/New_York', new Date(`${y}-01-15T12:00:00Z`)),
        lon_offset_jan: getTimezoneOffset('Europe/London', new Date(`${y}-01-15T12:00:00Z`)),
      }))
    );

  const downloadDatasetCsv = () => {
    const rows = buildDatasetRows();
    const header = 'year,corridor,start_date,end_date,summary';
    const body = rows.map(
      (r) => `${r.year},"${r.corridor}",${r.start_date},${r.end_date},"${r.summary.replace(/"/g, '""')}"`
    );
    downloadBlob('timepilot-dst-mismatch-2027-2028.csv', [header, ...body].join('\n'), 'text/csv;charset=utf-8');
    toast.success('Downloaded 2027–2028 CSV dataset');
  };

  const downloadDatasetJson = () => {
    downloadBlob(
      'timepilot-dst-mismatch-2027-2028.json',
      JSON.stringify(
        { source: 'TimePilot (timepilots.netlify.app)', dataset: '2027-2028 Global DST Mismatch Windows', rows: buildDatasetRows() },
        null,
        2
      ),
      'application/json;charset=utf-8'
    );
    toast.success('Downloaded 2027–2028 JSON dataset');
  };

  return (
    <CockpitFrame>
      <CockpitHeader
        title={
          <>
            <Radio className={`h-4 w-4 ${liveStatus.active ? 'text-amber-400' : 'text-emerald-400'}`} />
            <span>DST Mismatch Radar</span>
          </>
        }
        meta={<span className={liveStatus.active ? 'text-amber-300' : 'text-neutral-400'}>{liveStatus.label}</span>}
        actions={
          <>
            <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
              {[2026, 2027, 2028].map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  className={`px-2 py-1 font-mono tabular-nums transition-colors ${
                    year === y
                      ? 'bg-white text-neutral-950 font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleDownloadAnnualFeed} className={COCKPIT_BTN_PRIMARY}>
              <Download className="h-3.5 w-3.5" />
              Annual .ics
            </button>
            <SaveToDashboardLink href="/dashboard/dst-radar" label="Dashboard" />
          </>
        }
      />

      <CockpitSubBar>
        <span className="text-[11px] text-neutral-400">
          Amber spans mark weeks when normal hour gaps break between regions.
        </span>
        <CockpitTabs<RadarTab>
          items={[
            { id: 'timeline', label: 'Mismatch Timeline', count: mismatchWindows.length },
            { id: 'drift', label: 'Call Drift Simulator', count: driftedWeeks.length },
            { id: 'transitions', label: 'Switches & Dataset' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
          ariaLabel="DST radar view"
        />
      </CockpitSubBar>

      {activeTab === 'timeline' && (
        <div className="p-4 space-y-4">
          <div className="space-y-3">
            <div className="grid grid-cols-12 text-[10px] font-mono text-neutral-500 border-b border-white/10 pb-1.5">
              {MONTHS.map((m) => (
                <span key={m} className="text-center">
                  {m}
                </span>
              ))}
            </div>
            {Array.from(new Set(mismatchWindows.map((w) => w.corridor))).map((corridor) => {
              const items = mismatchWindows.filter((w) => w.corridor === corridor);
              return (
                <div key={corridor} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{corridor}</span>
                    <span className="font-mono text-[11px] text-neutral-500">{items.length}w</span>
                  </div>
                  <div className="relative h-5 w-full bg-neutral-900 border border-white/10 overflow-hidden">
                    {items.map((w) => {
                      const left = dayOfYearRatio(w.startDate, year);
                      const right = dayOfYearRatio(w.endDate, year);
                      const width = Math.max(1.5, right - left + 0.35);
                      return (
                        <div
                          key={w.id}
                          title={`${w.corridor}: ${w.startDate} to ${w.endDate}`}
                          style={{ left: `${left}%`, width: `${width}%` }}
                          className="absolute top-0 bottom-0 bg-amber-500/80 border-x border-amber-300"
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="divide-y divide-white/10 border border-white/10">
            {mismatchWindows.map((w) => (
              <div
                key={w.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 hover:bg-white/5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-white">{w.corridor}</span>
                    <span className="font-mono text-[11px] text-amber-400">
                      {w.startDate} → {w.endDate}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-0.5">{w.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadReminder(
                      w.id,
                      `DST Mismatch Alert: ${w.corridor}`,
                      w.startDate,
                      `${w.summary} Review recurring calendar invites covering ${w.startDate} through ${w.endDate}.`
                    )
                  }
                  className={COCKPIT_BTN_GHOST}
                >
                  <Download className="h-3 w-3" />
                  {downloadedId === w.id ? 'Saved' : 'Remind .ics'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'drift' && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_150px_120px_auto] gap-3 items-end">
            <div>
              <CockpitFieldLabel>Host city</CockpitFieldLabel>
              <select
                value={anchorId}
                onChange={(e) => setAnchorId(e.target.value)}
                className={COCKPIT_SELECT_CLS}
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.country})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <CockpitFieldLabel>Weekday</CockpitFieldLabel>
              <select
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
                className={COCKPIT_SELECT_CLS}
              >
                {WEEKDAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <CockpitFieldLabel>Time</CockpitFieldLabel>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
              />
            </div>
            <button type="button" onClick={handleCopyAlert} className={COCKPIT_BTN_PRIMARY}>
              {copiedAlert ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedAlert ? 'Copied' : 'Copy Alert'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['london', 'berlin', 'new-york', 'los-angeles', 'dubai', 'mumbai', 'tokyo', 'sydney'].map((id) => {
              const city = cities.find((c) => c.id === id);
              if (!city) return null;
              const active = peerIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    setPeerIds((prev) =>
                      prev.includes(id)
                        ? prev.length > 1
                          ? prev.filter((x) => x !== id)
                          : prev
                        : prev.length < 4
                        ? [...prev, id]
                        : prev
                    )
                  }
                  className={active ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
                >
                  {city.name}
                </button>
              );
            })}
          </div>

          {driftedWeeks.length > 0 && (
            <div className="flex items-start gap-2 border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>{driftedWeeks.length} drifted week(s)</strong> detected in {year}. Milestones below mark exact shifts.
              </span>
            </div>
          )}

          <div className="overflow-x-auto tp-scrollbar border border-white/10">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs tabular-nums">
              <thead className="border-b border-white/10 bg-neutral-900/60 text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-3.5 py-2 font-medium">Week</th>
                  <th className="px-3.5 py-2 font-medium">Date</th>
                  {peerCities.map((pc) => (
                    <th key={pc.id} className="px-3.5 py-2 font-medium">
                      {pc.name}
                    </th>
                  ))}
                  <th className="px-3.5 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {displayedDriftWeeks.map((row) => (
                  <tr
                    key={row.dateIso}
                    className={row.driftedCities.length > 0 ? 'bg-amber-500/10' : 'bg-neutral-950'}
                  >
                    <td className="px-3.5 py-2 font-mono text-neutral-400">W{row.week}</td>
                    <td className="px-3.5 py-2 font-mono text-white">{row.dateIso}</td>
                    {peerCities.map((pc) => (
                      <td key={pc.id} className="px-3.5 py-2 font-mono font-semibold text-white">
                        {row.localTimes[pc.id]}
                      </td>
                    ))}
                    <td className="px-3.5 py-2">
                      {row.driftedCities.length > 0 ? (
                        <span className="text-amber-400 font-semibold">Shifted</span>
                      ) : (
                        <span className="text-neutral-500">Baseline</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'transitions' && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {zoneCards.map((z) => (
              <div key={z.id} className="bg-neutral-950 p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-white">{z.label}</p>
                      <p className="font-mono text-[10px] text-neutral-500">{z.timezone}</p>
                    </div>
                    {z.next && (
                      <span className="font-mono text-[11px] font-semibold text-white whitespace-nowrap">
                        {z.daysUntil === 0 ? 'Today' : `${z.daysUntil}d`}
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 space-y-1 text-[11px]">
                    {z.transitions.map((t) => (
                      <div key={t.dateIso} className="flex items-center justify-between gap-2">
                        <span className="text-neutral-400">{t.direction}</span>
                        <span className="font-mono text-neutral-200 tabular-nums">
                          {t.dateIso} ({t.fromOffsetStr.replace(':00', '')}→{t.toOffsetStr.replace(':00', '')})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {z.transitions[0] && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadReminder(
                        `zone-${z.id}-${z.transitions[0].dateIso}`,
                        `Clock Change: ${z.label}`,
                        z.transitions[0].dateIso,
                        `${z.label} shifts ${z.transitions[0].direction} on ${z.transitions[0].dateIso}.`
                      )
                    }
                    className={`${COCKPIT_BTN_GHOST} w-full`}
                  >
                    <Download className="h-3 w-3" />
                    {downloadedId === `zone-${z.id}-${z.transitions[0].dateIso}` ? 'Saved .ics' : 'Reminder .ics'}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-neutral-900/50 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-white">2027–2028 Global DST Mismatch Dataset</p>
              <p className="text-[11px] text-neutral-400">Open dataset for HR leads, journalists, and schedulers.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={downloadDatasetCsv} className={COCKPIT_BTN_GHOST}>
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>
              <button type="button" onClick={downloadDatasetJson} className={COCKPIT_BTN_GHOST}>
                <Download className="h-3.5 w-3.5" />
                JSON
              </button>
            </div>
          </div>
        </div>
      )}

      <CockpitFooterBar
        left={<span>IANA runtime transition data covering 2026–2028.</span>}
        right={
          <button type="button" onClick={downloadDatasetCsv} className={COCKPIT_BTN_GHOST}>
            <Download className="h-3.5 w-3.5" />
            2027–28 CSV
          </button>
        }
      />
    </CockpitFrame>
  );
}
