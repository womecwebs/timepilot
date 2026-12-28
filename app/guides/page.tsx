import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AdBanner728x150 } from '@/components/ad-units';
import { guides } from '@/lib/guide-content';
import { remoteWorkPages } from '@/lib/remote-work-content';
import { SITE_URL } from '@/lib/seo-config';

export const metadata: Metadata = {
  title: 'Guides — World Time, DST & Global Scheduling Library',
  description:
    'Authoritative reference guides covering UTC vs GMT, daylight saving time rules, half-hour offsets, the International Date Line, and remote-work scheduling.',
  alternates: { canonical: `${SITE_URL}/guides` },
  openGraph: {
    title: 'TimePilot Guides — World Time, DST & Global Scheduling Library',
    description:
      'Reference guides covering UTC vs GMT, daylight saving time, offsets, the International Date Line, and distributed team scheduling.',
    type: 'website',
    url: `${SITE_URL}/guides`,
    images: [{ url: `${SITE_URL}/images/editorial/world-timezones.jpg`, width: 1200, height: 675 }],
  },
};

const hubs = [
  {
    title: 'World Clock',
    href: '/clock',
    image: '/images/editorial/world-timezones.jpg',
    imageAlt: 'Earth horizon showing city lights across continents',
    text: 'Explore live city times, IANA timezone identifiers, seasonal clock shifts, local weather, and public holidays.',
  },
  {
    title: 'Time Conversion',
    href: '/time-converter',
    image: '/images/editorial/dst-clocks.jpg',
    imageAlt: 'European railway station clock in morning light',
    text: 'Convert a specific local date and time while catching daylight-saving gaps, overlaps, and day rollovers.',
  },
  {
    title: 'Global Meetings',
    href: '/meeting-planner',
    image: '/images/editorial/global-meetings.jpg',
    imageAlt: 'Modern glass boardroom overlooking a dusk skyline',
    text: 'Compare working windows, rank fair overlap slots, share city-pair plans, and export calendar invites.',
  },
  {
    title: 'Jet Lag & Travel Time',
    href: '/jet-lag-calculator',
    image: '/images/editorial/jet-lag-cabin.jpg',
    imageAlt: 'Aircraft wing above clouds at sunrise',
    text: 'Use direction-aware circadian recovery timelines and arrival calculations before long-haul flights.',
  },
];

export default function GuidesPage() {
  const featuredGuides = guides.slice(0, 2);
  const libraryGuides = guides.slice(2);

  return (
    <div>
      {/* Full-Width Editorial Hero */}
      <header className="relative w-full min-h-[380px] sm:min-h-[420px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src="/images/editorial/world-timezones.jpg"
          alt="Earth twilight horizon with illuminated city networks"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-20 pb-12 sm:pb-14 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-300">
            TimePilot Knowledge Library
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white [text-wrap:balance]">
            Global time planning guides
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-neutral-200">
            Task-focused reference guides pairing clear time-zone fundamentals with live calculators, worked examples, and scheduling workflows.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#knowledge-library"
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
            >
              Browse guides
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-black/40 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Read the Blog
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto max-w-7xl px-4 py-14 sm:py-16 space-y-20">
        {/* Core Planning Hubs */}
        <section aria-label="Core tool hubs">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Start with a tool hub</h2>
            <p className="mt-2 text-muted-foreground">
              Every TimePilot hub shares the same date-aware IANA timezone engine.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hubs.map((hub) => (
              <Link
                key={hub.href}
                href={hub.href}
                className="group relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-xl bg-neutral-900"
              >
                <img
                  src={hub.image}
                  alt={hub.imageAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/25"
                />
                <div className="relative p-6 sm:p-7 text-white">
                  <h3 className="text-2xl font-bold tracking-tight">{hub.title}</h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-200">{hub.text}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    Open hub
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Reference Guides */}
        <section id="knowledge-library" aria-label="Timezone knowledge library" className="scroll-mt-24 space-y-8">
          <div className="border-b border-border pb-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Timezone knowledge library</h2>
            <p className="mt-1.5 text-muted-foreground">
              Essential explainers covering standards, seasonal rules, non-integer offsets, and travel logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-xl bg-neutral-900"
              >
                <img
                  src={guide.image}
                  alt={guide.imageAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/25"
                />
                <div className="relative p-6 sm:p-8 text-white">
                  <div className="flex items-center gap-2 text-xs text-neutral-300">
                    <span>{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime} read</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight leading-tight text-white">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-200 line-clamp-2">{guide.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {libraryGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={guide.image}
                    alt={guide.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-muted-foreground">
                    {guide.category} · {guide.readTime} read
                  </p>
                  <h3 className="mt-2 text-base font-bold leading-snug text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                    {guide.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                    {guide.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Partner Banner */}
        <AdBanner728x150 startIndex={2} />

        {/* Remote-Work Scheduling */}
        <section aria-label="Remote-work scheduling" className="space-y-8">
          <div className="border-b border-border pb-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Remote-work scheduling</h2>
            <p className="mt-1.5 text-muted-foreground">
              Interactive calculators and operational frameworks for distributed teams.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {remoteWorkPages.map((page, idx) => (
              <Link
                key={page.slug}
                href={`/remote-work/${page.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
              >
                <div>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                    {page.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                    {page.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Methodology Note */}
        <section className="rounded-xl border border-border bg-muted/30 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">How the tools stay consistent</h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
              All calculators, clocks, and reference guides share the same city registry and IANA timezone rule engine. Every conversion computes date-specific offsets for the exact selected instant.
            </p>
          </div>
          <Link
            href="/methodology"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Read methodology
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
