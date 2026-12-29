import type { Metadata } from 'next';
import Link from 'next/link';
import { DiscordTimestampClient } from '@/components/discord-timestamp-client';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdBanner320x100, AdLeaderboard728x90, AdRectangle300x250, AdSkyscraper300x600 } from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';
import { buildSoftwareApplicationSchema } from '@/lib/json-ld';

const PAGE_URL = `${SITE_URL}/tools/discord-timestamp-generator`;

const faqs = [
  {
    question: 'How do Discord dynamic timestamps work?',
    answer:
      'Discord reads the Unix timestamp inside tags like <t:1773842400:F> and automatically renders that exact instant in each viewer’s local timezone and language settings.',
  },
  {
    question: 'Which Discord timestamp format is best for announcements?',
    answer:
      'Combining :F (full weekday, date, and time) with :R (relative countdown) works best—readers immediately see both their exact local time and how long remains until the event starts.',
  },
  {
    question: 'Do Discord timestamps adjust for Daylight Saving Time?',
    answer:
      'Yes. Because Unix timestamps store an unambiguous UTC instant in seconds, Discord handles spring-forward and fall-back transitions cleanly across every region.',
  },
  {
    question: 'What is the difference between Unix seconds and milliseconds?',
    answer:
      'JavaScript returns Unix time in milliseconds (13 digits), whereas Discord requires seconds (10 digits). Our reverse decoder detects either format automatically.',
  },
];

const relatedItems = [
  {
    title: 'Creator Drop Planner',
    description: 'Preview YouTube Premieres & Twitch launches across 10 audience regions.',
    href: '/tools/creator-drop-planner',
    category: 'Creators & Events',
  },
  {
    title: '24h Time Scrubber',
    description: 'Find the best cross-timezone slot and copy Slack/Discord snippets.',
    href: '/tools/meeting-time-calculator',
    category: 'Teams & Scheduling',
  },
  {
    title: 'Event Time Planner',
    description: 'Schedule webinars, gaming raids, and international launches.',
    href: '/tools/event-time-planner',
    category: 'Creators & Events',
  },
  {
    title: 'Embed Widgets',
    description: 'Generate dark countdown embeds for websites and Notion docs.',
    href: '/widgets',
    category: 'Creators & Events',
  },
  {
    title: 'UTC Offset Calculator',
    description: 'Inspect exact IANA UTC offsets for any date in the year.',
    href: '/tools/utc-offset-calculator',
    category: 'Clocks & Math',
  },
  {
    title: 'Time API Playground',
    description: 'Test free /api/v1/* endpoints for bots and developer tools.',
    href: '/tools/time-api-playground',
    category: 'Developers',
  },
];

export const metadata: Metadata = {
  title: 'Discord Timestamp Generator — All 7 Live Formats & Unix Converter',
  description:
    'Generate live Discord timestamp tags (<t:UNIX:R>, :F, :f, :t, :T, :d, :D), preview exact local times, decode Unix timestamps, and copy ready-to-paste announcement blocks.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Discord Timestamp Generator — All 7 Live Formats',
    description:
      'Instant Discord dynamic timestamps with live countdown previews, reverse Unix decoding, and copyable announcements.',
    type: 'website',
    url: PAGE_URL,
    images: [{ url: `${SITE_URL}/images/features/creator-studio.jpg`, width: 1200, height: 675 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Discord Timestamp Generator',
    description: 'Create and preview all 7 live Discord timestamp formats in one click.',
    images: [`${SITE_URL}/images/features/creator-studio.jpg`],
  },
};

export default function DiscordTimestampGeneratorPage() {
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Tools', url: `${SITE_URL}/tools` },
      { name: 'Discord Timestamp Generator', url: PAGE_URL },
    ]),
    generateFAQSchema(faqs),
    buildSoftwareApplicationSchema({
      name: 'TimePilot Discord Timestamp Generator',
      description: 'Generate all 7 live Discord timestamp tags, bulk event series, live dark-mode previews, and saved server templates.',
      url: PAGE_URL,
      featureList: ['All 7 Discord timestamp formats', 'Bulk event series generator', 'Live Discord preview bubble', 'Quick time chips', 'Saved local templates'],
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
            src="/images/features/creator-studio.jpg"
            alt="Dark editorial creator studio desk with matte black condenser microphone"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
          />
          <div className="relative container mx-auto max-w-7xl px-4 pt-20 pb-10 text-white">
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-neutral-300">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/tools" className="hover:text-white transition-colors">Tools</Link>
              <span aria-hidden="true">/</span>
              <span className="text-white">Discord Timestamp Generator</span>
            </nav>
            <h1 className="max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
              Discord Timestamp Generator
            </h1>
            <p className="mt-3 max-w-2xl text-base sm:text-lg text-neutral-200 leading-relaxed">
              Never type &ldquo;8 PM EST&rdquo; again. Pick a time once, copy any of the 7 live Discord tags, and let every member see it in their own timezone.
            </p>
          </div>
        </header>

        <FocusToolShell
          banner={<AdLeaderboard728x90 startIndex={1} />}
          sidebar={
            <>
              <AdRectangle300x250 startIndex={0} />
              <AdSkyscraper300x600 startIndex={3} />
            </>
          }
          belowFold={
            <div className="max-w-4xl space-y-10 pt-6">
              <AdBanner320x100 startIndex={2} />

              <section className="space-y-4 border-t border-border pt-8">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  How to use Discord dynamic timestamps
                </h2>
                <p className="text-[15px] sm:text-base leading-relaxed text-muted-foreground">
                  Select your event date, wall-clock time, and home timezone above. Copy any generated tag—such as{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    &lt;t:UNIX:F&gt;
                  </code>{' '}
                  or{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    &lt;t:UNIX:R&gt;
                  </code>
                  —and paste it straight into any Discord channel, thread, or embed field. Discord translates it automatically for every viewer worldwide, including DST shifts.
                </p>
                <p className="text-[15px] sm:text-base leading-relaxed text-muted-foreground">
                  Hosting a YouTube Premiere, Twitch stream, or global product launch? Pair your Discord announcement with the{' '}
                  <Link href="/tools/creator-drop-planner" className="font-medium text-foreground underline underline-offset-4">
                    Creator Drop Planner
                  </Link>{' '}
                  to check prime viewing times across the top 10 global audience regions.
                </p>
              </section>

              <section className="space-y-4 border-t border-border pt-8">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Frequently asked questions
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <details key={faq.question} className="rounded-lg border border-border bg-card p-5">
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
          <DiscordTimestampClient />
        </FocusToolShell>
      </main>
    </>
  );
}
