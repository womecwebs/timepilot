import { City } from './timezone-data';
import { getTimezoneOffset, getUTCOffsetString, parseTimeToHours } from './timezone-utils';
import { buildDiscordTag } from './discord-utils';
import { SITE_URL } from './seo-config';
import type { ClockFormat, SnippetFormat } from './storage/types';

export interface MeetingCandidate {
  utcHour: number;
  utcMinute: number;
  score: number;
  quality: 'Excellent' | 'Good' | 'Possible' | 'Poor';
  localTimes: Array<{
    city: string;
    hour: number;
    minute: number;
    band: 'business' | 'awake' | 'sleep';
  }>;
  explanation: string;
}

export interface DstDriftAlert {
  hasWarning: boolean;
  isActiveMismatch: boolean;
  summary: string;
  affectedCities: string[];
  transitionDate?: string;
}

export function scoreMeetingTimes(
  cities: City[],
  date: Date,
  durationMinutes = 60
): MeetingCandidate[] {
  if (!cities.length) return [];
  const candidates: MeetingCandidate[] = [];

  for (let slot = 0; slot < 48; slot++) {
    const utcHour = Math.floor(slot / 2);
    const utcMinute = (slot % 2) * 30;
    const instant = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), utcHour, utcMinute)
    );

    const localTimes = cities.map((city) => {
      const raw = utcHour + utcMinute / 60 + getTimezoneOffset(city.timezone, instant);
      const totalMinutes = ((Math.round(raw * 60) % 1440) + 1440) % 1440;
      const normalized = totalMinutes / 60;
      const hour = Math.floor(totalMinutes / 60);
      const minute = totalMinutes % 60;
      const start = parseTimeToHours(city.businessHoursStart);
      const end = parseTimeToHours(city.businessHoursEnd);
      const endTime = normalized + durationMinutes / 60;
      const band =
        normalized >= start && endTime <= end
          ? 'business'
          : normalized >= 7 && endTime <= 22
          ? 'awake'
          : 'sleep';
      return { city: city.name, hour, minute, band } as const;
    });

    const base =
      localTimes.reduce(
        (sum, item) => sum + (item.band === 'business' ? 100 : item.band === 'awake' ? 58 : 0),
        0
      ) / cities.length;
    const inconvenience = localTimes.map((item) => Math.abs(item.hour + item.minute / 60 - 13));
    const mean = inconvenience.reduce((a, b) => a + b, 0) / inconvenience.length;
    const variance =
      inconvenience.reduce((sum, value) => sum + (value - mean) ** 2, 0) / inconvenience.length;
    const sleepCount = localTimes.filter((item) => item.band === 'sleep').length;
    const score = Math.max(0, Math.round(base - Math.sqrt(variance) * 3 - sleepCount * 18));
    const quality =
      score >= 88 ? 'Excellent' : score >= 70 ? 'Good' : score >= 48 ? 'Possible' : 'Poor';
    const explanation = sleepCount
      ? `${sleepCount} participant location${sleepCount > 1 ? 's' : ''} falls in sleep hours.`
      : localTimes.every((item) => item.band === 'business')
      ? 'Inside every participant’s stored business hours.'
      : 'Avoids sleep hours but requires an early or late call for someone.';

    candidates.push({ utcHour, utcMinute, score, quality, localTimes, explanation });
  }

  return candidates.sort((a, b) => b.score - a.score || a.utcHour - b.utcHour);
}

export function candidateInstant(date: string, candidate: MeetingCandidate): Date {
  return new Date(
    `${date}T${String(candidate.utcHour).padStart(2, '0')}:${String(candidate.utcMinute).padStart(
      2,
      '0'
    )}:00Z`
  );
}

export function formatLocalSlot(item: MeetingCandidate['localTimes'][number]): string {
  return `${String(item.hour).padStart(2, '0')}:${String(item.minute).padStart(2, '0')}`;
}

