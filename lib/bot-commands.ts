import { parseOmniboxQuery } from '@/lib/query-parser';
import { findPairMismatchWindows, findZoneTransitionsForYear } from '@/lib/dst-radar';
import { buildDiscordAnnouncement, buildDiscordTag } from '@/lib/discord-utils';
import { SITE_URL } from '@/lib/seo-config';

export interface BotCommandResponse {
  ok: boolean;
  title: string;
  lines: string[];
  link?: string;
}

const REGION_TO_ZONE: Record<string, { zone: string; label: string }> = {
  us: { zone: 'America/New_York', label: 'US East' },
  usa: { zone: 'America/New_York', label: 'US East' },
  ny: { zone: 'America/New_York', label: 'New York' },
  nyc: { zone: 'America/New_York', label: 'New York' },
  et: { zone: 'America/New_York', label: 'US East' },
  est: { zone: 'America/New_York', label: 'US East' },
  la: { zone: 'America/Los_Angeles', label: 'Los Angeles' },
  pt: { zone: 'America/Los_Angeles', label: 'US Pacific' },
  pst: { zone: 'America/Los_Angeles', label: 'US Pacific' },
  uk: { zone: 'Europe/London', label: 'UK' },
  gb: { zone: 'Europe/London', label: 'UK' },
  london: { zone: 'Europe/London', label: 'London' },
  eu: { zone: 'Europe/Berlin', label: 'Central Europe' },
  de: { zone: 'Europe/Berlin', label: 'Germany' },
  berlin: { zone: 'Europe/Berlin', label: 'Berlin' },
  paris: { zone: 'Europe/Paris', label: 'Paris' },
  cairo: { zone: 'Africa/Cairo', label: 'Cairo' },
  egypt: { zone: 'Africa/Cairo', label: 'Cairo' },
  sydney: { zone: 'Australia/Sydney', label: 'Sydney' },
  au: { zone: 'Australia/Sydney', label: 'Sydney' },
  australia: { zone: 'Australia/Sydney', label: 'Sydney' },
  tokyo: { zone: 'Asia/Tokyo', label: 'Tokyo' },
  jp: { zone: 'Asia/Tokyo', label: 'Tokyo' },
  dubai: { zone: 'Asia/Dubai', label: 'Dubai' },
  india: { zone: 'Asia/Kolkata', label: 'India' },
  singapore: { zone: 'Asia/Singapore', label: 'Singapore' },
};

function sanitizeText(value: string, maxLen: number = 140): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function handleConvert(args: string): BotCommandResponse {
  const query = sanitizeText(args, 160);
  if (!query) {
    return {
      ok: false,
      title: 'Usage: /timepilot convert',
      lines: ['Try: `/timepilot convert 3pm EST to Tokyo` or `/timepilot convert JFK to SIN 18h`.'],
      link: `${SITE_URL}/time-converter`,
    };
  }

  const parsed = parseOmniboxQuery(query);
  if (!parsed) {
    return {
      ok: false,
      title: 'Could not parse time query',
      lines: [
        `Input: "${query}"`,
        'Try formats like `3pm EST to Tokyo`, `10:30 London in SF`, or `2 weeks from now in Sydney`.',
      ],
      link: `${SITE_URL}/time-converter`,
    };
  }

  const lines = [parsed.headline, parsed.subtext];
  if (parsed.warning) lines.push(`Note: ${parsed.warning}`);
  return {
    ok: true,
    title: parsed.kind === 'flight' ? 'Flight Time Shift' : 'Time Conversion',
    lines,
    link: `${SITE_URL}${parsed.href}`,
  };
}

