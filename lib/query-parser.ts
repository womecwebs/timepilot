import { cities, type City } from '@/lib/timezone-data';
import { getTimezoneOffset, getUTCOffsetString, zonedDateTimeToUtc } from '@/lib/timezone-utils';

export interface ParsedOmniboxResult {
  kind: 'conversion' | 'flight';
  headline: string;
  subtext: string;
  href: string;
  warning?: string;
}

const IATA_TO_CITY_SLUG: Record<string, string> = {
  LHR: 'london',
  LGW: 'london',
  STN: 'london',
  JFK: 'new-york',
  EWR: 'new-york',
  LGA: 'new-york',
  NRT: 'tokyo',
  HND: 'tokyo',
  DXB: 'dubai',
  SIN: 'singapore',
  CDG: 'paris',
  ORY: 'paris',
  SYD: 'sydney',
  LAX: 'los-angeles',
  HKG: 'hong-kong',
  BOM: 'mumbai',
  BER: 'berlin',
  AMS: 'amsterdam',
  YYZ: 'toronto',
  YVR: 'vancouver',
  ORD: 'chicago',
  SVO: 'moscow',
  PVG: 'shanghai',
  BKK: 'bangkok',
  MEL: 'melbourne',
  ICN: 'seoul',
  IST: 'istanbul',
  CAI: 'cairo',
  GRU: 'sao-paulo',
  MEX: 'mexico-city',
  JNB: 'johannesburg',
  DOH: 'doha',
  FCO: 'rome',
  MAD: 'madrid',
  LIS: 'lisbon',
  VIE: 'vienna',
  ZRH: 'zurich',
  ATH: 'athens',
  ARN: 'stockholm',
  CPH: 'copenhagen',
  OSL: 'oslo',
  HEL: 'helsinki',
  WAW: 'warsaw',
  PRG: 'prague',
  EZE: 'buenos-aires',
  GIG: 'rio-de-janeiro',
  CPT: 'cape-town',
  NBO: 'nairobi',
  LOS: 'lagos',
  TLV: 'tel-aviv',
  DEL: 'delhi',
  BLR: 'bangalore',
  MNL: 'manila',
  CGK: 'jakarta',
  KUL: 'kuala-lumpur',
  AKL: 'auckland',
  SFO: 'san-francisco',
  MIA: 'miami',
  BOS: 'boston',
  SEA: 'seattle',
  IAH: 'houston',
  DFW: 'dallas',
  DEN: 'denver',
  PHX: 'phoenix',
};

const CITY_ALIASES: Record<string, string> = {
  ny: 'new-york',
  nyc: 'new-york',
  'new york': 'new-york',
  manhattan: 'new-york',
  la: 'los-angeles',
  'los angeles': 'los-angeles',
  sf: 'san-francisco',
  'san fran': 'san-francisco',
  'san francisco': 'san-francisco',
  uk: 'london',
  ldn: 'london',
  london: 'london',
  tokyo: 'tokyo',
  paris: 'paris',
  berlin: 'berlin',
  dubai: 'dubai',
  singapore: 'singapore',
  sydney: 'sydney',
  mumbai: 'mumbai',
  bombay: 'mumbai',
  delhi: 'delhi',
  'new delhi': 'delhi',
  bangalore: 'bangalore',
  bengaluru: 'bangalore',
  hongkong: 'hong-kong',
  'hong kong': 'hong-kong',
  bangkok: 'bangkok',
  seoul: 'seoul',
  toronto: 'toronto',
  vancouver: 'vancouver',
  chicago: 'chicago',
  miami: 'miami',
  boston: 'boston',
  seattle: 'seattle',
  dallas: 'dallas',
  houston: 'houston',
  denver: 'denver',
  phoenix: 'phoenix',
  amsterdam: 'amsterdam',
  zurich: 'zurich',
  madrid: 'madrid',
  rome: 'rome',
  lisbon: 'lisbon',
  istanbul: 'istanbul',
  cairo: 'cairo',
  doha: 'doha',
  manila: 'manila',
  jakarta: 'jakarta',
  auckland: 'auckland',
  melbourne: 'melbourne',
  shanghai: 'shanghai',
  oslo: 'oslo',
  stockholm: 'stockholm',
  copenhagen: 'copenhagen',
  helsinki: 'helsinki',
  warsaw: 'warsaw',
  prague: 'prague',
  vienna: 'vienna',
  athens: 'athens',
  lagos: 'lagos',
  nairobi: 'nairobi',
  johannesburg: 'johannesburg',
  'cape town': 'cape-town',
  'sao paulo': 'sao-paulo',
  'mexico city': 'mexico-city',
  'buenos aires': 'buenos-aires',
  'tel aviv': 'tel-aviv',
  'kuala lumpur': 'kuala-lumpur',
  'rio': 'rio-de-janeiro',
};

