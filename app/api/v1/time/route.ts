import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildApiHeaders, checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { getTimezoneOffset, getTimezoneOffsetString, observesDST } from '@/lib/timezone-utils';

const querySchema = z.object({
  tz: z.string().min(1).max(80).default('UTC'),
});

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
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
  const headers = buildApiHeaders(rate, 'public, s-maxage=30, stale-while-revalidate=60');

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again shortly.' },
      { status: 429, headers: { ...headers, 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const parsed = querySchema.safeParse({
    tz: request.nextUrl.searchParams.get('tz') ?? 'UTC',
  });
  if (!parsed.success || !isValidTimeZone(parsed.data.tz)) {
    return NextResponse.json(
      { error: 'Invalid IANA timezone parameter `tz`. Example: ?tz=Asia/Tokyo' },
      { status: 400, headers }
    );
  }

  const tz = parsed.data.tz;
  const now = new Date();
  const offsetHours = getTimezoneOffset(tz, now);
  const localFormatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(now);

  const abbrRaw =
    new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
      .formatToParts(now)
      .find((p) => p.type === 'timeZoneName')?.value ?? tz;
  const abbreviation = abbrRaw.replace(/^(GMT|UTC)[+-]0$/, '$1');

  return NextResponse.json(
    {
      timezone: tz,
      utcIso: now.toISOString(),
      unixSeconds: Math.floor(now.getTime() / 1000),
      localTime: localFormatted,
      offsetHours,
      utcOffset: getTimezoneOffsetString(tz, now),
      abbreviation,
      observesDst: observesDST(tz, now.getUTCFullYear()),
    },
    { status: 200, headers }
  );
}
