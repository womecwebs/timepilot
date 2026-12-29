import type { Metadata } from 'next';
import Link from 'next/link';
import { PollBuilderClient } from '@/components/poll-builder-client';

export const metadata: Metadata = {
  title: 'Async Meeting Poll Builder',
  description:
    'Create private, no-login timezone meeting polls where every guest votes in their own local time.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PollPage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12 space-y-6">
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/team-timezone-planner" className="hover:text-foreground transition-colors">
          Team Planner
        </Link>
        <span>/</span>
        <span className="text-foreground">Meeting Poll</span>
      </nav>
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Async Meeting Polls</h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">
          Private links are excluded from search engines (`noindex, nofollow`). Everyone votes in
          their own detected timezone with zero signup.
        </p>
      </div>
      <PollBuilderClient />
    </main>
  );
}
