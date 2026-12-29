import type { Metadata } from 'next';
import Link from 'next/link';
import { DstRadarClient } from '@/components/dst-radar-client';
import {
  AdBanner320x100,
  AdLeaderboard728x90,
  AdRectangle300x250,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';

const PAGE_URL = `${SITE_URL}/tools/dst-mismatch-radar`;

const faqs = [
  {
    question: 'Why does the time difference between New York and London change twice a year?',
    answer:
      'The United States springs forward on the second Sunday of March and falls back on the first Sunday of November, whereas the UK and EU transition on the last Sundays of March and October. During those mismatch weeks, the gap shifts temporarily from 5 hours to 4 hours.',
  },
  {
    question: 'Does the DST Mismatch Radar cover Southern Hemisphere and Egypt transitions?',
    answer:
      'Yes. Every transition is computed directly from the runtime IANA timezone database, covering US, UK, EU, Sydney/Melbourne (Southern Hemisphere), and Cairo (Egypt).',
  },
  {
    question: 'How do the .ics reminders work?',
    answer:
      'Clicking any Remind (.ics) button downloads a standard calendar event placed two days before the mismatch window begins, so you can review recurring invites before anyone joins an hour early or late.',
  },
];

export const metadata: Metadata = {
  title: 'DST Mismatch Radar — Track Clock-Change Weeks & Recurring Call Shifts',
  description:
    'Spot exact Daylight Saving Time mismatch weeks between the US, UK, EU, Sydney, and Cairo. Simulate recurring meeting shifts and download .ics calendar reminders.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'DST Mismatch Radar — Never Miss a Clock Change Week',
    description:
      'Visual 12-month DST divergence timeline, transition countdowns, recurring meeting drift simulator, and .ics reminders.',
    type: 'website',
    url: PAGE_URL,
    images: [{ url: `${SITE_URL}/images/features/dst-radar.jpg`, width: 1200, height: 675 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DST Mismatch Radar',
    description: 'Exact US/EU/UK/Australia/Egypt DST mismatch windows and .ics reminders.',
    images: [`${SITE_URL}/images/features/dst-radar.jpg`],
  },
};

export default function DstMismatchRadarPage() {
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Tools', url: `${SITE_URL}/tools` },
      { name: 'DST Mismatch Radar', url: PAGE_URL },
    ]),
    generateFAQSchema(faqs),
  ];

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {/* Dark-First Hero */}
      <header className="relative w-full min-h-[300px] sm:min-h-[340px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src="/images/features/dst-radar.jpg"
          alt="Minimal dark radar graphic tracking global Daylight Saving Time transition arcs"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-20 pb-10 text-white">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-300"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/tools" className="hover:text-white transition-colors">
              Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">DST Mismatch Radar</span>
          </nav>
          <h1 className="max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
            DST Mismatch Radar
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-neutral-200 leading-relaxed">
            Stop getting caught by the two-to-three-week spring and autumn gap when North America,
            Europe, Australia, and Egypt switch clocks on different dates.
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <AdLeaderboard728x90 startIndex={2} className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
          <div className="min-w-0 space-y-12">
            <DstRadarClient />

            <AdBanner320x100 startIndex={3} />

            {/* FAQs */}
            <section className="space-y-4 border-t border-border pt-8">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Frequently asked questions
              </h2>
              <div className="space-y-3">
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="rounded-lg border border-border bg-card p-5"
                  >
                    <summary className="cursor-pointer text-sm sm:text-base font-semibold text-foreground">
                      {faq.question}
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside
            aria-label="Related scheduling tools and partner offers"
            className="lg:sticky lg:top-24 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-6"
          >
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">Related tools</h2>
              <nav className="space-y-1.5 text-sm">
                <Link
                  href="/daylight-saving-time"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  DST Country Overview
                </Link>
                <Link
                  href="/tools/meeting-time-calculator"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  24h Meeting Scrubber
                </Link>
                <Link
                  href="/tools/business-days-calculator"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  Business Days Calculator
                </Link>
                <Link
                  href="/tools/time-api-playground"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  Time API Playground
                </Link>
              </nav>
            </div>
            <AdRectangle300x250 startIndex={1} />
            <AdSkyscraper300x600 startIndex={2} />
          </aside>
        </div>
      </main>
    </>
  );
}
