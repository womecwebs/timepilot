import type { Metadata } from 'next';
import Link from 'next/link';
import { PairDirectory } from '@/components/pair-directory';

export const metadata: Metadata = {
  title: 'Time Difference City Pair Directory',
  description: 'Browse date-aware time differences for 91 high-demand global city pairs.',
  alternates: { canonical: '/time-difference/city-pairs' },
};

export default function Page() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold">Time Difference City Pairs</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Explore 91 curated, direction-aware comparisons with live UTC offsets, working-hour overlap, date selection, and DST alerts. Need another city combination? Use the{' '}
        <Link href="/time-difference" className="text-primary hover:underline">
          interactive time difference calculator
        </Link>
        .
      </p>
      <PairDirectory base="time-difference" />
    </main>
  );
}
