import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildApiHeaders, checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { findZoneTransitionsForYear } from '@/lib/dst-radar';
import { getTimezoneOffset, getTimezoneOffsetString, observesDST } from '@/lib/timezone-utils';

const querySchema = z.object({
  tz: z.string().min(1).max(80).default('Europe/London'),
  year: z.coerce.number().int().min(2020).max(2100).optional(),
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
  const headers = buildApiHeaders(rate, 'public, s-maxage=86400, stale-while-revalidate=604800');

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again shortly.' },
      { status: 429, headers: { ...headers, 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const parsed = querySchema.safeParse({
    tz: request.nextUrl.searchParams.get('tz') ?? 'Europe/London',
    year: request.nextUrl.searchParams.get('year') ?? undefined,
  });

  if (!parsed.success || !isValidTimeZone(parsed.data.tz)) {
    return NextResponse.json(
      { error: 'Provide a valid IANA timezone `tz` and optional `year` (2020-2100).' },
      { status: 400, headers }
    );
  }

  const tz = parsed.data.tz;
  const year = parsed.data.year ?? new Date().getUTCFullYear();
  const transitions = findZoneTransitionsForYear(tz, year);
  const now = new Date();
  const currentOffsetHours = getTimezoneOffset(tz, now);

  return NextResponse.json(
    {
      timezone: tz,
      year,
      observesDst: observesDST(tz, year),
      currentOffsetHours,
      currentUtcOffset: getTimezoneOffsetString(tz, now),
      transitionCount: transitions.length,
      transitions,
    },
    { status: 200, headers }
  );
}
