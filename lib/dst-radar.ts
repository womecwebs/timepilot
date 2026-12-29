import { getTimezoneOffset, getUTCOffsetString } from './timezone-utils';
import type { City } from './timezone-data';

export interface DstTransition {
  dateIso: string; // YYYY-MM-DD (UTC)
  fromOffsetHours: number;
  toOffsetHours: number;
  fromOffsetStr: string;
  toOffsetStr: string;
  deltaHours: number;
  direction: 'Spring forward' | 'Fall back';
}

export interface MismatchWindow {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  summary: string;
  normalGapHours: number;
  temporaryGapHours: number;
  corridor: string;
}

/**
 * Scan every calendar day in a given UTC year to detect exact DST transitions
 * strictly from the runtime IANA timezone database.
 */
export function findZoneTransitionsForYear(timezone: string, year: number): DstTransition[] {
  const transitions: DstTransition[] = [];
  let prevDate = new Date(Date.UTC(year, 0, 1, 12, 0));
  let prevOffset = getTimezoneOffset(timezone, prevDate);

  const end = Date.UTC(year, 11, 31, 12, 0);
  for (let ts = prevDate.getTime() + 86_400_000; ts <= end; ts += 86_400_000) {
    const curDate = new Date(ts);
    const curOffset = getTimezoneOffset(timezone, curDate);
    if (curOffset !== prevOffset) {
      const delta = Number((curOffset - prevOffset).toFixed(2));
      transitions.push({
        dateIso: curDate.toISOString().slice(0, 10),
        fromOffsetHours: prevOffset,
        toOffsetHours: curOffset,
        fromOffsetStr: getUTCOffsetString(prevOffset),
        toOffsetStr: getUTCOffsetString(curOffset),
        deltaHours: delta,
        direction: delta > 0 ? 'Spring forward' : 'Fall back',
      });
    }
    prevOffset = curOffset;
  }

  return transitions;
}

/** Detect exact calendar windows in `year` when two zones deviate from their usual gap. */
export function findPairMismatchWindows(
  zoneA: string,
  zoneB: string,
  corridor: string,
  year: number
): MismatchWindow[] {
  const daily: Array<{ dateIso: string; diff: number }> = [];
  const start = Date.UTC(year, 0, 1, 12, 0);
  const end = Date.UTC(year, 11, 31, 12, 0);

  for (let ts = start; ts <= end; ts += 86_400_000) {
    const d = new Date(ts);
    const diff = Number((getTimezoneOffset(zoneB, d) - getTimezoneOffset(zoneA, d)).toFixed(2));
    daily.push({ dateIso: d.toISOString().slice(0, 10), diff });
  }

  // Baseline = most frequent gap (mode) across the calendar year
  const counts = new Map<number, number>();
  daily.forEach((row) => counts.set(row.diff, (counts.get(row.diff) || 0) + 1));
  const normalGap = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;

  const windows: MismatchWindow[] = [];
  let runStart: string | null = null;
  let runDiff = normalGap;

  for (let i = 0; i < daily.length; i++) {
    const row = daily[i];
    if (row.diff !== normalGap) {
      if (runStart === null) {
        runStart = row.dateIso;
        runDiff = row.diff;
      }
    } else if (runStart !== null) {
      const endDate = daily[i - 1].dateIso;
      windows.push({
        id: `${corridor}-${runStart}`,
        title: corridor,
        corridor,
        startDate: runStart,
        endDate,
        normalGapHours: normalGap,
        temporaryGapHours: runDiff,
        summary: `Gap shifts temporarily from ${Math.abs(normalGap)}h to ${Math.abs(runDiff)}h.`,
      });
      runStart = null;
    }
  }
  if (runStart !== null) {
    windows.push({
      id: `${corridor}-${runStart}`,
      title: corridor,
      corridor,
      startDate: runStart,
      endDate: daily[daily.length - 1].dateIso,
      normalGapHours: normalGap,
      temporaryGapHours: runDiff,
      summary: `Gap shifts temporarily from ${Math.abs(normalGap)}h to ${Math.abs(runDiff)}h.`,
    });
  }

  return windows;
}

export function buildAnnualMismatchWindows(year: number): MismatchWindow[] {
  const corridors: Array<[string, string, string]> = [
    ['America/New_York', 'Europe/London', 'US East ↔ UK'],
    ['America/New_York', 'Europe/Berlin', 'US East ↔ Central Europe'],
    ['Europe/London', 'Australia/Sydney', 'UK ↔ Sydney'],
    ['America/New_York', 'Africa/Cairo', 'US East ↔ Cairo'],
  ];
  return corridors
    .flatMap(([a, b, label]) => findPairMismatchWindows(a, b, label, year))
    .sort((x, y) => x.startDate.localeCompare(y.startDate));
}

export function buildDstReminderIcs(
  title: string,
  dateIso: string,
  description: string
): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  // Remind 2 days ahead so recurring meetings can be adjusted cleanly
  const remindDate = new Date(Date.UTC(y, m - 1, d - 2));
  const nextDate = new Date(Date.UTC(y, m - 1, d - 1));
  const dt = remindDate.toISOString().slice(0, 10).replace(/-/g, '');
  const dtEnd = nextDate.toISOString().slice(0, 10).replace(/-/g, '');
  const clean = (s: string) => s.replace(/[\r\n,;]/g, ' ');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TimePilot//DSTRadar//EN',
    'BEGIN:VEVENT',
    `UID:timepilot-dst-${dateIso}@timepilot`,
    `DTSTART;VALUE=DATE:${dt}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${clean(title)}`,
    `DESCRIPTION:${clean(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function sampleCorridorTimesAcrossYear(
  anchorCity: City,
  otherCity: City,
  anchorHour: number,
  anchorMinute: number,
  year: number
): Array<{ label: string; dateIso: string; otherLocal: string; diffHours: number }> {
  const probes = [
    { label: 'Mid-January (Standard)', dateIso: `${year}-01-15` },
    { label: 'Late March (US/EU Mismatch)', dateIso: `${year}-03-20` },
    { label: 'Mid-July (Summer DST)', dateIso: `${year}-07-15` },
    { label: 'Late October (EU/US Mismatch)', dateIso: `${year}-10-29` },
  ];

  return probes.map((p) => {
    const noon = new Date(`${p.dateIso}T12:00:00Z`);
    const anchorOff = getTimezoneOffset(anchorCity.timezone, noon);
    const otherOff = getTimezoneOffset(otherCity.timezone, noon);
    const diffHours = Number((otherOff - anchorOff).toFixed(2));
    const totalMin = ((Math.round((anchorHour + anchorMinute / 60 + diffHours) * 60) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return {
      label: p.label,
      dateIso: p.dateIso,
      otherLocal: `${hh}:${mm}`,
      diffHours,
    };
  });
}
