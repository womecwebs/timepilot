import type { Metadata } from 'next';
import Link from 'next/link';
import { PairDirectory } from '@/components/pair-directory';

export const metadata: Metadata = {
  title: 'Meeting Planner City Pair Directory',
  description: 'Browse working-hour overlap planners for 30 major business city pairs.',
  alternates: { canonical: '/meeting-planner/city-pairs' },
};

export default function Page() {
  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold">Meeting Planner City Pairs</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl">
        Find direction-aware working-hour overlap across 30 major global business corridors. Planning with more than two cities? Open the{' '}
        <Link href="/meeting-planner" className="text-primary hover:underline">
          interactive meeting planner
        </Link>
        .
      </p>
      <PairDirectory base="meeting-planner" />
    </main>
  );
}
