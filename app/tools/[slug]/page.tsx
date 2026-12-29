import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { SchedulingSidebar } from '@/components/scheduling-sidebar';
import { ToolSpecialistPanel } from '@/components/tool-specialist-panel';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100 } from '@/components/ad-units';
import { getSchedulingTool, schedulingTools } from '@/lib/tool-content';
import {
  SITE_URL,
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
} from '@/lib/seo-config';

export const dynamicParams = false;

export function generateStaticParams() {
  return schedulingTools.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getSchedulingTool(slug);
  if (!tool) return {};
  const url = `${SITE_URL}/tools/${slug}`;
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: url },
    openGraph: { title: tool.title, description: tool.description, url, type: 'website' },
    twitter: { card: 'summary_large_image', title: tool.title, description: tool.description },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getSchedulingTool(slug);
  if (!tool) notFound();

  const url = `${SITE_URL}/tools/${slug}`;
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Tools', url: `${SITE_URL}/tools` },
      { name: tool.title, url },
    ]),
    generateFAQSchema(tool.faqs),
    generateArticleSchema(tool.title, tool.description, '2026-07-20', '2026-12-28', url),
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.title,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      url,
      description: tool.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <main className="w-full">
        {/* Landing Title & Description (Transitions into Desktop Focus Mode on scroll) */}
        <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/tools" className="hover:text-foreground transition-colors">
              Tools
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{tool.title}</span>
          </nav>

          <header className="mt-5 max-w-4xl">
            <p className="text-xs font-medium text-muted-foreground">
              Interactive Scheduling Tool · IANA Timezone Engine
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground [text-wrap:balance]">
              {tool.title}
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-muted-foreground">
              {tool.intro}
            </p>
          </header>
        </section>

        <FocusToolShell
          banner={<AdLeaderboard728x90 startIndex={0} />}
          sidebar={<SchedulingSidebar current={slug} startIndex={1} />}
          belowFold={
            <div className="max-w-4xl space-y-12 pt-8">
              <section className="space-y-8 border-t border-border pt-8">
                <div className="space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    {tool.guideHeading}
                  </h2>
                  <p className="max-w-3xl text-[15px] sm:text-base leading-[1.75] text-muted-foreground">
                    {tool.guideBody}
                  </p>
                </div>

                <div className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                    Recommended workflow
                  </h2>
                  <ol className="ml-5 list-decimal space-y-2.5 text-[15px] sm:text-base leading-relaxed text-muted-foreground">
                    {tool.steps.map((step) => (
                      <li key={step} className="pl-1">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="border border-border bg-muted/30 p-5 sm:p-6 space-y-2">
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">
                    Common mistake to watch for
                  </h2>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                    {tool.mistakes}
                  </p>
                </div>
              </section>

              <AdBanner320x100 startIndex={3} className="my-6" />

              <section className="border-t border-border pt-8">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Frequently asked questions
                </h2>
                <div className="mt-4 space-y-3">
                  {tool.faqs.map((faq) => (
                    <details key={faq.question} className="border border-border bg-card p-5">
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
          relatedTools={<DarkRelatedToolsGrid currentSlug={slug} />}
        >
          <div className="space-y-6">
            <ToolSpecialistPanel purpose={tool.purpose} />
            <SchedulingWorkbench purpose={tool.purpose} />
          </div>
        </FocusToolShell>
      </main>
    </>
  );
}
