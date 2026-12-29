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
    <section className="mb-8 rounded-xl border border-border bg-card p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Major Financial Markets (Live)</h2>
        <span className="text-[11px] font-mono text-muted-foreground">Regular session hours</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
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
                  : 'After hours';
          }
          return (
            <div key={m.code} className="border border-border bg-muted/30 p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-xs font-bold text-foreground">{m.code}</span>
                <span className={`h-2 w-2 rounded-full ${isOpen ? 'bg-emerald-500' : 'bg-neutral-500'}`} />
              </div>
              <p className="text-[11px] text-muted-foreground">{m.city}</p>
              <p className="font-mono text-[10px] text-foreground">{label}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
