import Link from 'next/link';
import { cities, getCityBySlug } from '@/lib/timezone-data';
import { calculateWorkingHoursOverlap, getTimeDifference } from '@/lib/timezone-utils';
import { isTier1TimeDiffPair } from '@/lib/indexing-config';
export const metadata = { robots: { index: false, follow: true } };
export default function Widget({ searchParams }: { searchParams: { from?: string; to?: string } }) {
  const from = getCityBySlug(searchParams.from || '') || cities[0];
  const to = getCityBySlug(searchParams.to || '') || cities[1];
  const diff = getTimeDifference(from, to);
  const overlap = calculateWorkingHoursOverlap(from, to);
  const timeDiffHref = isTier1TimeDiffPair(from.citySlug, to.citySlug)
    ? `/time-difference/${from.citySlug}/${to.citySlug}`
    : '/time-difference';
  return (
    <main className="p-5 min-h-screen bg-background text-foreground">
      <h1 className="text-xl font-bold">{from.name} ↔ {to.name}</h1>
      <p className="text-3xl font-bold text-primary mt-5">{Math.abs(diff)} hours</p>
      <p className="text-sm text-muted-foreground">{to.name} is {diff >= 0 ? 'ahead of' : 'behind'} {from.name}</p>
      <div className="rounded-lg bg-muted p-4 mt-5">
        <div className="font-semibold">Business-hours overlap</div>
        <div className="text-sm mt-1">
          {overlap.length ? `${overlap[0].start}–${overlap[0].end} (${from.name}), ${overlap[0].hours} hours` : 'No standard-hours overlap'}
        </div>
      </div>
      <Link href={timeDiffHref} target="_blank" className="text-xs text-primary mt-5 inline-block">
        Plan with TimePilot →
      </Link>
    </main>
  );
}
