import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cities, getCityBySlug, City } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  findBestMeetingTimes,
  calculateWorkingHoursOverlap,
  getTimezoneOffset,
  formatHoursToClock,
  getTimeDifference,
} from '@/lib/timezone-utils';
import {
  isTier1MeetingPair,
  isTier1TimeDiffPair,
  isTier1JetLagPair,
} from '@/lib/indexing-config';
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateArticleSchema,
  canonicalUrl,
  SITE_URL,
} from '@/lib/seo-config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AdRectangle300x250 } from '@/components/ad-units';
import {
  CalendarDays,
  Clock,
  Check,
  ArrowRight,
} from 'lucide-react';

interface Props {
  params: Promise<{ city1: string; city2: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const pairs: { city1: string; city2: string }[] = [];
  // Keep pre-rendering aligned with the curated URLs exposed in sitemap.ts.
  const majorCities = cities.slice(0, 10);

  majorCities.forEach((c1) => {
    majorCities.forEach((c2) => {
      if (c1.id !== c2.id) {
        pairs.push({ city1: c1.citySlug, city2: c2.citySlug });
      }
    });
  });

  return pairs;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const city1 = getCityBySlug(resolvedParams.city1);
  const city2 = getCityBySlug(resolvedParams.city2);

  if (!city1 || !city2 || city1.id === city2.id) return {};

  const indexable = isTier1MeetingPair(city1.citySlug, city2.citySlug);
  const overlaps = calculateWorkingHoursOverlap(city1, city2);
  const totalOverlapHours = overlaps.reduce((sum, item) => sum + item.hours, 0);
  const overlapSummary =
    overlaps.length > 0
      ? `${totalOverlapHours}h daily office overlap (${overlaps.map((o) => `${o.start}–${o.end}`).join(', ')} ${city1.name} time).`
      : `No standard business-hour overlap between ${city1.name} and ${city2.name}; includes rotation and async tips.`;
  const url = canonicalUrl(`/meeting-planner/${city1.citySlug}/${city2.citySlug}`);

  return {
    title: `Meeting Times: ${city1.name} & ${city2.name}`,
    description: `${overlapSummary} Compare local clocks, DST shifts, and best call slots.`,
    robots: {
      index: indexable,
      follow: true,
    },
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `Meeting Times: ${city1.name} & ${city2.name}`,
      description: `${overlapSummary} Compare local clocks, DST shifts, and best call slots.`,
      type: 'website',
      url,
    },
  };
}

