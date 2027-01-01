import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  cities,
  getCityBySlug,
  City,
} from '@/lib/timezone-data';
import {
  getTimeDifference,
  getUTCOffsetString,
  getTimezoneOffset,
  calculateWorkingHoursOverlap,
  getTimezoneAbbreviation,
  findBestMeetingTimes,
  parseTimeToHours,
  formatHoursToClock,
} from '@/lib/timezone-utils';
import {
  isTier1TimeDiffPair,
  isTier1MeetingPair,
  isTier1JetLagPair,
} from '@/lib/indexing-config';
import {
  generateTimeDifferenceMetadata,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateArticleSchema,
  SITE_URL,
} from '@/lib/seo-config';
import { FlightsHotelsRow } from '@/components/affiliate-cards';
import { AdRectangle300x250 } from '@/components/ad-units';
import { PairDatePlanner } from '@/components/pair-date-planner';
import { PairTravelContext } from '@/components/pair-travel-context';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Calculator,
  Clock,
  Globe,
  Briefcase,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';

interface Props {
  params: Promise<{ city1: string; city2: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const pairs: { city1: string; city2: string }[] = [];
  const majorCities = cities.slice(0, 20);

  majorCities.forEach((c1) => {
    majorCities.forEach((c2) => {
      if (c1.id !== c2.id) {
        pairs.push({ city1: c1.citySlug, city2: c2.citySlug });
      }
    });
  });

  if (!pairs.some((p) => p.city1 === 'berlin' && p.city2 === 'san-francisco')) {
    pairs.push({ city1: 'berlin', city2: 'san-francisco' });
  }

  return pairs;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const city1Data = getCityBySlug(resolvedParams.city1);
  const city2Data = getCityBySlug(resolvedParams.city2);

  if (!city1Data || !city2Data || city1Data.id === city2Data.id) return {};
  return generateTimeDifferenceMetadata(city1Data, city2Data, {
    indexable: isTier1TimeDiffPair(city1Data.citySlug, city2Data.citySlug),
  });
}

export default async function TimeDifferencePage({ params }: Props) {
  const resolvedParams = await params;
  const city1 = getCityBySlug(resolvedParams.city1);
  const city2 = getCityBySlug(resolvedParams.city2);

  if (!city1 || !city2 || city1.id === city2.id) {
    notFound();
  }

  const timeDiff = getTimeDifference(city1, city2);
  const overlap = calculateWorkingHoursOverlap(city1, city2);
  const meetingTimes = findBestMeetingTimes([city1, city2]);

  const isAhead = timeDiff >= 0;
  const aheadText = `${city2.name} is ${Math.abs(timeDiff)} hours ${isAhead ? 'ahead of' : 'behind'} ${city1.name}`;

  const faqs = [
    {
      question: `What is the time difference between ${city1.name} and ${city2.name}?`,
      answer: `The time difference between ${city1.name} and ${city2.name} is ${Math.abs(timeDiff)} hours. ${city2.name} is ${isAhead ? 'ahead of' : 'behind'} ${city1.name}.`,
    },
    {
      question: `When it is 12 PM in ${city1.name}, what time is it in ${city2.name}?`,
      answer: `When it is 12:00 PM in ${city1.name}, it is ${(() => {
        const totalMinutes = ((Math.round((12 + timeDiff) * 60) % 1440) + 1440) % 1440;
        const hours = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        const minStr = mins.toString().padStart(2, '0');
        if (hours === 0 && mins === 0) return '12:00 AM (midnight)';
        if (hours === 12 && mins === 0) return '12:00 PM (noon)';
        const displayH = hours % 12 || 12;
        return `${displayH}:${minStr} ${hours >= 12 ? 'PM' : 'AM'}`;
      })()} in ${city2.name}.`,
    },
    {
      question: `What are the overlapping business hours between ${city1.name} and ${city2.name}?`,
      answer: overlap.length > 0
        ? `The overlapping business hours are ${overlap.map(o => `${o.start} - ${o.end}`).join(', ')} (${city1.name} time), giving ${overlap.reduce((acc, o) => acc + o.hours, 0)} hours of overlap.`
        : `${city1.name} and ${city2.name} have no overlapping business hours without adjusting schedules.`,
    },
  ];

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Time Difference', url: `${SITE_URL}/time-difference` },
    { name: `${city1.name} vs ${city2.name}`, url: `${SITE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}` },
  ]);

  const faqSchema = generateFAQSchema(faqs);
  const articleSchema = generateArticleSchema(
    `${city1.name} to ${city2.name} time difference and scheduling guide`,
    `Compare date-aware time, working hours, weather, holidays, travel context, and meeting windows between ${city1.name} and ${city2.name}.`,
    '2026-07-20',
    '2026-12-27',
    `${SITE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}`
  );
  const sample9Am = formatHoursToClock(9 + timeDiff);
  const sample12Pm = formatHoursToClock(12 + timeDiff);
  const meetingLink = isTier1MeetingPair(city1.citySlug, city2.citySlug)
    ? `/meeting-planner/${city1.citySlug}/${city2.citySlug}`
    : '/meeting-planner';
  const jetLagLink = isTier1JetLagPair(city1.citySlug, city2.citySlug)
    ? `/jet-lag/${city1.citySlug}/${city2.citySlug}`
    : '/jet-lag-calculator';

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      {/* Breadcrumb */}
      <nav className="container mx-auto px-4 py-4">
        <ol className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
          <li>
            <Link href="/" className="hover:text-foreground">Home</Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/time-difference" className="hover:text-foreground">
              Time Difference
            </Link>
          </li>
          <li>/</li>
          <li className="text-foreground">
            {city1.name} vs {city2.name}
          </li>
        </ol>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Calculator className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Time Difference: {city1.name} to {city2.name}
          </h1>
          <p className="text-lg text-muted-foreground">
            Compare time zones, calculate hours difference, and find overlapping business hours.
          </p>
        </div>

        {/* Origin-first Quick Answer */}
        <div className="max-w-3xl mx-auto mb-8">
          <div className="rounded-lg border bg-muted/40 p-4 text-sm text-center">
            <span className="font-semibold text-foreground">Quick answer: </span>
            {timeDiff === 0 ? (
              <span>
                {city1.name} and {city2.name} are on the exact same clock time right now. When it is <strong>09:00</strong> in {city1.name}, it is <strong>{sample9Am}</strong> in {city2.name}.
              </span>
            ) : (
              <span>
                When it is <strong>09:00</strong> in {city1.name}, it is <strong>{sample9Am}</strong> in {city2.name} (and <strong>12:00</strong> in {city1.name} is <strong>{sample12Pm}</strong> in {city2.name}). {city2.name} is currently {Math.abs(timeDiff)} hours {isAhead ? 'ahead of' : 'behind'} {city1.name}.
              </span>
            )}
          </div>
        </div>

        {/* Main Result + 300x250 Rectangle */}
        <div className="max-w-5xl mx-auto mb-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-center">
          <Card className="border-primary/50 h-full flex flex-col justify-center">
            <CardContent className="pt-8 pb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">{city1.name}</div>
                  <div className="text-2xl font-bold">{getTimezoneAbbreviation(city1.timezone)}</div>
                  <div className="text-muted-foreground">{getUTCOffsetString(getTimezoneOffset(city1.timezone))}</div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-5xl font-bold text-primary mb-2">
                    {Math.abs(timeDiff)}
                  </div>
                  <div className="text-lg">hours</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {isAhead ? 'ahead' : 'behind'}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">{city2.name}</div>
                  <div className="text-2xl font-bold">{getTimezoneAbbreviation(city2.timezone)}</div>
                  <div className="text-muted-foreground">{getUTCOffsetString(getTimezoneOffset(city2.timezone))}</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <AdRectangle300x250 startIndex={0} cityName={city2.name} />
        </div>

        <PairDatePlanner city1={city1} city2={city2} />
        <PairTravelContext city1={city1} city2={city2} />

        {/* Conversion Table */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Time Conversion Table</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="py-3 px-4 text-left font-medium">{city1.name}</th>
                      <th className="py-3 px-4 text-left font-medium">{city2.name}</th>
                      <th className="py-3 px-4 text-left font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 3, 6, 9, 12, 15, 18, 21].map((hour) => {
                      const city1BizStart = parseTimeToHours(city1.businessHoursStart);
                      const city1BizEnd = parseTimeToHours(city1.businessHoursEnd);
                      const formatClock12 = (fractionalHours: number) => {
                        const totalMinutes = ((Math.round(fractionalHours * 60) % 1440) + 1440) % 1440;
                        const h = Math.floor(totalMinutes / 60);
                        const m = totalMinutes % 60;
                        const period = h >= 12 ? 'PM' : 'AM';
                        const displayH = h % 12 || 12;
                        return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
                      };
                      const isCity1Biz = hour >= city1BizStart && hour < city1BizEnd;
                      return (
                        <tr key={hour} className="border-b last:border-0">
                          <td className="py-3 px-4">{formatClock12(hour)}</td>
                          <td className="py-3 px-4">{formatClock12(hour + timeDiff)}</td>
                          <td className="py-3 px-4">
                            {isCity1Biz ? (
                              <span className="text-xs bg-primary/10 px-2 py-1 rounded">
                                Business Hours ({city1.name})
                              </span>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overlapping Business Hours */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Overlapping Business Hours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                {city1.name} business hours: {city1.businessHoursStart} - {city1.businessHoursEnd} |{' '}
                {city2.name} business hours: {city2.businessHoursStart} - {city2.businessHoursEnd}
              </p>
              {overlap.length > 0 ? (
                <div className="space-y-3">
                  {overlap.map((o, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg bg-green-500/10 border border-green-500/30"
                    >
                      <div className="font-semibold">
                        {o.start} - {o.end} ({city1.name} time)
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {o.hours} hours of overlap
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
                  <div className="font-semibold text-orange-700 dark:text-orange-400">
                    No Overlapping Business Hours
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Consider adjusting schedules for better collaboration.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild className="flex-1">
              <Link href={meetingLink}>
                <CalendarDays className="mr-2 h-4 w-4" />
                Schedule a Meeting
              </Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link href={jetLagLink}>
                <Clock className="mr-2 h-4 w-4" />
                Jet Lag Calculator
              </Link>
            </Button>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        <section className="max-w-3xl mx-auto mb-12"><h2 className="text-2xl font-bold">Common timezone mistakes</h2><ul className="mt-4 list-disc pl-5 space-y-2 text-muted-foreground"><li>Treating today’s UTC offsets as permanent for future dates.</li><li>Assuming both cities change daylight-saving time on the same date.</li><li>Using abbreviations that can represent several unrelated zones.</li><li>Subtracting displayed flight clocks without accounting for calendar-day changes.</li><li>Scheduling from country names instead of city or IANA timezone identifiers.</li></ul><div className="grid sm:grid-cols-2 gap-3 mt-6"><Link className="rounded-lg border p-4" href={`/clock/${city1.citySlug}`}>Time, weather and holidays in {city1.name} →</Link><Link className="rounded-lg border p-4" href={`/clock/${city2.citySlug}`}>Time, weather and holidays in {city2.name} →</Link><Link className="rounded-lg border p-4" href="/guides/what-is-daylight-saving-time">Understand daylight saving time →</Link><Link className="rounded-lg border p-4" href="/remote-work/working-hours-overlap-calculator">Working hours overlap calculator →</Link></div></section>

        {/* Travel Links */}
        <div className="max-w-3xl mx-auto">
          <FlightsHotelsRow />
        </div>
      </div>
    </>
  );
}
