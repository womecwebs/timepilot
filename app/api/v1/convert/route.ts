import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildApiHeaders, checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { getTimezoneOffset, getTimezoneOffsetString } from '@/lib/timezone-utils';

const querySchema = z.object({
  from: z.string().min(1).max(80),
  to: z.string().min(1).max(80),
  at: z.string().min(1).max(64).optional(),
});

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function parseInstant(raw?: string): Date | null {
  if (!raw) return new Date();
  if (/^\d{10,13}$/.test(raw)) {
    const num = Number(raw);
    const ms = raw.length <= 10 ? num * 1000 : num;
    const dt = new Date(ms);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(raw);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function formatInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function GET(request: NextRequest) {
  const rate = checkRateLimit(getRequestIp(request.headers));
  const headers = buildApiHeaders(rate, 'public, s-maxage=3600, stale-while-revalidate=86400');

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again shortly.' },
      { status: 429, headers: { ...headers, 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const parsed = querySchema.safeParse({
    from: request.nextUrl.searchParams.get('from') ?? '',
    to: request.nextUrl.searchParams.get('to') ?? '',
    at: request.nextUrl.searchParams.get('at') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Required parameters: `from` and `to` IANA timezones. Optional: `at` (ISO or Unix).' },
      { status: 400, headers }
    );
  }

  const { from, to, at } = parsed.data;
  if (!isValidTimeZone(from) || !isValidTimeZone(to)) {
    return NextResponse.json(
      { error: 'Both `from` and `to` must be valid IANA timezone names.' },
      { status: 400, headers }
    );
  }

  const instant = parseInstant(at);
  if (!instant) {
    return NextResponse.json(
      { error: 'Invalid `at` parameter. Use ISO-8601 (e.g. 2026-06-15T14:00:00Z) or Unix seconds.' },
      { status: 400, headers }
    );
  }

  const fromOffset = getTimezoneOffset(from, instant);
  const toOffset = getTimezoneOffset(to, instant);
  const differenceHours = Number((toOffset - fromOffset).toFixed(2));

  return NextResponse.json(
    {
      instantUtc: instant.toISOString(),
      unixSeconds: Math.floor(instant.getTime() / 1000),
      differenceHours,
      from: {
        timezone: from,
        utcOffset: getTimezoneOffsetString(from, instant),
        localTime: formatInZone(instant, from),
      },
      to: {
        timezone: to,
        utcOffset: getTimezoneOffsetString(to, instant),
        localTime: formatInZone(instant, to),
      },
    },
    { status: 200, headers }
  );
}
