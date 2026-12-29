'use client';

import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchCachedHolidays, type CachedHolidayItem } from '@/lib/holiday-cache';

export function PublicHolidays({
  country,
  countryCode,
  variant = 'default',
}: {
  country: string;
  countryCode: string;
  variant?: 'default' | 'cockpit';
}) {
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

  if (variant === 'cockpit') {
    return (
      <div className="border border-white/10 bg-neutral-900/40 p-4 space-y-2.5 text-white">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
          <CalendarDays className="h-3.5 w-3.5 text-neutral-400" />
          Upcoming holidays · {country}
        </div>
        {!countryCode || error ? (
          <p className="text-xs text-neutral-400">
            Holiday coverage is unavailable for {country || 'this country'}. Confirm regional observances.
          </p>
        ) : items.length ? (
          <ul className="divide-y divide-white/5">
            {items.map((item) => (
              <li
                key={`${item.date}-${item.name}`}
                className="flex items-center justify-between gap-4 py-1.5 text-xs"
              >
                <span className="truncate text-neutral-200">{item.name}</span>
                <time
                  dateTime={item.date}
                  className="font-mono text-[11px] text-neutral-400 tabular-nums whitespace-nowrap"
                >
                  {new Date(`${item.date}T12:00:00`).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-neutral-400">
            No remaining nationwide holidays returned for this year.
          </p>
        )}
        <p className="text-[10px] text-neutral-500">Cached 7 days · Nager.Date</p>
      </div>
    );
  }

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
