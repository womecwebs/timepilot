import { NextRequest, NextResponse } from 'next/server';

export const revalidate = 86400;

interface NagerHoliday {
  date: string;
  name: string;
  localName: string;
  global: boolean;
}

export async function GET(request: NextRequest) {
  const code = (request.nextUrl.searchParams.get('country') || '').toUpperCase();
  const year = Number(request.nextUrl.searchParams.get('year') || new Date().getUTCFullYear());

  if (!/^[A-Z]{2}$/.test(code) || Number.isNaN(year) || year < 2020 || year > 2100) {
    return NextResponse.json({ error: 'Invalid country or year' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://date.nager.at/api/v3/publicholidays/${year}/${code}`, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) {
      throw new Error(`Upstream holiday API returned ${response.status}`);
    }
    const holidays = (await response.json()) as NagerHoliday[];
    return NextResponse.json(
      holidays.map((item) => ({
        date: item.date,
        name: item.name,
        localName: item.localName,
        global: item.global,
      })),
      {
        headers: {
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Holiday data temporarily unavailable' }, { status: 503 });
  }
}
