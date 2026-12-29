import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AdBanner728x150 } from '@/components/ad-units';
import { SITE_URL, generateBreadcrumbSchema } from '@/lib/seo-config';

const PAGE_URL = `${SITE_URL}/tools`;

export const metadata: Metadata = {
  title: 'Scheduling & Time Zone Tools — Complete Interactive Suite',
  description:
    'Explore TimePilot’s free, login-free toolkit: 24-hour visual time scrubber, Discord timestamp generator, Creator Drop planner, meeting overlap calculators, jet lag, and travel planners.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'TimePilot Scheduling & Time Zone Tools',
    description:
      'Every calculator you need for remote teams, Discord/YouTube launches, DST checks, and global travel.',
    type: 'website',
    url: PAGE_URL,
    images: [{ url: `${SITE_URL}/images/features/time-scrubber.jpg`, width: 1200, height: 675 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot Tools Hub',
    description: 'Free, no-signup timezone, creator, and scheduling tools.',
    images: [`${SITE_URL}/images/features/time-scrubber.jpg`],
  },
};

const groups = [
  {
    title: 'Daily scheduling & scrubber',
    description: 'Drag across 24 hours, spot fair overlap, warn about DST, and copy ready-to-send invites.',
    items: [
      {
        title: 'Meeting Time Calculator',
        href: '/tools/meeting-time-calculator',
        text: 'Interactive 24-hour time scrubber with sleep protection, DST drift notes, and Slack/Discord/Email snippets.',
      },
      {
        title: 'Business Hours Calculator',
        href: '/tools/business-hours-calculator',
        text: 'Compare overlapping working windows across cities and half-hour offsets on any calendar date.',
      },
      {
        title: 'Team Timezone Planner',
        href: '/team-timezone-planner',
        text: 'Plot your distributed team side by side with live clocks and scored daily meeting slots.',
      },
      {
        title: 'International Call Scheduler',
        href: '/tools/call-scheduler',
        text: 'Find polite, sleep-friendly call windows for clients, colleagues, and family abroad.',
      },
      {
        title: 'Freelancer Client Planner',
        href: '/tools/freelancer-time-planner',
        text: 'Balance client business hours with healthy working boundaries and shareable links.',
      },
      {
        title: 'Timezone Shift Planner',
        href: '/tools/shift-planner',
        text: 'Design follow-the-sun support and engineering handoffs with zero coverage gaps.',
      },
    ],
  },
  {
    title: 'Creators & communities',
    description: 'Replace confusing “8 PM EST” posts with dynamic timestamps and global countdown links.',
    items: [
      {
        title: 'Discord Timestamp Generator',
        href: '/tools/discord-timestamp-generator',
        text: 'Generate all 7 live Discord tags (:t, :T, :d, :D, :f, :F, :R), decode Unix time, and copy announcement blocks.',
      },
      {
        title: 'Creator Drop Planner',
        href: '/tools/creator-drop-planner',
        text: 'Preview YouTube Premieres, Twitch streams, and launches across the top 10 global audience markets.',
      },
      {
        title: 'International Event Planner',
        href: '/tools/event-time-planner',
        text: 'Schedule webinars, launches, and online classes for maximum live attendance.',
      },
      {
        title: 'Global Conference Planner',
        href: '/tools/conference-planner',
        text: 'Design multi-track virtual summit schedules that respect every speaker region.',
      },
    ],
  },
  {
    title: 'Standards, conversion & travel',
    description: 'Date-aware IANA math for conversions, DST policy checks, holidays, and long-haul flights.',
    items: [
      {
        title: 'Time Zone Converter',
        href: '/time-converter',
        text: 'Convert exact dates and times with automatic DST gap and overlap detection.',
      },
      {
        title: 'UTC Offset Calculator',
        href: '/tools/utc-offset-calculator',
        text: 'Inspect date-specific UTC offsets without confusing temporary offsets for permanent zones.',
      },
      {
        title: 'Timezone Difference Calculator',
        href: '/tools/timezone-difference-calculator',
        text: 'Compare offsets and rank usable overlap windows across up to 8 cities.',
      },
      {
        title: 'DST Mismatch Radar',
        href: '/tools/dst-mismatch-radar',
        text: 'Track exact US, UK, EU, Sydney, and Cairo clock-change weeks, simulate call drift, and download .ics reminders.',
      },
      {
        title: 'Business Days Calculator',
        href: '/tools/business-days-calculator',
        text: 'Count or add working days across 42 countries respecting local weekends and live national holidays.',
      },
      {
        title: 'World Holiday Calendar',
        href: '/tools/world-holiday-calendar',
        text: 'Compare upcoming national public holidays across all 42 covered countries.',
      },
      {
        title: 'Time API Playground',
        href: '/tools/time-api-playground',
        text: 'Test free public /api/v1/* endpoints live with copyable cURL, fetch, and Python snippets.',
      },
      {
        title: 'Jet Lag & Recovery Planner',
        href: '/jet-lag-calculator',
        text: 'Chronotype-aware light, sleep, and caffeine schedules with short/long trip modes and .ics export.',
      },
      {
        title: 'Multi-Leg Arrival Calculator',
        href: '/arrival-time-calculator',
        text: 'Chain up to 3 flight legs by IATA airport code with UTC layover math and tight-connection warnings.',
      },
    ],
  },
];

export default function ToolsHubPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Tools', url: PAGE_URL },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <header className="relative w-full min-h-[340px] sm:min-h-[390px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src="/images/features/time-scrubber.jpg"
          alt="Dark minimalist workspace desk with anodized laptop and matte black analog clock"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-20 pb-12 text-white">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-neutral-300">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">Tools</span>
          </nav>
          <h1 className="max-w-3xl text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white [text-wrap:balance]">
            Scheduling &amp; time zone tools
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-neutral-200">
            Fast, login-free utilities built on the IANA timezone database—designed to write the invite, protect your sleep, and eliminate DST guesswork.
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-12 sm:py-16 space-y-16">
        {groups.map((group, idx) => (
          <div key={group.title} className="space-y-12">
            <section className="space-y-6">
              <div className="border-b border-border pb-4">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  {group.title}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">
                  {group.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-foreground/40"
                  >
                    <div>
                      <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      Open tool
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {idx === 0 && <AdBanner728x150 startIndex={0} />}
          </div>
        ))}
      </main>
    </>
  );
}
