import type { Metadata } from 'next';
import Link from 'next/link';
import { BusinessDaysClient } from '@/components/business-days-client';
import {
  AdBanner320x100,
  AdLeaderboard728x90,
  AdRectangle300x250,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';

const PAGE_URL = `${SITE_URL}/tools/business-days-calculator`;

const faqs = [
  {
    question: 'Does this calculator support Sunday–Thursday workweeks?',
    answer:
      'Yes. Countries such as Egypt, Israel, and Qatar automatically exclude Friday and Saturday instead of Saturday and Sunday when computing working days.',
  },
  {
    question: 'How does the cross-border second country comparison work?',
    answer:
      'When you enable the second country toggle, any day that is either a weekend OR a public holiday in either country is excluded, giving you the exact count of days when both offices are open together.',
  },
  {
    question: 'Where do public holiday dates come from?',
    answer:
      'Holidays are pulled live via our cached /api/holidays endpoint (backed by Nager.Date public holiday calendars) so deadlines stay up to date for 42 countries.',
  },
];

export const metadata: Metadata = {
  title: 'International Business Days Calculator — Exclude Weekends & Holidays',
  description:
    'Count working days between dates or add/subtract N business days across 42 countries. Respects Fri–Sat vs Sat–Sun weekends and live national public holidays.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'International Business Days Calculator',
    description:
      'Calculate cross-border business days respecting local workweeks and national holidays for 42 countries.',
    type: 'website',
    url: PAGE_URL,
  },
};

export default function BusinessDaysCalculatorPage() {
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Tools', url: `${SITE_URL}/tools` },
      { name: 'Business Days Calculator', url: PAGE_URL },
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
      <header className="w-full border-b border-neutral-800 bg-neutral-950 text-white">
        <div className="container mx-auto max-w-7xl px-4 pt-20 pb-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-400"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/tools" className="hover:text-white transition-colors">
              Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">Business Days Calculator</span>
          </nav>
          <h1 className="max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
            International Business Days Calculator
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-neutral-300 leading-relaxed">
            Calculate project SLAs, shipping windows, and contract deadlines across 42 countries
            while excluding local weekends and live national public holidays.
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <AdLeaderboard728x90 startIndex={4} className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
          <div className="min-w-0 space-y-12">
            <BusinessDaysClient />

            <AdBanner320x100 startIndex={2} />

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
            aria-label="Related business tools and partner offers"
            className="lg:sticky lg:top-24 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-6"
          >
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">Related tools</h2>
              <nav className="space-y-1.5 text-sm">
                <Link
                  href="/tools/dst-mismatch-radar"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  DST Mismatch Radar
                </Link>
                <Link
                  href="/tools/international-business-hours"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  Business Hours &amp; Holidays
                </Link>
                <Link
                  href="/tools/meeting-time-calculator"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  24h Meeting Scrubber
                </Link>
                <Link
                  href="/tools"
                  className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
                >
                  All Scheduling Tools
                </Link>
              </nav>
            </div>
            <AdRectangle300x250 startIndex={2} />
            <AdSkyscraper300x600 startIndex={1} />
          </aside>
        </div>
      </main>
    </>
  );
}
