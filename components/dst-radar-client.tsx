'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '@/lib/timezone-data';
import { getTimezoneOffset, zonedDateTimeToUtc } from '@/lib/timezone-utils';
import {
  buildAnnualMismatchWindows,
  buildDstReminderIcs,
  findZoneTransitionsForYear,
} from '@/lib/dst-radar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { AlertTriangle, Calendar, Check, Clock, Copy, Download, Globe, Radio } from 'lucide-react';
import { toast } from 'sonner';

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

  useEffect(() => {
    const now = new Date();
    setYear(now.getUTCFullYear());
    setTodayIso(now.toISOString().slice(0, 10));
  }, []);

  const mismatchWindows = useMemo(() => buildAnnualMismatchWindows(year), [year]);

  // Live Status Banner
  const liveStatus = useMemo(() => {
    const active = mismatchWindows.find((w) => todayIso >= w.startDate && todayIso <= w.endDate);
    if (active) {
      return { active: true, label: `ACTIVE MISMATCH THIS WEEK: ${active.corridor} (${active.startDate} → ${active.endDate})` };
    }
    const todayTs = Date.parse(`${todayIso}T00:00:00Z`);
    const next = mismatchWindows
      .filter((w) => Date.parse(`${w.startDate}T00:00:00Z`) > todayTs)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
    if (next) {
      const days = Math.ceil((Date.parse(`${next.startDate}T00:00:00Z`) - todayTs) / 86_400_000);
      return { active: false, label: `Next mismatch begins in ${days} day${days === 1 ? '' : 's'} (${next.corridor})` };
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

  // Week-by-week Recurring Call Drift Simulator (selected weekday across all 52 weeks)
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
        if (!baselineTimes.has(pc.id)) {
          baselineTimes.set(pc.id, formatted);
        } else if (baselineTimes.get(pc.id) !== formatted) {
          driftedCities.push(pc.name);
        }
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
    // Show first baseline week plus all transition/drifted milestones (compact scannable view)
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
    const lines = [
      `Heads-up: DST shifts will affect our recurring ${WEEKDAYS.find((d) => d.value === weekday)?.label || 'Monday'} ${meetingTime} ${anchorCity.name} call in ${year}.`,
      driftedWeeks.length > 0
        ? `${driftedWeeks.length} week(s) shift local times for: ${Array.from(new Set(driftedWeeks.flatMap((r) => r.driftedCities))).join(', ')}.`
        : `No shift detected for selected cities in ${year}.`,
      first
        ? `Baseline (${first.dateIso}): ${peerCities.map((p) => `${p.name} ${first.localTimes[p.id]}`).join(' · ')}`
        : '',
      `Check exact schedule: https://timepilots.netlify.app/tools/dst-mismatch-radar`,
    ].filter(Boolean);
    return lines.join('\n');
  }, [weekday, meetingTime, anchorCity.name, year, driftedWeeks, displayedDriftWeeks, peerCities]);

  const handleCopyAlert = async () => {
    try {
      await navigator.clipboard.writeText(slackHeadsUp);
      setCopiedAlert(true);
      toast.success('Copied Slack / Email DST heads-up alert');
      setTimeout(() => setCopiedAlert(false), 1800);
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  const handleDownloadReminder = (id: string, title: string, dateIso: string, description: string) => {
    const ics = buildDstReminderIcs(title, dateIso, description);
    downloadBlob(`timepilot-dst-reminder-${dateIso}.ics`, ics);
    setDownloadedId(id);
    setTimeout(() => setDownloadedId(null), 2500);
  };

  const handleDownloadAnnualFeed = () => {
    downloadBlob(`timepilot-global-dst-${year}.ics`, buildAnnualIcsFeed(year));
    toast.success(`Downloaded ${year} Global DST .ics feed`);
  };

  // Exportable 2027-2028 journalist / HR mismatch dataset (CSV & JSON)
  const buildDatasetRows = () => {
    const years = [2027, 2028];
    return years.flatMap((y) =>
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
  };

  const downloadDatasetCsv = () => {
    const rows = buildDatasetRows();
    const header = 'year,corridor,start_date,end_date,summary';
    const body = rows.map(
      (r) => `${r.year},"${r.corridor}",${r.start_date},${r.end_date},"${r.summary.replace(/"/g, '""')}"`
    );
    downloadBlob('timepilot-dst-mismatch-2027-2028.csv', [header, ...body].join('\n'), 'text/csv;charset=utf-8');
    toast.success('Downloaded 2027–2028 DST mismatch CSV dataset');
  };

  const downloadDatasetJson = () => {
    const rows = buildDatasetRows();
    downloadBlob(
      'timepilot-dst-mismatch-2027-2028.json',
      JSON.stringify({ source: 'TimePilot (timepilots.netlify.app)', dataset: '2027-2028 Global DST Mismatch Windows', rows }, null, 2),
      'application/json;charset=utf-8'
    );
    toast.success('Downloaded 2027–2028 DST mismatch JSON dataset');
  };

  return (
    <div className="space-y-8">
      {/* Live Status Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-xs font-medium ${
          liveStatus.active
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            : 'border-border bg-card text-foreground'
        }`}
      >
        <div className="flex items-center gap-2">
          <Radio className={`h-4 w-4 shrink-0 ${liveStatus.active ? 'text-amber-400' : 'text-emerald-400'}`} />
          <span>{liveStatus.label}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[2026, 2027, 2028].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              className={`border px-3 py-1 text-xs font-mono font-semibold transition-colors ${
                year === y
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-muted/40 hover:border-foreground/50'
              }`}
            >
              {y}
            </button>
          ))}
          <Button variant="outline" size="sm" onClick={handleDownloadAnnualFeed} className="h-7 text-xs">
            <Download className="mr-1.5 h-3 w-3" />
            Annual .ics
          </Button>
          <SaveToDashboardLink href="/dashboard/dst-radar" />
        </div>
      </div>

      {/* 12-Month Divergence Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            {year} Mismatch Window Timeline
          </CardTitle>
          <CardDescription>
            Amber bars mark exact calendar weeks when normal hour gaps break because regions switch clocks on different Sundays.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-12 text-[10px] sm:text-xs font-mono text-muted-foreground border-b border-border pb-2">
            {MONTHS.map((m) => (
              <span key={m} className="text-center">
                {m}
              </span>
            ))}
          </div>

          <div className="space-y-4">
            {Array.from(new Set(mismatchWindows.map((w) => w.corridor))).map((corridor) => {
              const items = mismatchWindows.filter((w) => w.corridor === corridor);
              return (
                <div key={corridor} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{corridor}</span>
                    <span className="text-muted-foreground font-mono">
                      {items.length} {items.length === 1 ? 'window' : 'windows'}
                    </span>
                  </div>
                  <div className="relative h-7 w-full rounded bg-neutral-200 dark:bg-neutral-900 border border-border overflow-hidden">
                    {items.map((w) => {
                      const left = dayOfYearRatio(w.startDate, year);
                      const right = dayOfYearRatio(w.endDate, year);
                      const width = Math.max(1.5, right - left + 0.35);
                      return (
                        <div
                          key={w.id}
                          title={`${w.corridor}: ${w.startDate} to ${w.endDate} — ${w.summary}`}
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

          <div className="divide-y divide-border rounded-lg border border-border overflow-hidden mt-4">
            {mismatchWindows.map((w) => (
              <div
                key={w.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-card hover:bg-muted/40 transition-colors"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{w.corridor}</span>
                    <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-mono text-amber-400">
                      {w.startDate} → {w.endDate}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{w.summary}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    handleDownloadReminder(
                      w.id,
                      `DST Mismatch Alert: ${w.corridor}`,
                      w.startDate,
                      `${w.summary} Review recurring calendar invites covering ${w.startDate} through ${w.endDate}.`
                    )
                  }
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  {downloadedId === w.id ? 'Saved .ics' : 'Remind (.ics)'}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recurring Call Drift Simulator (Week-by-Week Shifts) */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                Recurring Call Drift Simulator ({year})
              </CardTitle>
              <CardDescription>
                Pick an anchored host city, weekday, and hour to track every week where participant wall-clock times drift.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopyAlert}>
              {copiedAlert ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copiedAlert ? 'Copied alert' : 'Copy Slack/Email alert'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Base Host City</label>
              <select
                value={anchorId}
                onChange={(e) => setAnchorId(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.country})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Weekday</label>
              <select
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {WEEKDAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Meeting Time ({anchorCity.name})</label>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground block">Participant Cities (click to toggle)</span>
            <div className="flex flex-wrap gap-1.5">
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
                    className={`border px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-foreground bg-foreground text-background font-semibold'
                        : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>

          {driftedWeeks.length > 0 ? (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>{driftedWeeks.length} drifted week{driftedWeeks.length === 1 ? '' : 's'} detected in {year}.</strong>{' '}
                Each transition milestone below shows exact participant local times when the gap shifts.
              </span>
            </div>
          ) : (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              No drift detected across all 52 weeks of {year}.
            </div>
          )}

          <div className="overflow-x-auto tp-scrollbar rounded-lg border border-border">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs tabular-nums">
              <thead className="border-b border-border bg-muted/50 uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Week</th>
                  <th className="px-4 py-2.5 font-semibold">Date</th>
                  {peerCities.map((pc) => (
                    <th key={pc.id} className="px-4 py-2.5 font-semibold">
                      {pc.name}
                    </th>
                  ))}
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayedDriftWeeks.map((row) => (
                  <tr
                    key={row.dateIso}
                    className={row.driftedCities.length > 0 ? 'bg-amber-500/10' : 'bg-card'}
                  >
                    <td className="px-4 py-2.5 font-mono text-muted-foreground">W{row.week}</td>
                    <td className="px-4 py-2.5 font-mono text-foreground">{row.dateIso}</td>
                    {peerCities.map((pc) => (
                      <td key={pc.id} className="px-4 py-2.5 font-mono font-semibold text-foreground">
                        {row.localTimes[pc.id]}
                      </td>
                    ))}
                    <td className="px-4 py-2.5">
                      {row.driftedCities.length > 0 ? (
                        <span className="font-semibold text-amber-400">Shifted</span>
                      ) : (
                        <span className="text-muted-foreground">Baseline</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Regional Transition Countdowns */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Globe className="h-5 w-5 text-muted-foreground" />
          Exact Clock Transitions ({year})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {zoneCards.map((z) => (
            <Card key={z.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{z.label}</CardTitle>
                <CardDescription className="font-mono text-xs">{z.timezone}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {z.next ? (
                  <div className="rounded-md border border-border bg-muted/40 p-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-muted-foreground">Next switch</div>
                      <div className="font-semibold font-mono text-sm">{z.next.dateIso}</div>
                    </div>
                    <span className="rounded bg-foreground text-background px-2 py-0.5 font-mono text-[11px] font-bold">
                      {z.daysUntil === 0 ? 'Today' : `In ${z.daysUntil}d`}
                    </span>
                  </div>
                ) : (
                  <div className="rounded-md border border-border bg-muted/40 p-2.5 text-muted-foreground">
                    No remaining transitions in {year}.
                  </div>
                )}

                <div className="space-y-1.5">
                  {z.transitions.map((t) => (
                    <div key={t.dateIso} className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">{t.direction}</span>
                      <span className="font-mono">
                        {t.dateIso} ({t.fromOffsetStr.replace(':00', '')}→{t.toOffsetStr.replace(':00', '')})
                      </span>
                    </div>
                  ))}
                  {z.transitions.length === 0 && (
                    <div className="text-muted-foreground">No DST observed in {year}.</div>
                  )}
                </div>

                {z.transitions[0] && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-8 text-xs border border-border"
                    onClick={() =>
                      handleDownloadReminder(
                        `zone-${z.id}-${z.transitions[0].dateIso}`,
                        `Clock Change: ${z.label}`,
                        z.transitions[0].dateIso,
                        `${z.label} shifts ${z.transitions[0].direction} on ${z.transitions[0].dateIso} (${z.transitions[0].fromOffsetStr} to ${z.transitions[0].toOffsetStr}).`
                      )
                    }
                  >
                    <Download className="mr-1.5 h-3 w-3" />
                    {downloadedId === `zone-${z.id}-${z.transitions[0].dateIso}`
                      ? 'Downloaded!'
                      : 'Add Switch Reminder (.ics)'}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 2027-2028 Open Research Dataset (CSV & JSON) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">2027–2028 Global DST Mismatch Dataset</CardTitle>
          <CardDescription>
            Downloadable reference dataset for HR teams, operations leads, journalists, and automated scheduling workflows.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={downloadDatasetCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Download CSV (2027–2028)
          </Button>
          <Button variant="outline" size="sm" onClick={downloadDatasetJson}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Download JSON (2027–2028)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
