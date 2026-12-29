'use client';

import { useEffect, useState } from 'react';

const MARKETS = [
  { code: 'NYSE', city: 'New York', tz: 'America/New_York', openMin: 570, closeMin: 960, wknd: [0, 6] },
  { code: 'LSE', city: 'London', tz: 'Europe/London', openMin: 480, closeMin: 990, wknd: [0, 6] },
  { code: 'EURONEXT', city: 'Paris', tz: 'Europe/Paris', openMin: 540, closeMin: 1050, wknd: [0, 6] },
  { code: 'TSE', city: 'Tokyo', tz: 'Asia/Tokyo', openMin: 540, closeMin: 900, wknd: [0, 6] },
  { code: 'ASX', city: 'Sydney', tz: 'Australia/Sydney', openMin: 600, closeMin: 960, wknd: [0, 6] },
  { code: 'DFM', city: 'Dubai', tz: 'Asia/Dubai', openMin: 600, closeMin: 900, wknd: [0, 6] },
];

export function MarketsTicker() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border-b border-white/10">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-white/10">
        {MARKETS.map((m) => {
          let isOpen = false;
          let label = '--';
          if (now) {
            const parts = new Intl.DateTimeFormat('en-GB', {
              timeZone: m.tz,
              weekday: 'short',
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: 'h23',
            }).formatToParts(now);
            const h = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10) % 24;
            const min = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
            const wdStr = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
            const wdMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            const dow = wdMap[wdStr] ?? 1;
            const curMin = h * 60 + min;
            const isWknd = m.wknd.includes(dow);
            isOpen = !isWknd && curMin >= m.openMin && curMin < m.closeMin;
            label = isOpen
              ? `Closes ${Math.floor((m.closeMin - curMin) / 60)}h ${(m.closeMin - curMin) % 60}m`
              : isWknd
                ? 'Weekend'
                : curMin < m.openMin
                  ? `Opens ${Math.floor((m.openMin - curMin) / 60)}h ${(m.openMin - curMin) % 60}m`
                  : 'After hrs';
          }
          return (
            <div key={m.code} className="bg-neutral-950 px-3 py-2.5 space-y-0.5">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-bold text-white">{m.code}</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isOpen ? 'bg-emerald-400' : 'bg-neutral-600'}`}
                />
              </div>
              <p className="text-[10px] text-neutral-500">{m.city}</p>
              <p className="font-mono text-[10px] tabular-nums text-neutral-300">{label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
