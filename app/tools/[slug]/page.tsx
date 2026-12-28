import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { SchedulingSidebar } from '@/components/scheduling-sidebar';
import { ToolSpecialistPanel } from '@/components/tool-specialist-panel';
import { AdLeaderboard728x90, AdBanner320x100 } from '@/components/ad-units';
import { getSchedulingTool, schedulingTools } from '@/lib/tool-content';
import { SITE_URL, generateArticleSchema, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo-config';

export const dynamicParams = false;
export function generateStaticParams() { return schedulingTools.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getSchedulingTool(slug);
  if (!tool) return {};
  const url = `${SITE_URL}/tools/${slug}`;
  return {
    title: tool.title, description: tool.description,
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
    generateBreadcrumbSchema([{ name: 'Home', url: SITE_URL }, { name: 'Scheduling tools', url: `${SITE_URL}/tools/meeting-time-calculator` }, { name: tool.title, url }]),
    generateFAQSchema(tool.faqs),
    generateArticleSchema(tool.title, tool.description, '2026-07-20', '2026-12-27', url),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />)}
    <main className="container mx-auto px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/">Home</Link> / Scheduling tools / {tool.title}</nav>
      <header className="max-w-4xl mt-7"><p className="text-sm font-semibold uppercase tracking-wider text-primary">Scheduling, not just time</p><h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">{tool.title}</h1><p className="mt-4 text-xl text-muted-foreground">{tool.intro}</p></header>
      <AdLeaderboard728x90 startIndex={0} className="mt-8" />
      <div className="mt-9 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-9">
        <div className="min-w-0 space-y-12">
          <SchedulingWorkbench purpose={tool.purpose} />
          <ToolSpecialistPanel purpose={tool.purpose} />
          <section className="prose prose-slate dark:prose-invert max-w-none">
            <h2>{tool.guideHeading}</h2>
            <p>{tool.guideBody}</p>
            <h2>Recommended workflow</h2>
            <ol>{tool.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <h2>Common mistake to watch for</h2>
            <p>{tool.mistakes}</p>
          </section>
          <AdBanner320x100 startIndex={3} className="my-6" />
          <section><h2 className="text-2xl font-bold">Frequently asked questions</h2><div className="mt-4 space-y-3">{tool.faqs.map(faq => <details key={faq.question} className="rounded-lg border p-5"><summary className="cursor-pointer font-semibold">{faq.question}</summary><p className="mt-3 text-muted-foreground">{faq.answer}</p></details>)}</div></section>
        </div>
        <SchedulingSidebar current={slug} />
      </div>
    </main>
  </>;
}
