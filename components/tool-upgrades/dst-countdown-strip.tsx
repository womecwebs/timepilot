'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { findZoneTransitionsForYear } from '@/lib/dst-radar';
import { cities } from '@/lib/timezone-data';
import { observesDST } from '@/lib/timezone-utils';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
  COCKPIT_CHIP_CLS,
  COCKPIT_CHIP_ACTIVE_CLS,
  COCKPIT_BTN_PRIMARY,
} from '@/components/tool-cockpit';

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
  const [activeTab, setActiveTab] = useState<'countdown' | 'countries'>('countdown');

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
    <CockpitFrame>
      <CockpitHeader
        title="DST Transition Console"
        meta="Live countdowns computed directly from IANA rules."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
              {[2026, 2027, 2028].map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  className={`px-2 py-1 font-mono tabular-nums transition-colors ${
                    year === y
                      ? 'bg-white text-neutral-950 font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
            <Link href="/tools/dst-mismatch-radar" className={COCKPIT_BTN_PRIMARY}>
              Open Radar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      <CockpitSubBar>
        <CockpitTabs
          ariaLabel="DST views"
          active={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'countdown', label: 'Next 4 Changes', count: nextFour.length },
            { id: 'countries', label: 'Countries Index', count: filteredCountries.length },
          ]}
        />
        {activeTab === 'countries' && (
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'dst', label: 'Observes DST' },
              { id: 'no-dst', label: 'No DST' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setDstFilter(chip.id as 'all' | 'dst' | 'no-dst')}
                className={dstFilter === chip.id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </CockpitSubBar>

      {activeTab === 'countdown' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10">
          {nextFour.length === 0 ? (
            <div className="col-span-full bg-neutral-950 px-4 py-8 text-center text-xs text-neutral-400">
              No remaining transitions in {year}. Select {year + 1} above.
            </div>
          ) : (
            nextFour.map((item) => (
              <div key={`${item.label}-${item.dateIso}`} className="bg-neutral-950 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-white">{item.label}</span>
                  <span className="shrink-0 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-neutral-950 tabular-nums">
                    {item.daysUntil === 0 ? 'Today' : `${item.daysUntil}d`}
                  </span>
                </div>
                <p className="font-mono text-base font-bold text-white tabular-nums">{item.dateIso}</p>
                <p className="font-mono text-[11px] text-neutral-400">
                  {item.direction} · {item.fromOffsetStr} → {item.toOffsetStr}
                </p>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="p-4 flex flex-wrap gap-1.5 bg-neutral-950">
          {filteredCountries.map((item) => (
            <Link
              key={item.country}
              href={`/clock/${item.slug}`}
              className={`border px-2.5 py-1 text-[11px] transition-colors hover:border-white/50 hover:text-white ${
                item.usesDst
                  ? 'border-white/20 bg-neutral-900 text-neutral-200'
                  : 'border-white/10 bg-transparent text-neutral-500'
              }`}
            >
              {item.country}
            </Link>
          ))}
        </div>
      )}
    </CockpitFrame>
  );
}
