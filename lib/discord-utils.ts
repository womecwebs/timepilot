import { SITE_URL } from '@/lib/seo-config';

export type DiscordStyleCode = 't' | 'T' | 'd' | 'D' | 'f' | 'F' | 'R';

export interface DiscordFormatDescriptor {
  code: DiscordStyleCode;
  label: string;
  description: string;
}

export const DISCORD_FORMATS: readonly DiscordFormatDescriptor[] = [
  { code: 't', label: 'Short Time', description: 'Hours and minutes only' },
  { code: 'T', label: 'Long Time', description: 'Hours, minutes, and seconds' },
  { code: 'd', label: 'Short Date', description: 'Compact numeric date' },
  { code: 'D', label: 'Long Date', description: 'Full month and year' },
  { code: 'f', label: 'Short Date/Time', description: 'Readable date and time (default)' },
  { code: 'F', label: 'Long Date/Time', description: 'Weekday, full date, and time' },
  { code: 'R', label: 'Relative Time', description: 'Live ticking countdown in Discord' },
];

export const TOP_AUDIENCE_CITY_SLUGS = [
  'los-angeles',
  'new-york',
  'sao-paulo',
  'london',
  'berlin',
  'dubai',
  'mumbai',
  'manila',
  'tokyo',
  'sydney',
] as const;

export type CreatorPlatform =
  | 'youtube'
  | 'twitch'
  | 'kick'
  | 'tiktok'
  | 'instagram'
  | 'launch'
  | 'other';

export const CREATOR_PLATFORMS: ReadonlyArray<{ id: CreatorPlatform; label: string }> = [
  { id: 'youtube', label: 'YouTube Premiere' },
  { id: 'twitch', label: 'Twitch Stream' },
  { id: 'kick', label: 'Kick Live' },
  { id: 'tiktok', label: 'TikTok Live' },
  { id: 'instagram', label: 'Instagram Drop' },
  { id: 'launch', label: 'Product Launch' },
  { id: 'other', label: 'Community Event' },
];

/** Format a Discord dynamic timestamp tag for a Unix timestamp in seconds. */
export function buildDiscordTag(unixSeconds: number, code: DiscordStyleCode): string {
  return `<t:${Math.floor(unixSeconds)}:${code}>`;
}

/**
 * Decode a raw Unix timestamp string in either seconds or milliseconds.
 * Returns null if invalid or wildly out of range.
 */
export function parseUnixInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/[,\s]/g, '');
  if (!/^-?\d+$/.test(cleaned)) return null;
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) return null;
  // Auto-detect milliseconds (>= 13 digits or > year 5138 in seconds)
  const seconds = Math.abs(numeric) >= 1e11 ? Math.floor(numeric / 1000) : Math.floor(numeric);
  if (seconds < -8_640_000_000_000 || seconds > 8_640_000_000_000) return null;
  // Keep within JS Date safe bounds (+-100,000 years)
  if (Math.abs(seconds) > 8.64e12) return null;
  return seconds;
}

/** Human-readable relative string mirroring Discord's `:R` formatter. */
export function formatRelativeTime(targetUnixSeconds: number, nowMs: number = Date.now()): string {
  const diffSeconds = Math.round(targetUnixSeconds - nowMs / 1000);
  const abs = Math.abs(diffSeconds);
  const isFuture = diffSeconds >= 0;

  const formatUnit = (value: number, unit: string) => {
    const label = value === 1 ? unit : `${unit}s`;
    return isFuture ? `in ${value} ${label}` : `${value} ${label} ago`;
  };

  if (abs < 5) return isFuture ? 'in a few seconds' : 'just now';
  if (abs < 60) return formatUnit(abs, 'second');
  if (abs < 3600) return formatUnit(Math.round(abs / 60), 'minute');
  if (abs < 86400) return formatUnit(Math.round(abs / 3600), 'hour');
  if (abs < 2_592_000) return formatUnit(Math.round(abs / 86400), 'day');
  if (abs < 31_536_000) return formatUnit(Math.round(abs / 2_592_000), 'month');
  return formatUnit(Math.round(abs / 31_536_000), 'year');
}

/** Preview text approximating how Discord displays a tag in the chosen timezone. */
export function previewDiscordFormat(
  unixSeconds: number,
  code: DiscordStyleCode,
  timezone: string,
  nowMs: number = Date.now(),
  hour12: boolean = false
): string {
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return 'Invalid timestamp';

  if (code === 'R') {
    return formatRelativeTime(unixSeconds, nowMs);
  }

  try {
    switch (code) {
      case 't':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12,
        }).format(date);
      case 'T':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12,
        }).format(date);
      case 'd':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }).format(date);
      case 'D':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(date);
      case 'f':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12,
        }).format(date);
      case 'F':
        return new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12,
        }).format(date);
    }
  } catch {
    return date.toISOString();
  }
}

export function buildDiscordAnnouncement(
  title: string,
  unixSeconds: number,
  includeLiveLink: boolean = true
): string {
  const cleanTitle = title.trim() || 'Upcoming Event';
  const lines = [
    `**${cleanTitle}**`,
    `Starts ${buildDiscordTag(unixSeconds, 'F')} (${buildDiscordTag(unixSeconds, 'R')})`,
  ];
  if (includeLiveLink) {
    lines.push(`Live countdown: ${SITE_URL}/tools/creator-drop-planner?title=${encodeURIComponent(cleanTitle)}&at=${Math.floor(unixSeconds)}`);
  }
  return lines.join('\n');
}

export function formatCountdownParts(targetUnixSeconds: number, nowMs: number = Date.now()) {
  const diffSeconds = Math.max(0, Math.floor(targetUnixSeconds - nowMs / 1000));
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;
  return { days, hours, minutes, seconds, isPast: targetUnixSeconds * 1000 <= nowMs };
}

export function classifyAudienceTimeBand(hour: number): 'Prime' | 'Daytime' | 'Late' {
  if (hour >= 17 && hour <= 22) return 'Prime';
  if (hour >= 8 && hour < 17) return 'Daytime';
  return 'Late';
}