export function formatClockTime(hour: number, minute: number, mode: ClockFormat): string {
  const normalizedH = ((hour % 24) + 24) % 24;
  const minStr = String(minute).padStart(2, '0');
  if (mode === '24h') {
    return `${String(normalizedH).padStart(2, '0')}:${minStr}`;
  }
  const period = normalizedH >= 12 ? 'PM' : 'AM';
  const hour12 = normalizedH % 12 || 12;
  return `${hour12}:${minStr} ${period}`;
}

/** Return the calendar day difference (-1, 0, +1) between target and reference timezones at an instant. */
export function getCityDayDelta(
  instant: Date,
  referenceTimezone: string,
  targetTimezone: string
): number {
  const dayKey = (tz: string) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(instant);
    const val = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value);
    return Date.UTC(val('year'), val('month') - 1, val('day'));
  };
  return Math.round((dayKey(targetTimezone) - dayKey(referenceTimezone)) / 86_400_000);
}

/**
 * Inspect whether any participant city changes UTC offset within the next 21 days
 * OR whether two DST-observing cities are currently temporarily out of sync.
 */
export function detectDstDriftWarning(cities: City[], date: Date): DstDriftAlert {
  if (cities.length < 2) {
    return { hasWarning: false, isActiveMismatch: false, summary: '', affectedCities: [] };
  }

  const baseInstant = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12, 0)
  );
  const baseOffsets = cities.map((c) => getTimezoneOffset(c.timezone, baseInstant));
  const affected = new Set<string>();
  let firstTransitionDate: string | undefined;

  for (let dayOffset = 1; dayOffset <= 21; dayOffset++) {
    const check = new Date(baseInstant.getTime() + dayOffset * 86_400_000);
    for (let i = 0; i < cities.length; i++) {
      const nextOffset = getTimezoneOffset(cities[i].timezone, check);
      if (nextOffset !== baseOffsets[i]) {
        affected.add(cities[i].name);
        if (!firstTransitionDate) {
          firstTransitionDate = check.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
          });
        }
      }
    }
  }

  // Also detect if we are currently mid-mismatch vs 14 days ago & 14 days ahead
  const past = new Date(baseInstant.getTime() - 14 * 86_400_000);
  const future = new Date(baseInstant.getTime() + 14 * 86_400_000);
  const pairDiffs = (instant: Date) =>
    cities.slice(1).map((c) => getTimezoneOffset(c.timezone, instant) - getTimezoneOffset(cities[0].timezone, instant));
  const nowDiffs = pairDiffs(baseInstant);
  const pastDiffs = pairDiffs(past);
  const futureDiffs = pairDiffs(future);
  const isActiveMismatch = nowDiffs.some(
    (diff, idx) => diff !== pastDiffs[idx] && pastDiffs[idx] === futureDiffs[idx]
  );

  if (isActiveMismatch) {
    return {
      hasWarning: true,
      isActiveMismatch: true,
      affectedCities: Array.from(affected),
      transitionDate: firstTransitionDate,
      summary: `DST mismatch window active on this date — offsets between participating regions are temporarily shifted compared to their usual gap${
        firstTransitionDate ? ` (next change around ${firstTransitionDate})` : ''
      }.`,
    };
  }

  if (affected.size > 0) {
    const names = Array.from(affected).slice(0, 3).join(', ');
    return {
      hasWarning: true,
      isActiveMismatch: false,
      affectedCities: Array.from(affected),
      transitionDate: firstTransitionDate,
      summary: `Upcoming DST shift around ${firstTransitionDate} affects ${names}. Double-check recurring invites.`,
    };
  }

  return { hasWarning: false, isActiveMismatch: false, summary: '', affectedCities: [] };
}

export interface SnippetPayload {
  title?: string;
  dateStr: string;
  durationMinutes: number;
  startInstant: Date;
  cities: City[];
  clockFormat: ClockFormat;
  dstAlert?: DstDriftAlert;
  shareUrl?: string;
}

