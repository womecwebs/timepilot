'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { City } from '@/lib/timezone-data';
import { getTimezoneOffset, getUTCOffsetString } from '@/lib/timezone-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function CityTimeInsights({ city }: { city: City }) {
  const [visitorZone, setVisitorZone] = useState<string | null>(null);
  useEffect(() => setVisitorZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  if (!visitorZone) return null;
  const now = new Date();
  const difference = getTimezoneOffset(city.timezone, now) - getTimezoneOffset(visitorZone, now);
  return <Card><CardHeader><CardTitle>Your local comparison</CardTitle></CardHeader><CardContent><p className="text-sm">{city.name} is currently <strong>{Math.abs(difference)} hours {difference >= 0 ? 'ahead of' : 'behind'}</strong> your detected timezone ({visitorZone}, {getUTCOffsetString(getTimezoneOffset(visitorZone, now))}).</p><Link href={`/time-converter?to=${city.citySlug}`} className="text-sm text-primary hover:underline mt-3 inline-block">Convert a specific date and time</Link></CardContent></Card>;
}