export default async function MeetingPlannerResult({ params }: Props) {
  const resolvedParams = await params;
  const city1 = getCityBySlug(resolvedParams.city1);
  const city2 = getCityBySlug(resolvedParams.city2);

  if (!city1 || !city2 || city1.id === city2.id) {
    notFound();
  }

  const meetingTimes = findBestMeetingTimes([city1, city2]);
  const overlaps = calculateWorkingHoursOverlap(city1, city2);
  const diff = getTimeDifference(city1, city2);
  const absDiff = Number(Math.abs(diff).toFixed(2));
  const totalOverlapHours = overlaps.reduce((sum, item) => sum + item.hours, 0);
  const timeDiffLink = isTier1TimeDiffPair(city1.citySlug, city2.citySlug)
    ? `/time-difference/${city1.citySlug}/${city2.citySlug}`
    : '/time-difference';
  const jetLagLink = isTier1JetLagPair(city1.citySlug, city2.citySlug)
    ? `/jet-lag/${city1.citySlug}/${city2.citySlug}`
    : '/jet-lag-calculator';

  const faqs = [
    {
      question: `What is the best time to schedule a meeting between ${city1.name} and ${city2.name}?`,
      answer:
        overlaps.length > 0
          ? `Both offices overlap for ${totalOverlapHours} hour${totalOverlapHours === 1 ? '' : 's'} per day, between ${overlaps.map(o => `${o.start} and ${o.end}`).join(', ')} (${city1.name} local time). Aim for the middle of that window when possible so neither side rushes at the start or end of the workday.`
          : `Standard business hours for ${city1.name} (${city1.businessHoursStart}–${city1.businessHoursEnd}) and ${city2.name} (${city2.businessHoursStart}–${city2.businessHoursEnd}) do not currently overlap. Use async updates for routine work and rotate early/late call times for live meetings.`,
    },
    {
      question: `How many hours apart are ${city1.name} and ${city2.name}?`,
      answer:
        absDiff === 0
          ? `${city1.name} and ${city2.name} currently share the same UTC offset.`
          : `${city2.name} is currently ${absDiff} hour${absDiff === 1 ? '' : 's'} ${diff > 0 ? 'ahead of' : 'behind'} ${city1.name}. Always verify the exact date because daylight saving time transitions can temporarily shift this gap by an hour.`,
    },
  ];

  const pageUrl = `${SITE_URL}/meeting-planner/${city1.citySlug}/${city2.citySlug}`;
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Meeting Planner', url: `${SITE_URL}/meeting-planner` },
    { name: `${city1.name} & ${city2.name}`, url: pageUrl },
  ]);
  const faqSchema = generateFAQSchema(faqs);
  const articleSchema = generateArticleSchema(
    `Best Meeting Times Between ${city1.name} and ${city2.name}`,
    `Find overlapping working hours, date-aware local slots, and fair scheduling advice for meetings between ${city1.name} and ${city2.name}.`,
    '2026-07-20',
    '2026-12-27',
    pageUrl
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Breadcrumb */}
      <nav className="container mx-auto px-4 py-4">
        <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
          <li>
            <Link href="/" className="hover:text-foreground">Home</Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/meeting-planner" className="hover:text-foreground">
              Meeting Planner
            </Link>
          </li>
          <li>/</li>
          <li className="text-foreground">
            {city1.name} & {city2.name}
          </li>
        </ol>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <CalendarDays className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Meeting Times: {city1.name} & {city2.name}
          </h1>
          <p className="text-lg text-muted-foreground">
            Find the perfect meeting time that works for both time zones.
          </p>
        </div>

        {/* Timezone Info */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="text-xl font-bold">{city1.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {getTimezoneAbbreviation(city1.timezone)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Business Hours: {city1.businessHoursStart} - {city1.businessHoursEnd}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="text-xl font-bold">{city2.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {getTimezoneAbbreviation(city2.timezone)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Business Hours: {city2.businessHoursStart} - {city2.businessHoursEnd}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Best Meeting Times */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Recommended Meeting Times</CardTitle>
            </CardHeader>
            <CardContent>
              {meetingTimes.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    These times are within business hours for both cities:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {meetingTimes.slice(0, 9).map((time, i) => {
                      // Calculate local times for each city
                      const utcHour = parseInt(time.time.split(':')[0]);
                      const now = new Date();
                      const city1Local = (utcHour + getTimezoneOffset(city1.timezone, now) + 24) % 24;
                      const city2Local = (utcHour + getTimezoneOffset(city2.timezone, now) + 24) % 24;

                      return (
                        <div
                          key={i}
                          className="p-3 rounded-lg border bg-green-500/10 border-green-500/30"
                        >
                          <div className="font-semibold text-center mb-2">
                            {time.time}
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{city1.name}: {formatHoursToClock(city1Local)}</span>
                            <span>{city2.name}: {formatHoursToClock(city2Local)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No overlapping business hours found. Consider scheduling outside
                    standard hours or choosing one party to adjust their schedule.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 300x250 Partner Rectangle */}
        <div className="max-w-3xl mx-auto mb-12">
          <AdRectangle300x250 startIndex={1} cityName={city2.name} />
        </div>

        {/* Overlap Details */}
        {overlaps.length > 0 && (
          <div className="max-w-3xl mx-auto mb-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-green-500" />
                  Overlapping Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {overlaps.map((overlap, i) => (
                    <div key={i} className="p-3 rounded-lg bg-muted/50">
                      <div className="font-medium">
                        {overlap.start} - {overlap.end} ({city1.name} time)
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {overlap.hours} hours of overlap
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        Also works for {city2.name}: local equivalent hours
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Practical Scheduling Guidance */}
        <section className="max-w-3xl mx-auto mb-12">
          <h2 className="text-xl font-bold mb-4">Scheduling tips for {city1.name} &amp; {city2.name}</h2>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              Standard office windows compare {city1.name} ({city1.businessHoursStart}–{city1.businessHoursEnd} {getTimezoneAbbreviation(city1.timezone)}) against {city2.name} ({city2.businessHoursStart}–{city2.businessHoursEnd} {getTimezoneAbbreviation(city2.timezone)}).
              Because individual countries switch daylight saving time on different weeks, confirm future recurring invitations using named IANA zones rather than fixed UTC offsets.
            </p>
            <p>
              When planning calls with more than two cities, or if you want a sleep-protected rotation schedule, open the{' '}
              <Link href="/tools/meeting-time-calculator" className="text-primary hover:underline">
                Meeting Time Calculator
              </Link>{' '}
              or check upcoming regional holidays on each city&apos;s clock page before sending calendar invites.
            </p>
          </div>
        </section>

        {/* FAQs */}
        <section className="max-w-3xl mx-auto mb-12">
          <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground text-sm">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Related Tools */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-bold mb-4">Related Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href={timeDiffLink}>
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Time Difference Calculator
              </Button>
            </Link>
            <Link href={jetLagLink}>
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Jet Lag Calculator
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
