'use client';

import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { getRecentPairs, type RecentPair } from '@/lib/user-pins';

const FALLBACK_PAIRS: Array<{ fromSlug: string; toSlug: string }> = [
  { fromSlug: 'london', toSlug: 'new-york' },
  { fromSlug: 'dubai', toSlug: 'singapore' },
  { fromSlug: 'tokyo', toSlug: 'los-angeles' },
];

export function RecentPairsStrip({
  onSelect,
  className = '',
}: {
  onSelect: (fromSlug: string, toSlug: string) => void;
  className?: string;
}) {
  const [pairs, setPairs] = useState<Array<{ fromSlug: string; toSlug: string }>>(FALLBACK_PAIRS);

  useEffect(() => {
    const stored: RecentPair[] = getRecentPairs(4);
    if (stored.length > 0) {
      setPairs(stored.map((p) => ({ fromSlug: p.fromSlug, toSlug: p.toSlug })));
    }
  }, []);

  const nameFor = (slug: string) => cities.find((c) => c.citySlug === slug)?.name || slug;

  return (
    <div
      className={`flex flex-wrap items-center gap-2 text-xs text-muted-foreground ${className}`}
      aria-label="Recent city pairs"
    >
      <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-neutral-400">
        <History className="h-3 w-3" />
        <span>Quick pairs</span>
      </span>
      {pairs.map((pair, idx) => (
        <span key={`${pair.fromSlug}-${pair.toSlug}`} className="inline-flex items-center gap-2">
          {idx > 0 && <span className="text-neutral-600" aria-hidden="true">·</span>}
          <button
            type="button"
            onClick={() => onSelect(pair.fromSlug, pair.toSlug)}
            className="text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {nameFor(pair.fromSlug)} ↔ {nameFor(pair.toSlug)}
          </button>
        </span>
      ))}
    </div>
  );
}
