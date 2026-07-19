import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cities, getCityBySlug, City } from '@/lib/timezone-data';
import {
  getTimezoneAbbreviation,
  findBestMeetingTimes,
  calculateWorkingHoursOverlap,
  getTimezoneOffset,
} from '@/lib/timezone-utils';
import { generateBreadcrumbSchema } from '@/lib/seo-config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CalendarDays,
  Clock,
  Check,
  ArrowRight,
} from 'lucide-react';

interface Props {
  params: Promise<{ city1: string; city2: string }>;
}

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

  if (!city1 || !city2) return {};

  return {
    title: `Meeting Planner: ${city1.name} and ${city2.name}`,
    description: `Find the best meeting times between ${city1.name} and ${city2.name}. Calculate overlapping business hours and schedule meetings across time zones.`,
    alternates: {
      canonical: `/meeting-planner/${city1.citySlug}/${city2.citySlug}`,
    },
  };
}

export default async function MeetingPlannerResult({ params }: Props) {
  const resolvedParams = await params;
  const city1 = getCityBySlug(resolvedParams.city1);
  const city2 = getCityBySlug(resolvedParams.city2);

  if (!city1 || !city2) {
    notFound();
  }

  const meetingTimes = findBestMeetingTimes([city1, city2]);
  const overlaps = calculateWorkingHoursOverlap(city1, city2);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://timepilots.netlify.app' },
    { name: 'Meeting Planner', url: 'https://timepilots.netlify.app/meeting-planner' },
    { name: `${city1.name} & ${city2.name}`, url: `https://timepilots.netlify.app/meeting-planner/${city1.citySlug}/${city2.citySlug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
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
                            <span>{city1.name}: {city1Local.toString().padStart(2, '0')}:00</span>
                            <span>{city2.name}: {city2Local.toString().padStart(2, '0')}:00</span>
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

        {/* Related Tools */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-bold mb-4">Related Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href={`/time-difference/${city1.citySlug}/${city2.citySlug}`}>
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Time Difference Calculator
              </Button>
            </Link>
            <Link href={`/jet-lag/${city1.citySlug}/${city2.citySlug}`}>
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