const TZ_TOKEN_TO_ZONE: Record<string, { timezone: string; label: string; warning?: string }> = {
  utc: { timezone: 'UTC', label: 'UTC' },
  gmt: { timezone: 'Europe/London', label: 'GMT/London' },
  est: { timezone: 'America/New_York', label: 'US Eastern' },
  edt: { timezone: 'America/New_York', label: 'US Eastern' },
  et: { timezone: 'America/New_York', label: 'US Eastern' },
  pst: { timezone: 'America/Los_Angeles', label: 'US Pacific' },
  pdt: { timezone: 'America/Los_Angeles', label: 'US Pacific' },
  pt: { timezone: 'America/Los_Angeles', label: 'US Pacific' },
  mst: { timezone: 'America/Denver', label: 'US Mountain' },
  mdt: { timezone: 'America/Denver', label: 'US Mountain' },
  cet: { timezone: 'Europe/Berlin', label: 'CET' },
  cest: { timezone: 'Europe/Berlin', label: 'CEST' },
  jst: { timezone: 'Asia/Tokyo', label: 'JST' },
  sgt: { timezone: 'Asia/Singapore', label: 'SGT' },
  aest: { timezone: 'Australia/Sydney', label: 'AEST' },
  aedt: { timezone: 'Australia/Sydney', label: 'AEDT' },
  // Ambiguous abbreviations — return primary interpretation + honest warning.
  cst: {
    timezone: 'America/Chicago',
    label: 'US Central',
    warning: 'CST can mean US Central (UTC-6), China (UTC+8), or Cuba (UTC-5). Showing US Central.',
  },
  cdt: { timezone: 'America/Chicago', label: 'US Central' },
  ist: {
    timezone: 'Asia/Kolkata',
    label: 'India (IST)',
    warning: 'IST can mean India (UTC+5:30), Ireland (UTC+1), or Israel (UTC+2/+3). Showing India.',
  },
  bst: {
    timezone: 'Europe/London',
    label: 'UK (BST)',
    warning: 'BST can mean British Summer Time (UTC+1) or Bangladesh (UTC+6). Showing London.',
  },
  ast: {
    timezone: 'America/Halifax',
    label: 'Atlantic (AST)',
    warning: 'AST can mean Atlantic (UTC-4) or Arabia (UTC+3). Showing Atlantic.',
  },
};

function findCityByToken(raw: string): City | null {
  const token = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!token) return null;

  const upper = token.toUpperCase();
  if (IATA_TO_CITY_SLUG[upper]) {
    return cities.find((c) => c.citySlug === IATA_TO_CITY_SLUG[upper]) ?? null;
  }

  const aliasSlug = CITY_ALIASES[token];
  if (aliasSlug) {
    return cities.find((c) => c.citySlug === aliasSlug) ?? null;
  }

  return (
    cities.find((c) => c.citySlug === token.replace(/\s+/g, '-')) ??
    cities.find((c) => c.name.toLowerCase() === token) ??
    null
  );
}

function resolveZoneToken(raw: string): { timezone: string; label: string; citySlug?: string; warning?: string } | null {
  const cleaned = raw.trim().toLowerCase();
  const city = findCityByToken(cleaned);
  if (city) {
    return { timezone: city.timezone, label: city.name, citySlug: city.citySlug };
  }
  const tz = TZ_TOKEN_TO_ZONE[cleaned];
  if (tz) {
    return { timezone: tz.timezone, label: tz.label, warning: tz.warning };
  }
  return null;
}

function parseClockToken(token: string): { hour: number; minute: number } | null {
  const m = token.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2] ? Number(m[2]) : 0;
  const meridiem = m[3];
  if (minute < 0 || minute > 59) return null;
  if (meridiem) {
    if (hour < 1 || hour > 12) return null;
    if (meridiem === 'pm' && hour !== 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
  } else if (hour < 0 || hour > 23) {
    return null;
  }
  return { hour, minute };
}

