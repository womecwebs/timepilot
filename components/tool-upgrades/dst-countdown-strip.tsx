'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { findZoneTransitionsForYear } from '@/lib/dst-radar';
import { cities } from '@/lib/timezone-data';
import { observesDST } from '@/lib/timezone-utils';

const TRACKED = [
  { label: 'New York (US)', tz: 'America/New_York' },
  { label: 'London (UK)', tz: 'Europe/London' },
  { label: 'Berlin (EU)', tz: 'Europe/Berlin' },
  { label: 'Sydney (AU)', tz: 'Australia/Sydney' },
  { label: 'Cairo (EG)', tz: 'Africa/Cairo' },
];

export function DstCountdownStrip() {
  const [year, setYear] = useState(2026);
  const [todayIso, setTodayIso] = useState('2026-01-01');
  const [dstFilter, setDstFilter] = useState<'all' | 'dst' | 'no-dst'>('all');

  useEffect(() => {
    const now = new Date();
    setYear(now.getUTCFullYear());
    setTodayIso(now.toISOString().slice(0, 10));
  }, []);

  const nextFour = useMemo(() => {
    const todayTs = Date.parse(`${todayIso}T00:00:00Z`);
    const all = TRACKED.flatMap((item) =>
      findZoneTransitionsForYear(item.tz, year).map((t) => ({
        ...t,
        label: item.label,
        daysUntil: Math.ceil((Date.parse(`${t.dateIso}T00:00:00Z`) - todayTs) / 86_400_000),
      }))
    );
    return all
      .filter((t) => t.daysUntil >= 0)
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
      .slice(0, 4);
  }, [year, todayIso]);

  const filteredCountries = useMemo(() => {
    const map = new Map<string, { country: string; slug: string; usesDst: boolean }>();
    cities.forEach((c) => {
      if (!map.has(c.country)) {
        map.set(c.country, { country: c.country, slug: c.citySlug, usesDst: observesDST(c.timezone) });
      }
    });
    const list = Array.from(map.values()).sort((a, b) => a.country.localeCompare(b.country));
    if (dstFilter === 'dst') return list.filter((item) => item.usesDst);
    if (dstFilter === 'no-dst') return list.filter((item) => !item.usesDst);
    return list;
  }, [dstFilter]);

  return (
    <section className="mb-8 rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Next 4 Global Clock Changes</h2>
          <p className="text-xs text-muted-foreground">Live countdown computed directly from IANA rules.</p>
        </div>
        <div className="flex gap-1.5">
          {[2026, 2027, 2028].map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              className={`border px-2.5 py-1 font-mono text-xs ${
                year === y ? 'border-foreground bg-foreground text-background font-semibold' : 'border-border text-muted-foreground'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {nextFour.length === 0 ? (
          <p className="text-xs text-muted-foreground col-span-full">No remaining transitions in {year}. Select {year + 1} above.</p>
        ) : (
          nextFour.map((item) => (
            <div key={`${item.label}-${item.dateIso}`} className="border border-border bg-muted/30 p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-foreground truncate">{item.label}</span>
                <span className="font-mono text-[11px] bg-foreground text-background px-1.5 py-0.5 font-bold shrink-0">
                  {item.daysUntil === 0 ? 'Today' : `${item.daysUntil}d`}
                </span>
              </div>
              <p className="font-mono text-sm font-bold text-foreground">{item.dateIso}</p>
              <p className="text-[11px] text-muted-foreground">
                {item.direction} · {item.fromOffsetStr} → {item.toOffsetStr}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Country DST Filter */}
      <div className="border-t border-border pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">Browse countries by DST rule</span>
          <div className="flex gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'dst', label: 'Observes DST' },
              { id: 'no-dst', label: 'Never Changes' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setDstFilter(chip.id as 'all' | 'dst' | 'no-dst')}
                className={`border px-2.5 py-0.5 text-[11px] font-medium ${
                  dstFilter === chip.id
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filteredCountries.map((item) => (
            <Link
              key={item.country}
              href={`/clock/${item.slug}`}
              className={`border px-2 py-0.5 text-[11px] transition-colors hover:border-foreground ${
                item.usesDst
                  ? 'border-border bg-muted/40 text-foreground'
                  : 'border-border/70 bg-transparent text-muted-foreground'
              }`}
            >
              {item.country}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