function formatRangeInZone(
  startInstant: Date,
  durationMinutes: number,
  timezone: string,
  clockFormat: ClockFormat
): string {
  const endInstant = new Date(startInstant.getTime() + durationMinutes * 60_000);
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: clockFormat === '12h' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hourCycle: clockFormat === '12h' ? 'h12' : 'h23',
    }).format(d);
  return `${fmt(startInstant)}–${fmt(endInstant)}`;
}

function getZoneAbbr(instant: Date, timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short',
    }).formatToParts(instant);
    const raw = parts.find((p) => p.type === 'timeZoneName')?.value || timezone;
    // Node ICU and browser ICU disagree on zero-offset labels (e.g. "GMT" vs "GMT+0").
    if (/^GMT[+-]0(?::?00)?$/.test(raw)) return 'GMT';
    if (/^UTC[+-]0(?::?00)?$/.test(raw)) return 'UTC';
    return raw;
  } catch {
    return timezone;
  }
}

export function buildSnippetText(format: SnippetFormat, payload: SnippetPayload): string {
  const {
    title = 'Proposed sync',
    durationMinutes,
    startInstant,
    cities,
    clockFormat,
    dstAlert,
    shareUrl,
  } = payload;
  if (!cities.length) return '';

  const refTz = cities[0].timezone;
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: refTz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(startInstant);
  const unixSeconds = Math.floor(startInstant.getTime() / 1000);

  const liveUrl =
    shareUrl ||
    `${SITE_URL}/tools/meeting-time-calculator?cities=${cities
      .map((c) => c.citySlug)
      .join(',')}&date=${payload.dateStr}&duration=${durationMinutes}`;

  const rows = cities.map((city) => {
    const range = formatRangeInZone(startInstant, durationMinutes, city.timezone, clockFormat);
    const abbr = getZoneAbbr(startInstant, city.timezone);
    const offset = getUTCOffsetString(getTimezoneOffset(city.timezone, startInstant));
    const delta = getCityDayDelta(startInstant, refTz, city.timezone);
    const dayTag = delta === 1 ? ' (+1 day)' : delta === -1 ? ' (-1 day)' : '';
    return { city: city.name, range, abbr, offset, dayTag };
  });

  switch (format) {
    case 'slack':
      return `${title}: ${dateLabel} · ${rows
        .map((r) => `${r.range} ${r.city} (${r.abbr}${r.dayTag})`)
        .join(' / ')}`;
    case 'discord':
      return `**${title}** (${durationMinutes} min): ${buildDiscordTag(
        unixSeconds,
        'F'
      )} (${buildDiscordTag(unixSeconds, 'R')})\n${liveUrl}`;
    case 'email': {
      const lines = [
        `Hi team,`,
        ``,
        `Does this ${durationMinutes}-minute window work for ${title.toLowerCase()} on ${dateLabel}?`,
        ...rows.map((r) => `- ${r.city}: ${r.range} ${r.abbr} (${r.offset})${r.dayTag}`),
      ];
      if (dstAlert?.hasWarning) {
        lines.push('', `Note: ${dstAlert.summary}`);
      }
      lines.push('', `View live in your timezone: ${liveUrl}`);
      return lines.join('\n');
    }
    case 'markdown': {
      const header = `| City | Local Time (${durationMinutes} min) | Zone |\n| --- | --- | --- |`;
      const body = rows
        .map((r) => `| ${r.city} | ${r.range}${r.dayTag} | ${r.abbr} (${r.offset}) |`)
        .join('\n');
      const note = dstAlert?.hasWarning ? `\n\n> ${dstAlert.summary}` : '';
      return `**${title}** — ${dateLabel}\n\n${header}\n${body}${note}\n\n[Open in TimePilot](${liveUrl})`;
    }
  }
}
