import type { Metadata } from 'next';
import Link from 'next/link';
import { BusinessDaysClient } from '@/components/business-days-client';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import {
  AdBanner320x100,
  AdLeaderboard728x90,
  AdRectangle300x250,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';
import { buildSoftwareApplicationSchema } from '@/lib/json-ld';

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

const relatedItems = [
  {
    title: 'DST Mismatch Radar',
    description: 'Spot clock-change gap weeks between the US, EU, UK, Australia, and Egypt.',
    href: '/tools/dst-mismatch-radar',
    category: 'Clocks & Math',
  },
  {
    title: 'Business Hours Overlap',
    description: 'Compare live working windows across global offices and regions.',
    href: '/business-hours',
    category: 'Teams & Scheduling',
  },
  {
    title: '24h Meeting Scrubber',
    description: 'Drag across 24 hours with up to 8 zones and export invite snippets.',
    href: '/tools/meeting-time-calculator',
    category: 'Teams & Scheduling',
  },
  {
    title: 'Team Timezone Planner',
    description: 'Save rosters with Mon–Fri or Sun–Thu workweeks and handoff notes.',
    href: '/team-timezone-planner',
    category: 'Teams & Scheduling',
  },
  {
    title: 'World Holiday Calendar',
    description: 'Check public holidays before scheduling international launches.',
    href: '/tools/world-holiday-calendar',
    category: 'Clocks & Math',
  },
  {
    title: 'Time Zone Converter',
    description: 'Date-aware wall-clock conversion across IANA zones.',
    href: '/time-converter',
    category: 'Clocks & Math',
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
    buildSoftwareApplicationSchema({
      name: 'TimePilot Business Days Calculator',
      description: 'Calculate working days across 42 countries with SLA Net 15/30/60/90 presets, visual calendar grid, billable hours, contract clauses, and excluded-dates CSV exports.',
      url: PAGE_URL,
      featureList: ['Net 15/30/60/90 SLA presets', 'Cross-border 2-country intersection', 'Billable hours & contract clause copy', 'Visual calendar grid', 'Excluded-dates CSV export'],
    }),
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

      <main className="w-full">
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

        <FocusToolShell
          banner={<AdLeaderboard728x90 startIndex={4} />}
          sidebar={
            <>
              <AdRectangle300x250 startIndex={2} />
              <AdSkyscraper300x600 startIndex={1} />
            </>
          }
          belowFold={
            <div className="max-w-4xl space-y-10 pt-6">
              <AdBanner320x100 startIndex={2} />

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
          }
          relatedTools={<DarkRelatedToolsGrid items={relatedItems} />}
        >
          <BusinessDaysClient />
        </FocusToolShell>
      </main>
    </>
  );
}
