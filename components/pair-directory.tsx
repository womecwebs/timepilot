import Link from 'next/link';
import { getCityBySlug } from '@/lib/timezone-data';
import {
  getTier1TimeDiffPairs,
  getTier1JetLagPairs,
  getTier1MeetingPairs,
} from '@/lib/indexing-config';

export function PairDirectory({
  base,
  limit,
}: {
  base: 'time-difference' | 'jet-lag' | 'meeting-planner';
  limit?: number;
}) {
  const rawPairs =
    base === 'time-difference'
      ? getTier1TimeDiffPairs()
      : base === 'jet-lag'
      ? getTier1JetLagPairs()
      : getTier1MeetingPairs();

  const pairs = typeof limit === 'number' ? rawPairs.slice(0, limit) : rawPairs;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8">
      {pairs.map(({ city1, city2 }) => {
        const from = getCityBySlug(city1);
        const to = getCityBySlug(city2);
        if (!from || !to) return null;
        return (
          <Link
            key={`${city1}-${city2}`}
            href={`/${base}/${city1}/${city2}`}
            className="rounded-lg border p-3 text-sm hover:border-primary transition-colors"
          >
            <strong>{from.name}</strong> to <strong>{to.name}</strong>
          </Link>
        );
      })}
    </div>
  );
}
