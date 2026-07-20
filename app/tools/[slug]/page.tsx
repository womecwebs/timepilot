import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { SchedulingSidebar } from '@/components/scheduling-sidebar';
import { ToolSpecialistPanel } from '@/components/tool-specialist-panel';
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
    title: `${tool.title} | TimePilot`, description: tool.description,
    alternates: { canonical: url },
    openGraph: { title: tool.title, description: tool.description, url, type: 'website' },
    twitter: { card: 'summary_large_image', title: tool.title, description: tool.description },
  };
}

const faqs = [
  { question: 'Does the calculator account for daylight saving time?', answer: 'Yes. Calculations use each city’s IANA timezone and the selected calendar date, so seasonal offset rules are applied to the meeting instant.' },
  { question: 'What does the meeting quality score measure?', answer: 'The score combines local business-hour fit, sleep protection, meeting duration, and how evenly inconvenience is distributed between participants.' },
  { question: 'Can I share or export the result?', answer: 'Yes. Copy a stateful share URL, open the selected time in Google Calendar, download an ICS file, or copy the embeddable scheduler code.' },
];

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getSchedulingTool(slug);
  if (!tool) notFound();
  const url = `${SITE_URL}/tools/${slug}`;
  const schemas = [
    generateBreadcrumbSchema([{ name: 'Home', url: SITE_URL }, { name: 'Scheduling tools', url: `${SITE_URL}/tools/meeting-time-calculator` }, { name: tool.title, url }]),
    generateFAQSchema(faqs),
    generateArticleSchema(tool.title, tool.description, '2026-07-20', '2026-07-20', url),
  ];
  return <>
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />)}
    <main className="container mx-auto px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/">Home</Link> / Scheduling tools / {tool.title}</nav>
      <header className="max-w-4xl mt-7"><p className="text-sm font-semibold uppercase tracking-wider text-primary">Scheduling, not just time</p><h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight">{tool.title}</h1><p className="mt-4 text-xl text-muted-foreground">{tool.intro}</p></header>
      <div className="mt-9 grid lg:grid-cols-[minmax(0,1fr)_280px] gap-9">
        <div className="min-w-0 space-y-12">
          <SchedulingWorkbench purpose={tool.purpose} />
          <ToolSpecialistPanel purpose={tool.purpose} />
          <section className="prose prose-slate dark:prose-invert max-w-none">
            <h2>Turn timezone data into a scheduling decision</h2>
            <p>A numeric offset cannot tell you whether a meeting interrupts sleep, sits inside a normal workday, or repeatedly disadvantages the same region. TimePilot evaluates participant-local time on the chosen date and ranks half-hour windows by practical meeting quality.</p>
            <h2>How to use the result</h2>
            <ol><li>Add each participant’s actual city rather than a fixed UTC offset.</li><li>Select the date and realistic duration; long meetings can cross a working-hours boundary.</li><li>Inspect the heatmap and local-time cards, then compare the highest-scoring alternatives.</li><li>Confirm individual calendars and public holidays before exporting the invitation.</li></ol>
            <h2>Limits worth knowing</h2>
            <p>City working hours are a planning default, not a statement of personal availability. Contracts, flexible schedules, caregiving, religious observance, regional holidays, and accessibility needs can all change the best answer. Use the score to start a fair conversation, not to override it.</p>
          </section>
          <section><h2 className="text-2xl font-bold">Frequently asked questions</h2><div className="mt-4 space-y-3">{faqs.map(faq => <details key={faq.question} className="rounded-lg border p-5"><summary className="cursor-pointer font-semibold">{faq.question}</summary><p className="mt-3 text-muted-foreground">{faq.answer}</p></details>)}</div></section>
        </div>
        <SchedulingSidebar current={slug} />
      </div>
    </main>
  </>;
}
