import type { Metadata } from 'next';
import Link from 'next/link';
import { CreatorDropClient } from '@/components/creator-drop-client';
import { AdBanner320x100, AdLeaderboard728x90, AdRectangle300x250, AdSkyscraper300x600 } from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';

const PAGE_URL = `${SITE_URL}/tools/creator-drop-planner`;

const faqs = [
  {
    question: 'What is the best time to launch a global YouTube Premiere or livestream?',
    answer:
      'Between 14:00 and 18:00 UTC typically hits morning to midday across the Americas, afternoon to evening across Europe, and late evening in South Asia without losing the largest English-speaking audience blocks.',
  },
  {
    question: 'How does the shareable countdown link work without an account?',
    answer:
      'Your title, platform, host city, and exact UTC Unix timestamp are encoded right into the URL query string—so every viewer sees the countdown immediately with no signup or database required.',
  },
  {
    question: 'Can I paste the Discord announcement directly into my server?',
    answer:
      'Yes. The generated Discord block uses dynamic <t:UNIX:F> and <t:UNIX:R> tags so every member automatically sees the launch in their own local timezone.',
  },
];

export const metadata: Metadata = {
  title: 'Creator Drop Planner — YouTube Premiere & Global Launch Countdown',
  description:
    'Preview your YouTube Premiere, Twitch stream, TikTok Live, or product launch across the top 10 global audience markets with a live countdown and ready-to-paste Discord/social blocks.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Creator Drop Planner — Global Launch Countdown',
    description:
      'Plan global premieres and streams across 10 major audience timezones with instant copy blocks.',
    type: 'website',
    url: PAGE_URL,
    images: [{ url: `${SITE_URL}/images/features/creator-studio.jpg`, width: 1200, height: 675 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Creator Drop Planner',
    description: 'Plan global launches, streams, and premieres across timezones.',
    images: [`${SITE_URL}/images/features/creator-studio.jpg`],
  },
};

export default function CreatorDropPlannerPage() {
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Tools', url: `${SITE_URL}/tools` },
      { name: 'Creator Drop Planner', url: PAGE_URL },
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

      <header className="relative w-full min-h-[300px] sm:min-h-[340px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src="/images/features/creator-studio.jpg"
          alt="Moody dark creator studio desk with broadcast microphone and monitors"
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
            <span className="text-white">Creator Drop Planner</span>
          </nav>
          <h1 className="max-w-3xl text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
            Creator Drop Planner
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-neutral-200 leading-relaxed">
            Pick your launch or livestream time once. Preview prime reach across top global markets, share a live countdown link, and copy ready-made captions for YouTube, Discord, and socials.
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-10">
        <AdLeaderboard728x90 startIndex={2} className="mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
          <div className="min-w-0 space-y-12">
            <CreatorDropClient />

            <AdBanner320x100 startIndex={4} />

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

          <aside
            aria-label="Creator tools and partner offers"
            className="lg:sticky lg:top-24 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-6"
          >
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">Related tools</h2>
              <nav className="space-y-1.5 text-sm">
                <Link href="/tools/discord-timestamp-generator" className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors">
                  Discord Timestamp Generator
                </Link>
                <Link href="/tools/meeting-time-calculator" className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors">
                  24h Time Scrubber
                </Link>
                <Link href="/tools/event-time-planner" className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors">
                  Event Time Planner
                </Link>
                <Link href="/tools" className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors">
                  All Scheduling Tools
                </Link>
              </nav>
            </div>
            <AdRectangle300x250 startIndex={1} />
            <AdSkyscraper300x600 startIndex={4} />
          </aside>
        </div>
      </main>
    </>
  );
}
