import type { Metadata } from 'next';
import Link from 'next/link';
import { PollViewClient } from '@/components/poll-view-client';

export const metadata: Metadata = {
  title: 'Vote in Meeting Poll',
  description: 'Vote Yes, Maybe, or No in your local timezone with zero signup.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PollDetailPage({ params }: { params: { slug: string } }) {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-12 space-y-6">
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/poll" className="hover:text-foreground transition-colors">
          Polls
        </Link>
        <span>/</span>
        <span className="font-mono text-foreground">{params.slug}</span>
      </nav>
      <PollViewClient slug={params.slug} />
    </main>
  );
}
