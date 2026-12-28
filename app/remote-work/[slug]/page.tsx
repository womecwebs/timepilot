import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RemoteWorkPlanner } from '@/components/remote-work-planner';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { MeetingRotationSchedule } from '@/components/meeting-rotation-schedule';
import { AdLeaderboard728x90, AdBanner320x100, ToolWithSkyscraperLayout } from '@/components/ad-units';
import { getRemoteWorkPage, remoteWorkPages } from '@/lib/remote-work-content';
import { generateArticleSchema, generateBreadcrumbSchema, generateFAQSchema, SITE_URL } from '@/lib/seo-config';

export const dynamicParams = false;
export function generateStaticParams() {
  return remoteWorkPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getRemoteWorkPage(slug);
  if (!page) return {};
  const url = `${SITE_URL}/remote-work/${slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: page.title, description: page.description },
    twitter: { card: 'summary', title: page.title, description: page.description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getRemoteWorkPage(slug);
  if (!page) notFound();
  const url = `${SITE_URL}/remote-work/${slug}`;
  const faqs = [
    {
      question: 'Does this account for daylight saving time?',
      answer: 'Yes. TimePilot applies the IANA timezone offset for the selected date.',
    },
    {
      question: 'Does a suggested hour guarantee availability?',
      answer: 'No. Suggestions use city-level working-hour defaults; confirm individual calendars, holidays, and local working weeks.',
    },
  ];
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Remote work', url: `${SITE_URL}/guides` },
      { name: page.title, url },
    ]),
    generateFAQSchema(faqs),
    generateArticleSchema(page.title, page.description, '2026-07-20', '2026-07-20', url),
  ];
  const advanced = ['meeting-rotation-planner', 'timezone-collaboration-guide', 'remote-work-across-countries'].includes(slug);

  return (
    <>
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}
      <ToolWithSkyscraperLayout startIndex={2}>
        <main>
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link href="/">Home</Link> / <Link href="/guides">Remote work</Link> / {page.title}
          </nav>
          <header className="max-w-4xl mt-8">
            <h1 className="text-4xl sm:text-5xl font-bold">{page.title}</h1>
            <p className="text-xl text-muted-foreground mt-4">{page.intro}</p>
          </header>
          <AdLeaderboard728x90 startIndex={1} className="mt-8" />
          <div className="mt-10 max-w-6xl">
            {slug === 'meeting-rotation-planner' ? (
              <div className="space-y-6">
                <SchedulingWorkbench purpose={page.mode} />
                <MeetingRotationSchedule />
              </div>
            ) : advanced ? (
              <SchedulingWorkbench purpose={page.mode} />
            ) : (
              <RemoteWorkPlanner mode={page.mode} />
            )}
          </div>
          <div className="max-w-3xl mt-12 space-y-9">
            {page.sections.map(([heading, text]) => (
              <section key={heading}>
                <h2 className="text-2xl font-bold">{heading}</h2>
                <p className="mt-3 leading-7 text-muted-foreground">{text}</p>
              </section>
            ))}
            <section>
              <h2 className="text-2xl font-bold">Common scheduling mistakes</h2>
              <ul className="mt-3 list-disc pl-5 space-y-2 text-muted-foreground">
                <li>Using a permanent UTC offset instead of a named timezone.</li>
                <li>Assuming a country has one timezone or a universal Monday–Friday workweek.</li>
                <li>Making one region absorb every early or late meeting.</li>
                <li>Ignoring local holidays and DST transition weeks.</li>
              </ul>
            </section>
            <section>
              <h2 className="text-2xl font-bold">Related tools</h2>
              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                <Link className="border rounded-lg p-4" href="/tools/meeting-time-calculator">Advanced meeting calculator →</Link>
                <Link className="border rounded-lg p-4" href="/team-timezone-planner">Team timezone planner →</Link>
                <Link className="border rounded-lg p-4" href="/tools/business-hours-calculator">Business overlap calculator →</Link>
                <Link className="border rounded-lg p-4" href="/time-converter">Time converter →</Link>
              </div>
            </section>
            <AdBanner320x100 startIndex={4} className="my-6" />
            <section>
              <h2 className="text-2xl font-bold">Frequently asked questions</h2>
              {faqs.map((faq) => (
                <div key={faq.question} className="border rounded-lg p-5 mt-3">
                  <h3 className="font-semibold">{faq.question}</h3>
                  <p className="text-muted-foreground mt-2">{faq.answer}</p>
                </div>
              ))}
            </section>
          </div>
        </main>
      </ToolWithSkyscraperLayout>
    </>
  );
}

