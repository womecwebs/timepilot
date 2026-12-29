import type { Metadata } from 'next';
import Link from 'next/link';
import { WidgetCustomizerClient } from '@/components/widget-customizer-client';
import { SITE_URL, generateBreadcrumbSchema } from '@/lib/seo-config';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';

export const metadata: Metadata = {
  title: 'Free Embeddable Time Zone & Countdown Widgets',
  description:
    'Embed lightweight, dark-first Meeting Overlap, Creator Countdown, and 24-hour Team Scheduler widgets on your blog, Notion site, docs, or community hub.',
  alternates: { canonical: `${SITE_URL}/widgets` },
};

export default function WidgetsPage() {
  const schema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Widgets', url: `${SITE_URL}/widgets` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <SoftwareAppJsonLd
        name="TimePilot Embeddable Widgets"
        description="Customizable timezone overlap, live countdown, and 24-hour scheduler embeds for HTML, Notion, WordPress, and Webflow."
        url={`${SITE_URL}/widgets`}
        featureList={[
          'Compact, Wide, and Sidebar size presets',
          'HTML, Notion, WordPress, and Webflow copy tabs',
          'Optional monochrome TimePilot attribution',
        ]}
      />
      <header className="w-full border-b border-neutral-800 bg-neutral-950 text-white">
        <div className="container mx-auto max-w-5xl px-4 pt-20 pb-10">
          <nav className="mb-4 flex items-center gap-2 text-xs text-neutral-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">Widgets</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Free Embeddable Widgets
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-neutral-300 leading-relaxed">
            Drop live timezone comparisons, creator launch countdowns, or a mini 24-hour meeting
            scheduler onto any remote-work handbook, travel blog, or documentation page.
          </p>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-10">
        <WidgetCustomizerClient />
      </main>
    </>
  );
}
