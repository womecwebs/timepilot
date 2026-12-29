'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '@/lib/timezone-data';
import {
  buildAnnualMismatchWindows,
  buildDstReminderIcs,
  findZoneTransitionsForYear,
  sampleCorridorTimesAcrossYear,
} from '@/lib/dst-radar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Calendar, Clock, Download, Globe, Radio } from 'lucide-react';

const MONITORED_ZONES = [
  { id: 'us', label: 'US East (New York)', timezone: 'America/New_York' },
  { id: 'uk', label: 'United Kingdom (London)', timezone: 'Europe/London' },
  { id: 'eu', label: 'Central Europe (Berlin)', timezone: 'Europe/Berlin' },
  { id: 'au', label: 'Australia (Sydney)', timezone: 'Australia/Sydney' },
  { id: 'eg', label: 'Egypt (Cairo)', timezone: 'Africa/Cairo' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dayOfYearRatio(dateIso: string, year: number): number {
  const start = Date.UTC(year, 0, 1);
  const target = Date.parse(`${dateIso}T00:00:00Z`);
  const daysInYear = Date.UTC(year + 1, 0, 1) - start;
  return Math.max(0, Math.min(100, ((target - start) / daysInYear) * 100));
}

function downloadTextFile(filename: string, contents: string) {
  const blob = new Blob([contents], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function DstRadarClient() {
  const [year, setYear] = useState<number>(2026);
  const [todayIso, setTodayIso] = useState<string>('2026-01-01');
  const [anchorId, setAnchorId] = useState<string>('new-york');
  const [peerId, setPeerId] = useState<string>('london');
  const [meetingTime, setMeetingTime] = useState<string>('10:00');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    setYear(now.getUTCFullYear());
    setTodayIso(now.toISOString().slice(0, 10));
  }, []);

  const mismatchWindows = useMemo(() => buildAnnualMismatchWindows(year), [year]);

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
  const peerCity = useMemo(
    () => cities.find((c) => c.id === peerId) ?? cities[1],
    [peerId]
  );

  const recurringSamples = useMemo(() => {
    const [hh, mm] = meetingTime.split(':').map((n) => parseInt(n, 10) || 0);
    return sampleCorridorTimesAcrossYear(anchorCity, peerCity, hh, mm, year);
  }, [anchorCity, peerCity, meetingTime, year]);

  const distinctPeerTimes = new Set(recurringSamples.map((s) => s.otherLocal)).size;

  const handleDownloadReminder = (id: string, title: string, dateIso: string, description: string) => {
    const ics = buildDstReminderIcs(title, dateIso, description);
    downloadTextFile(`timepilot-dst-reminder-${dateIso}.ics`, ics);
    setDownloadedId(id);
    setTimeout(() => setDownloadedId(null), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Year Bar & Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <Radio className="h-5 w-5 text-amber-400" />
          <div>
            <div className="text-sm font-semibold">Global DST Divergence Radar</div>
            <div className="text-xs text-muted-foreground">
              {mismatchWindows.length} mismatch windows detected across major corridors in {year}.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[2025, 2026, 2027, 2028].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              className={`rounded-md border px-3 py-1.5 text-xs font-mono font-semibold transition-colors ${
                year === y
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-muted/40 hover:border-foreground/50'
              }`}
            >
              {y}
            </button>
          ))}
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
          {/* Month ruler */}
          <div className="grid grid-cols-12 text-[10px] sm:text-xs font-mono text-muted-foreground border-b border-border pb-2">
            {MONTHS.map((m) => (
              <span key={m} className="text-center">
                {m}
              </span>
            ))}
          </div>

          {/* Group bars by corridor */}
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

          {/* Actionable list with .ics downloads */}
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

      {/* Recurring Meeting Shift Simulator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" />
            Does My Recurring Meeting Shift?
          </CardTitle>
          <CardDescription>
            Test a weekly call anchored in one city and see how the other attendee’s wall-clock time drifts across {year}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Host City (Anchored)</label>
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
              <label className="text-xs font-medium text-muted-foreground">Meeting Time (Host)</label>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Guest City</label>
              <select
                value={peerId}
                onChange={(e) => setPeerId(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.country})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {distinctPeerTimes > 1 ? (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Yes — this call shifts.</strong> Keeping it fixed at {meetingTime} in{' '}
                {anchorCity.name} results in <strong>{distinctPeerTimes} different local times</strong>{' '}
                for {peerCity.name} during {year}.
              </span>
            </div>
          ) : (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
              No drift detected across these four probe dates — both cities keep the same relative gap.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recurringSamples.map((s) => (
              <div key={s.dateIso} className="rounded-lg border border-border bg-muted/40 p-3.5 space-y-1">
                <div className="text-[11px] font-medium text-muted-foreground">{s.label}</div>
                <div className="text-xs font-mono text-muted-foreground">{s.dateIso}</div>
                <div className="pt-2 text-lg font-bold font-mono">{s.otherLocal}</div>
                <div className="text-xs text-muted-foreground">
                  in {peerCity.name} ({s.diffHours >= 0 ? `+${s.diffHours}` : s.diffHours}h)
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
