import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildApiHeaders, checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { cities } from '@/lib/timezone-data';
import { getTimezoneOffset, parseTimeToHours } from '@/lib/timezone-utils';

const querySchema = z.object({
  cities: z.string().min(1).max(300),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  duration: z.coerce.number().min(15).max(240).default(60),
});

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
    cities: request.nextUrl.searchParams.get('cities') ?? '',
    date: request.nextUrl.searchParams.get('date') ?? undefined,
    duration: request.nextUrl.searchParams.get('duration') ?? 60,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Provide `cities=london,new-york,mumbai` (2-8 slugs), optional `date=YYYY-MM-DD`, `duration=60`.' },
      { status: 400, headers }
    );
  }

  const slugs = Array.from(
    new Set(
      parsed.data.cities
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    )
  ).slice(0, 8);

  const resolved = slugs
    .map((slug) => cities.find((c) => c.citySlug === slug || c.id === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  if (resolved.length < 2) {
    return NextResponse.json(
      { error: 'At least 2 recognized city slugs are required. Example: ?cities=london,new-york,tokyo' },
      { status: 400, headers }
    );
  }

  const dateIso = parsed.data.date || new Date().toISOString().slice(0, 10);
  const durationHours = parsed.data.duration / 60;
  const noonUtc = new Date(`${dateIso}T12:00:00Z`);

  const slots: Array<{
    utcStart: string;
    utcEnd: string;
    allBusinessHours: boolean;
    score: number;
    attendees: Array<{ city: string; slug: string; localStart: string; status: 'core' | 'stretch' | 'off_hours' }>;
  }> = [];

  for (let hour = 0; hour < 24; hour++) {
    let score = 0;
    let allCore = true;

    const attendees = resolved.map((city) => {
      const offset = getTimezoneOffset(city.timezone, noonUtc);
      const localHour = ((hour + offset) % 24 + 24) % 24;
      const start = parseTimeToHours(city.businessHoursStart);
      const end = parseTimeToHours(city.businessHoursEnd);

      let status: 'core' | 'stretch' | 'off_hours' = 'off_hours';
      if (localHour >= start && localHour + durationHours <= end) {
        status = 'core';
        score += 2;
      } else if (localHour >= start - 2 && localHour + durationHours <= end + 2) {
        status = 'stretch';
        score += 1;
        allCore = false;
      } else {
        allCore = false;
      }

      const hInt = Math.floor(localHour);
      const mInt = Math.round((localHour - hInt) * 60);
      return {
        city: city.name,
        slug: city.citySlug,
        localStart: `${String(hInt).padStart(2, '0')}:${String(mInt).padStart(2, '0')}`,
        status,
      };
    });

    const endHour = (hour + Math.ceil(durationHours)) % 24;
    slots.push({
      utcStart: `${String(hour).padStart(2, '0')}:00`,
      utcEnd: `${String(endHour).padStart(2, '0')}:00`,
      allBusinessHours: allCore,
      score,
      attendees,
    });
  }

  const bestWindows = [...slots]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return NextResponse.json(
    {
      date: dateIso,
      durationMinutes: parsed.data.duration,
      cities: resolved.map((c) => ({ name: c.name, slug: c.citySlug, timezone: c.timezone })),
      bestWindows,
      overlapCount: slots.filter((s) => s.allBusinessHours).length,
    },
    { status: 200, headers }
  );
}
