import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cities, getCityBySlug, City } from '@/lib/timezone-data';
import {
  calculateJetLag,
  getTimezoneAbbreviation,
  getTimezoneOffsetString,
} from '@/lib/timezone-utils';
import {
  isTier1JetLagPair,
  isTier1TimeDiffPair,
} from '@/lib/indexing-config';
import {
  getRouteFlightEstimate,
  buildCircadianSchedule,
} from '@/lib/jet-lag-plan';
import {
  generateJetLagMetadata,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateArticleSchema,
  SITE_URL,
} from '@/lib/seo-config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { JetLagAffiliates } from '@/components/affiliate-cards';
import { AdRectangle300x250 } from '@/components/ad-units';
import {
  Plane,
  Clock,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';

interface Props {
  params: Promise<{ city1: string; city2: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const pairs: { city1: string; city2: string }[] = [];
  const majorCities = cities.slice(0, 15);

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
  const estimate = getRouteFlightEstimate(city1, city2);
  const jetLagResult = calculateJetLag(city1, city2, estimate.estimatedFlightHours);
  return generateJetLagMetadata(city1, city2, {
    indexable: isTier1JetLagPair(city1.citySlug, city2.citySlug),
    flightHours: estimate.estimatedFlightHours,
    recoveryDays: jetLagResult.recoveryDays,
  });
}

export default async function JetLagPage({ params }: Props) {
  const resolvedParams = await params;
  const city1 = getCityBySlug(resolvedParams.city1);
  const city2 = getCityBySlug(resolvedParams.city2);

  if (!city1 || !city2 || city1.id === city2.id) {
    notFound();
  }

  const flightEstimate = getRouteFlightEstimate(city1, city2);
  const jetLagResult = calculateJetLag(city1, city2, flightEstimate.estimatedFlightHours);
  const schedule = buildCircadianSchedule(
    city1,
    city2,
    jetLagResult.recoveryDays,
    flightEstimate.direction
  );
  const timeDiffLink = isTier1TimeDiffPair(city1.citySlug, city2.citySlug)
    ? `/time-difference/${city1.citySlug}/${city2.citySlug}`
    : '/time-difference';

  const severityLabels = {
    none: 'No Jet Lag',
    mild: 'Mild Jet Lag',
    moderate: 'Moderate Jet Lag',
    severe: 'Severe Jet Lag',
  };

  const faqs = [
    {
      question: `What is the jet lag from ${city1.name} to ${city2.name}?`,
      answer: `Flying from ${city1.name} to ${city2.name} covers roughly ${flightEstimate.distanceKm.toLocaleString()} km (${flightEstimate.distanceMiles.toLocaleString()} miles, about ${flightEstimate.estimatedFlightHours} hours) and crosses ${jetLagResult.timezoneCrossed} time zones. This typically results in ${severityLabels[jetLagResult.severity].toLowerCase()}, with an estimated recovery time of ${jetLagResult.recoveryDays} day${jetLagResult.recoveryDays !== 1 ? 's' : ''}.`,
    },
    {
      question: `How long does jet lag last when flying from ${city1.name} to ${city2.name}?`,
      answer: `Jet lag from ${city1.name} to ${city2.name} typically takes ${jetLagResult.recoveryDays} day${jetLagResult.recoveryDays !== 1 ? 's' : ''} to fully recover. ${flightEstimate.directionSummary}`,
    },
  ];

  const pageUrl = `${SITE_URL}/jet-lag/${city1.citySlug}/${city2.citySlug}`;
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Jet Lag Calculator', url: `${SITE_URL}/jet-lag-calculator` },
    { name: `${city1.name} to ${city2.name}`, url: pageUrl },
  ]);

  const faqSchema = generateFAQSchema(faqs);
  const articleSchema = generateArticleSchema(
    `Jet Lag Plan: ${city1.name} to ${city2.name}`,
    `Estimated flight duration (~${flightEstimate.estimatedFlightHours}h), distance, recovery timeline, and day-by-day circadian adjustment schedule for ${city1.name} to ${city2.name}.`,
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
            <Link href="/jet-lag-calculator" className="hover:text-foreground">
              Jet Lag Calculator
            </Link>
          </li>
          <li>/</li>
          <li className="text-foreground">
            {city1.name} to {city2.name}
          </li>
        </ol>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Plane className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Jet Lag: {city1.name} to {city2.name}
          </h1>
          <p className="text-lg text-muted-foreground">
            Estimated jet lag severity and recovery time for your flight
          </p>
        </div>

        {/* Route Info */}
        <div className="max-w-3xl mx-auto mb-8">
          <Card className="border-primary/50">
            <CardContent className="pt-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">From</div>
                  <div className="text-xl font-bold">{city1.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {getTimezoneAbbreviation(city1.timezone)} ({getTimezoneOffsetString(city1.timezone)})
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <ArrowRight className="h-8 w-8 text-primary rotate-0 md:rotate-0" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">To</div>
                  <div className="text-xl font-bold">{city2.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {getTimezoneAbbreviation(city2.timezone)} ({getTimezoneOffsetString(city2.timezone)})
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Jet Lag Result */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Jet Lag Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4">
                  {jetLagResult.severity === 'none' ? (
                    <CheckCircle className="h-12 w-12 text-green-500" />
                  ) : (
                    <AlertTriangle
                      className={`h-12 w-12 ${
                        jetLagResult.severity === 'mild'
                          ? 'text-yellow-500'
                          : jetLagResult.severity === 'moderate'
                          ? 'text-orange-500'
                          : 'text-red-500'
                      }`}
                    />
                  )}
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {severityLabels[jetLagResult.severity]}
                </h3>
                <p className="text-muted-foreground">
                  Crossing {jetLagResult.timezoneCrossed} time zones
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-2xl sm:text-3xl font-bold">{jetLagResult.timezoneCrossed}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Time Zones</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-2xl sm:text-3xl font-bold">{jetLagResult.recoveryDays}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Days to Recover</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-2xl sm:text-3xl font-bold">~{flightEstimate.estimatedFlightHours}h</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Est. Flight</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-2xl sm:text-3xl font-bold">{flightEstimate.distanceKm.toLocaleString()}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">km ({flightEstimate.distanceMiles.toLocaleString()} mi)</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground text-center">
                {flightEstimate.directionSummary}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 300x250 Travel Partner Rectangle */}
        <div className="max-w-3xl mx-auto mb-12">
          <AdRectangle300x250 startIndex={0} cityName={city2.name} />
        </div>

        {/* Day-by-Day Circadian Adjustment Plan */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Day-by-Day Circadian Adjustment Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2 pr-4 text-left font-medium">Stage</th>
                      <th className="py-2 px-4 text-left font-medium">Sleep Target</th>
                      <th className="py-2 px-4 text-left font-medium">Light Timing</th>
                      <th className="py-2 pl-4 text-left font-medium">Focus</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((step) => (
                      <tr key={step.dayLabel} className="border-b last:border-0 align-top">
                        <td className="py-3 pr-4 font-medium whitespace-nowrap">{step.dayLabel}</td>
                        <td className="py-3 px-4 text-muted-foreground">{step.sleepTarget}</td>
                        <td className="py-3 px-4 text-muted-foreground">{step.lightTiming}</td>
                        <td className="py-3 pl-4 text-muted-foreground">{step.focus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Note: Flight times are great-circle estimates and circadian steps are general planning guidance, not medical advice.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <div className="max-w-3xl mx-auto mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                Tips to Minimize Jet Lag
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {jetLagResult.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-xl font-bold mb-4">FAQ</h2>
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

        {/* Related Tools */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-xl font-bold mb-4">Related Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/arrival-time-calculator">
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Calculate Arrival Time
              </Button>
            </Link>
            <Link href={timeDiffLink}>
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Time Difference
              </Button>
            </Link>
          </div>
        </div>

        {/* Products */}
        <div className="max-w-3xl mx-auto">
          <JetLagAffiliates />
        </div>
      </div>
    </>
  );
}
