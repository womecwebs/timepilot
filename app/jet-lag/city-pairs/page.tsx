import type { Metadata } from 'next';
import Link from 'next/link';
import { PairDirectory } from '@/components/pair-directory';

export const metadata: Metadata = {
  title: 'Jet Lag City Pair Directory',
  description: 'Browse direction-aware jet-lag planning guides for 40 popular long-haul flight routes.',
  alternates: { canonical: '/jet-lag/city-pairs' },
};

export default function Page() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold">Jet Lag City Pairs</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Browse 40 major eastbound and westbound long-haul routes with estimated flight durations and day-by-day circadian recovery plans. General planning estimates only; not medical advice. For any other route, use the{' '}
        <Link href="/jet-lag-calculator" className="text-primary hover:underline">
          jet lag calculator
        </Link>
        .
      </p>
      <PairDirectory base="jet-lag" />
    </main>
  );
}
