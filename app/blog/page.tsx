import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { blogPosts, blogCategories } from '@/lib/blog-content';
import { BlogListClient } from '@/components/blog-list-client';
import { SITE_URL } from '@/lib/seo-config';

export const metadata: Metadata = {
  title: 'Blog — Travel, Jet Lag & Global Scheduling Guides',
  description:
    'Long-form editorial guides on beating jet lag, coordinating distributed teams, daylight saving time rules, and mastering world time zones.',
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: 'TimePilot Blog — Travel, Jet Lag & Global Scheduling',
    description:
      'Long-form guides on beating jet lag, managing distributed teams, daylight saving time, and global time zones.',
    type: 'website',
    url: `${SITE_URL}/blog`,
    images: [{ url: `${SITE_URL}/images/editorial/jet-lag-cabin.jpg`, width: 1200, height: 675 }],
  },
};

export default function BlogPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <header className="mb-10 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          TimePilot Journal
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight [text-wrap:balance]">
          Insights for global travelers &amp; remote teams
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          In-depth articles covering circadian jet lag recovery, date-aware meeting planning, daylight saving time shifts, and time-zone fundamentals.
        </p>
      </header>

      <BlogListClient posts={blogPosts} categories={blogCategories} />

      <section className="mt-20 rounded-xl border border-border bg-muted/30 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight">Looking for quick reference guides?</h2>
          <p className="mt-2 text-muted-foreground">
            Explore the TimePilot Guides library for concise answers on UTC vs GMT, half-hour offsets, the International Date Line, and remote workbooks.
          </p>
        </div>
        <Link
          href="/guides"
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Explore Guides
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
