import type { Metadata } from 'next';
import Link from 'next/link';
import { DstRadarClient } from '@/components/dst-radar-client';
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

const relatedItems = [
  {
    title: 'DST Country Overview',
    description: 'Browse start/end rules and non-DST countries worldwide.',
    href: '/daylight-saving-time',
    category: 'Clocks & Math',
  },
  {
    title: '24h Meeting Scrubber',
    description: 'Drag across 24 hours and verify exact DST-aware meeting times.',
    href: '/tools/meeting-time-calculator',
    category: 'Teams & Scheduling',
  },
  {
    title: 'Business Days Calculator',
    description: 'SLA math excluding local weekends and national holidays.',
    href: '/tools/business-days-calculator',
    category: 'Clocks & Math',
  },
  {
    title: 'Time API Playground',
    description: 'Query live /api/v1/dst transition JSON directly from our API.',
    href: '/tools/time-api-playground',
    category: 'Developers',
  },
  {
    title: 'US vs Europe DST 2027 Guide',
    description: 'Exact gap weeks when New York, London, and Berlin drift by an hour.',
    href: '/guides/us-vs-europe-dst-mismatch-2027',
    category: 'Guide',
  },
  {
    title: 'Team Timezone Planner',
    description: 'Monitor DST shifts across saved distributed team rosters.',
    href: '/team-timezone-planner',
    category: 'Teams & Scheduling',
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
    buildSoftwareApplicationSchema({
      name: 'TimePilot DST Mismatch Radar',
      description: 'Track Daylight Saving Time mismatch weeks across 2026–2028, simulate recurring call drift, copy Slack alerts, and export annual .ics feeds and CSV/JSON datasets.',
      url: PAGE_URL,
      featureList: ['Multi-year 2026–2028 mismatch radar', 'Recurring call drift simulator', 'Annual .ics reminder feed', '2027–2028 CSV & JSON dataset exports'],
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
        <header className="relative w-full min-h-[260px] sm:min-h-[300px] flex items-end overflow-hidden bg-neutral-950">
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

        <FocusToolShell
          banner={<AdLeaderboard728x90 startIndex={2} />}
          sidebar={
            <>
              <AdRectangle300x250 startIndex={1} />
              <AdSkyscraper300x600 startIndex={2} />
            </>
          }
          belowFold={
            <div className="max-w-4xl space-y-10 pt-6">
              <AdBanner320x100 startIndex={3} />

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
          <DstRadarClient />
        </FocusToolShell>
      </main>
    </>
  );
}
