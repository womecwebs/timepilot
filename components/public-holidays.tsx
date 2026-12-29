'use client';

import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchCachedHolidays, type CachedHolidayItem } from '@/lib/holiday-cache';

export function PublicHolidays({ country, countryCode }: { country: string; countryCode: string }) {
  const [items, setItems] = useState<CachedHolidayItem[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!countryCode) return;
    let active = true;
    const year = new Date().getFullYear();
    fetchCachedHolidays(countryCode, year)
      .then((data) => {
        if (!active) return;
        const today = new Date().toISOString().slice(0, 10);
        setItems(data.filter((item) => item.date >= today).slice(0, 4));
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [countryCode]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5" />
          Upcoming public holidays
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!countryCode || error ? (
          <p className="text-sm text-muted-foreground">
            Holiday coverage is unavailable for {country || 'this country'}. Confirm regional and local observances.
          </p>
        ) : items.length ? (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={`${item.date}-${item.name}`} className="flex justify-between gap-4 text-sm">
                <span>{item.name}</span>
                <time dateTime={item.date} className="font-mono font-medium tabular-nums whitespace-nowrap">
                  {new Date(`${item.date}T12:00:00`).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No remaining nationwide holidays were returned for this year. Regional holidays may still apply.
          </p>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Cached locally for 7 days · Country-level data by Nager.Date.
        </p>
      </CardContent>
    </Card>
  );
}
