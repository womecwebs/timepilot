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
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-400 ${className}`}
      aria-label="Recent city pairs"
    >
      <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-neutral-500">
        <History className="h-3 w-3" />
        <span>Recent</span>
      </span>
      {pairs.map((pair, idx) => (
        <span key={`${pair.fromSlug}-${pair.toSlug}`} className="inline-flex items-center gap-2.5">
          {idx > 0 && <span className="text-neutral-700" aria-hidden="true">·</span>}
          <button
            type="button"
            onClick={() => onSelect(pair.fromSlug, pair.toSlug)}
            className="text-neutral-300 transition-colors hover:text-white hover:underline underline-offset-4 whitespace-nowrap"
          >
            {nameFor(pair.fromSlug)} ↔ {nameFor(pair.toSlug)}
          </button>
        </span>
      ))}
    </div>
  );
}