function handleDst(args: string): BotCommandResponse {
  const tokens = sanitizeText(args, 80)
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const year = new Date().getUTCFullYear();
  if (tokens.length === 0) {
    const usUk = findPairMismatchWindows('America/New_York', 'Europe/London', 'US East ↔ UK', year);
    return {
      ok: true,
      title: `DST Mismatch Windows (${year})`,
      lines: usUk.length
        ? usUk.map((w) => `${w.corridor}: ${w.startDate} to ${w.endDate} — ${w.summary}`)
        : [`No mismatch windows found between US East and UK in ${year}.`],
      link: `${SITE_URL}/tools/dst-mismatch-radar`,
    };
  }

  const first = REGION_TO_ZONE[tokens[0]];
  const second = tokens[1] ? REGION_TO_ZONE[tokens[1]] : null;

  if (!first) {
    return {
      ok: false,
      title: 'Unknown region or city',
      lines: ['Try `/timepilot dst us uk`, `/timepilot dst us eu`, or `/timepilot dst london`.'],
      link: `${SITE_URL}/tools/dst-mismatch-radar`,
    };
  }

  if (second) {
    const corridor = `${first.label} ↔ ${second.label}`;
    const windows = findPairMismatchWindows(first.zone, second.zone, corridor, year);
    if (windows.length === 0) {
      return {
        ok: true,
        title: `${corridor} (${year})`,
        lines: [`No temporary DST mismatch windows detected between ${first.label} and ${second.label} in ${year}.`],
        link: `${SITE_URL}/tools/dst-mismatch-radar`,
      };
    }
    return {
      ok: true,
      title: `${corridor} DST Mismatch (${year})`,
      lines: windows.map((w) => `• ${w.startDate} → ${w.endDate}: ${w.summary}`),
      link: `${SITE_URL}/tools/dst-mismatch-radar`,
    };
  }

  const transitions = findZoneTransitionsForYear(first.zone, year);
  return {
    ok: true,
    title: `${first.label} DST Changes (${year})`,
    lines: transitions.length
      ? transitions.map((t) => `• ${t.dateIso}: ${t.direction} (${t.fromOffsetStr} → ${t.toOffsetStr})`)
      : [`${first.label} does not observe Daylight Saving Time in ${year}.`],
    link: `${SITE_URL}/daylight-saving-time`,
  };
}

function handleDrop(args: string): BotCommandResponse {
  const cleaned = sanitizeText(args, 200);
  // Match: "Optional Title" YYYY-MM-DD HH:mm [UTC]
  const quoted = cleaned.match(/^"([^"]+)"\s+(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})(?:\s*(utc|gmt|z))?$/i);
  const unquoted = cleaned.match(/^(.+?)\s+(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})(?:\s*(utc|gmt|z))?$/i);
  const match = quoted || unquoted;

  if (!match) {
    return {
      ok: false,
      title: 'Usage: /timepilot drop',
      lines: ['Try: `/timepilot drop "Launch Stream" 2027-03-14 16:00 utc`'],
      link: `${SITE_URL}/tools/creator-drop-planner`,
    };
  }

  const title = sanitizeText(match[1], 100) || 'Upcoming Event';
  const datePart = match[2];
  const [hh, mm] = match[3].split(':').map((n) => n.padStart(2, '0'));
  const parsedDate = new Date(`${datePart}T${hh}:${mm}:00Z`);

  if (Number.isNaN(parsedDate.getTime())) {
    return {
      ok: false,
      title: 'Invalid date or time',
      lines: ['Use ISO format `YYYY-MM-DD HH:mm UTC` (for example `2027-03-14 16:00 utc`).'],
      link: `${SITE_URL}/tools/creator-drop-planner`,
    };
  }

  const unixSeconds = Math.floor(parsedDate.getTime() / 1000);
  const announcement = buildDiscordAnnouncement(title, unixSeconds, true);

  return {
    ok: true,
    title: `Event Drop: ${title}`,
    lines: [
      announcement,
      `Quick relative tag: \`${buildDiscordTag(unixSeconds, 'R')}\``,
    ],
    link: `${SITE_URL}/tools/creator-drop-planner?title=${encodeURIComponent(title)}&at=${unixSeconds}`,
  };
}

export function executeTimepilotBotCommand(rawText: string): BotCommandResponse {
  const input = rawText.trim();
  if (!input || input.toLowerCase() === 'help') {
    return {
      ok: true,
      title: 'TimePilot Commands',
      lines: [
        '• `convert 3pm EST to Tokyo` — instant timezone or flight conversion',
        '• `dst us uk` — check annual DST mismatch windows or zone shifts',
        '• `drop "Launch Stream" 2027-03-14 16:00 utc` — generate Discord timestamp & live link',
      ],
      link: `${SITE_URL}/tools`,
    };
  }

  const spaceIdx = input.indexOf(' ');
  const subcommand = (spaceIdx === -1 ? input : input.slice(0, spaceIdx)).toLowerCase();
  const args = spaceIdx === -1 ? '' : input.slice(spaceIdx + 1).trim();

  switch (subcommand) {
    case 'convert':
      return handleConvert(args);
    case 'dst':
      return handleDst(args);
    case 'drop':
      return handleDrop(args);
    default:
      // Allow omitting `convert` for natural-language queries
      return handleConvert(input);
  }
}