function formatWallTime(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Deterministic natural-language omnibox parser (zero API calls, <5ms).
 * Supports:
 * - "3pm EST to Tokyo"
 * - "10:30 London in SF"
 * - "tomorrow 9am Berlin in NYC"
 * - "2 weeks from now in Sydney"
 * - "JFK to SIN 18h"
 * - "LHR to NRT"
 */
export function parseOmniboxQuery(rawInput: string, now: Date = new Date()): ParsedOmniboxResult | null {
  const query = rawInput.trim();
  if (query.length < 4) return null;

  // 1) Relative expression: "2 weeks from now in Sydney" / "3 days from now in Tokyo"
  const relativeMatch = query.match(/^(\d+)\s*(hour|hours|hr|hrs|day|days|week|weeks)\s+from\s+now\s+(?:in|to)\s+(.+)$/i);
  if (relativeMatch) {
    const amount = Number(relativeMatch[1]);
    const unit = relativeMatch[2].toLowerCase();
    const target = resolveZoneToken(relativeMatch[3]);
    if (target && Number.isFinite(amount) && amount >= 0 && amount <= 365) {
      const msPerUnit = unit.startsWith('hour') || unit.startsWith('hr')
        ? 3_600_000
        : unit.startsWith('day')
        ? 86_400_000
        : 604_800_000;
      const instant = new Date(now.getTime() + amount * msPerUnit);
      const offsetStr = getUTCOffsetString(getTimezoneOffset(target.timezone, instant));
      return {
        kind: 'conversion',
        headline: `${formatWallTime(instant, target.timezone)} in ${target.label}`,
        subtext: `${amount} ${unit} from now · ${offsetStr}`,
        href: target.citySlug ? `/clock/${target.citySlug}` : '/time-converter',
        warning: target.warning,
      };
    }
  }

  // 2) Flight / IATA route: "JFK to SIN 18h" or "LHR -> NRT 12.5h"
  const flightMatch = query.match(/^([A-Za-z]{3})\s*(?:to|->|→)\s*([A-Za-z]{3})(?:\s+(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours))?$/i);
  if (flightMatch) {
    const originSlug = IATA_TO_CITY_SLUG[flightMatch[1].toUpperCase()];
    const destSlug = IATA_TO_CITY_SLUG[flightMatch[2].toUpperCase()];
    const duration = flightMatch[3] ? Number(flightMatch[3]) : null;
    const origin = originSlug ? cities.find((c) => c.citySlug === originSlug) : null;
    const dest = destSlug ? cities.find((c) => c.citySlug === destSlug) : null;
    if (origin && dest && origin.citySlug !== dest.citySlug) {
      const diff = getTimezoneOffset(dest.timezone, now) - getTimezoneOffset(origin.timezone, now);
      const sign = diff > 0 ? '+' : '';
      return {
        kind: 'flight',
        headline: duration
          ? `${flightMatch[1].toUpperCase()} (${origin.name}) → ${flightMatch[2].toUpperCase()} (${dest.name}) · ${duration}h flight`
          : `${flightMatch[1].toUpperCase()} (${origin.name}) → ${flightMatch[2].toUpperCase()} (${dest.name})`,
        subtext: `Offset change: ${sign}${Number(diff.toFixed(2))}h · Open Arrival & Jet Lag planner`,
        href: duration
          ? `/arrival-time-calculator`
          : `/jet-lag-calculator`,
      };
    }
  }

  // 3) Natural time conversion: "[tomorrow] 3pm EST to Tokyo" / "10:30 London in SF"
  const convMatch = query.match(
    /^(?:(today|tomorrow)\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s+([A-Za-z\s]+?)\s+(?:to|in|->|→)\s+([A-Za-z\s]+?)(?:\s+on\s+(today|tomorrow))?$/i
  );
  if (convMatch) {
    const dayWord = (convMatch[1] || convMatch[5] || 'today').toLowerCase();
    const clock = parseClockToken(convMatch[2]);
    const source = resolveZoneToken(convMatch[3]);
    const target = resolveZoneToken(convMatch[4]);

    if (clock && source && target) {
      // Determine calendar date in source zone
      const baseDate = new Date(now.getTime() + (dayWord === 'tomorrow' ? 86_400_000 : 0));
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: source.timezone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      }).formatToParts(baseDate);
      const partNum = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((p) => p.type === type)?.value);

      const instant = zonedDateTimeToUtc(
        {
          year: partNum('year'),
          month: partNum('month'),
          day: partNum('day'),
          hour: clock.hour,
          minute: clock.minute,
        },
        source.timezone
      );

      const srcFormatted = formatWallTime(instant, source.timezone);
      const dstFormatted = formatWallTime(instant, target.timezone);
      const warning = source.warning || target.warning;
      const href =
        source.citySlug && target.citySlug && source.citySlug !== target.citySlug
          ? `/time-converter`
          : '/time-converter';

      return {
        kind: 'conversion',
        headline: `${dstFormatted} in ${target.label}`,
        subtext: `${srcFormatted} ${source.label} → ${target.label}`,
        href:
          source.citySlug && target.citySlug && source.citySlug !== target.citySlug
            ? `/tools/meeting-time-calculator?cities=${source.citySlug},${target.citySlug}`
            : href,
        warning,
      };
    }
  }

  return null;
}
