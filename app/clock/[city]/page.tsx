import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  cities,
  getCityBySlug,
  getRelatedCities,
  City,
} from '@/lib/timezone-data';
import {
  formatShortDate,
  getTimezoneAbbreviation,
  getUTCOffsetString,
  getTimezoneOffset,
  observesDST,
  getSunriseSunset,
  isDSTActive,
  getTimeDifference,
  getNextTimezoneTransition,
} from '@/lib/timezone-utils';
import { LiveClock } from '@/components/live-clock';
import { CityTravelAffiliates, JetLagAffiliates } from '@/components/affiliate-cards';
import { WeatherCard } from '@/components/weather-card';
import { CityTimeInsights } from '@/components/city-time-insights';
import { cityEditorial } from '@/lib/city-content';
import { CitySchedulingSuite } from '@/components/city-scheduling-suite';
import { PublicHolidays } from '@/components/public-holidays';
import { getCountryInfo } from '@/lib/country-info';
import {
  isTier1TimeDiffPair,
  isTier1JetLagPair,
  isTier1MeetingPair,
} from '@/lib/indexing-config';
import {
  generateCityMetadata,
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateCitySchema,
  generateArticleSchema,
  SITE_URL,
} from '@/lib/seo-config';
import {
  MapPin,
  Clock,
  Globe,
  Sun,
  Moon,
  Building,
  Plane,
  ArrowRight,
  Users,
  UsersRound,
  Languages,
  Phone,
  DollarSign,
} from 'lucide-react';

interface Props {
  params: Promise<{ city: string }>;
}

export async function generateStaticParams() {
  return cities.map((city) => ({
    city: city.citySlug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const city = getCityBySlug(resolvedParams.city);
  if (!city) return {};
  return generateCityMetadata(city);
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-lg bg-muted/50">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="font-semibold mt-1">{value}</div>
    </div>
  );
}

export default async function CityTimePage({ params }: Props) {
  const resolvedParams = await params;
  const city = getCityBySlug(resolvedParams.city);

  if (!city) {
    notFound();
  }

  const relatedCities = getRelatedCities(city, 4);
  const timezoneAbbr = getTimezoneAbbreviation(city.timezone);
  const utcOffsetStr = getUTCOffsetString(getTimezoneOffset(city.timezone));
  const now = new Date();
  const { sunrise, sunset } = getSunriseSunset(city.latitude, city.longitude, now, city.timezone);
  const isDST = isDSTActive(city);
  const cityObservesDST = observesDST(city.timezone);
  const nextTransition = getNextTimezoneTransition(city.timezone);
  const referenceCity = city.citySlug === 'london' ? 'new-york' : 'london';
  const referenceName = referenceCity === 'london' ? 'London' : 'New York';
  const secondaryCity = city.citySlug === 'new-york' ? 'tokyo' : 'new-york';
  const secondaryName = secondaryCity === 'tokyo' ? 'Tokyo' : 'New York';
  const refTimeDiffHref = isTier1TimeDiffPair(city.citySlug, referenceCity)
    ? `/time-difference/${city.citySlug}/${referenceCity}`
    : '/time-difference';
  const secTimeDiffHref = isTier1TimeDiffPair(city.citySlug, secondaryCity)
    ? `/time-difference/${city.citySlug}/${secondaryCity}`
    : '/time-difference';
  const jetLagHref = isTier1JetLagPair(city.citySlug, referenceCity)
    ? `/jet-lag/${city.citySlug}/${referenceCity}`
    : '/jet-lag-calculator';
  const meetingHref = isTier1MeetingPair(city.citySlug, referenceCity)
    ? `/meeting-planner/${city.citySlug}/${referenceCity}`
    : '/meeting-planner';
  const countryDetails = getCountryInfo(city.country);

  const faqs = [
    {
      question: `What time is it in ${city.name} right now?`,
      answer: `The current local time in ${city.name}, ${city.country} is displayed above with live updates. ${city.name} operates in the ${city.timezone} timezone (${timezoneAbbr}), which is ${utcOffsetStr}.`,
    },
    {
      question: `What timezone is ${city.name} in?`,
      answer: `${city.name} is in the ${timezoneAbbr} timezone (${city.timezone}). Its current UTC offset is ${utcOffsetStr}${cityObservesDST ? ', and the offset changes seasonally for daylight saving time.' : '.'}`,
    },
    {
      question: `Is ${city.name} currently observing daylight saving time?`,
      answer: isDST
        ? `Yes, ${city.name} is currently observing daylight saving time.`
        : `No, ${city.name} is not currently observing daylight saving time${cityObservesDST ? ', although its offset changes seasonally.' : '.'}`,
    },
    {
      question: `What are the business hours in ${city.name}?`,
      answer: `Typical business hours in ${city.name} are ${city.businessHoursStart} to ${city.businessHoursEnd} local time. This aligns with the standard working schedule in ${city.region}, ${city.country}.`,
    },
  ];

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'World Clock', url: `${SITE_URL}/clock` },
    { name: city.name, url: `${SITE_URL}/clock/${city.citySlug}` },
  ]);

  const faqSchema = generateFAQSchema(faqs);
  const citySchema = generateCitySchema(city);
  const articleSchema = generateArticleSchema(
    `Current time and scheduling guide for ${city.name}`,
    `Current time, timezone rules, business hours, weather, holidays, travel context, and meeting planning for ${city.name}.`,
    '2026-07-20',
    '2026-12-27',
    `${SITE_URL}/clock/${city.citySlug}`
  );

  return (
    <>
      {/* Structured Data */}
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(citySchema) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      {/* Breadcrumb */}
      <nav className="container mx-auto px-4 py-4">
        <ol className="flex items-center gap-2 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/clock" className="hover:text-foreground">
              World Clock
            </Link>
          </li>
          <li>/</li>
          <li className="text-foreground">{city.name}</li>
        </ol>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-8 mb-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 flex items-center justify-center gap-3">
              <MapPin className="h-10 w-10 text-primary" />
              Current Time in {city.name}
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Local time, timezone, and travel information for {city.name}, {city.country}
            </p>

            {/* Main Clock Display */}
            <div className="bg-background rounded-xl p-8 shadow-lg inline-block">
              <LiveClock city={city} size="lg" showDate showTimezone />
              <div className="mt-4 text-sm text-muted-foreground">
                {formatShortDate(now, city.timezone)}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 max-w-3xl mx-auto">
              <div className="bg-background rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Timezone</div>
                <div className="font-semibold">{timezoneAbbr}</div>
              </div>
              <div className="bg-background rounded-lg p-4">
                <div className="text-sm text-muted-foreground">UTC Offset</div>
                <div className="font-semibold">{utcOffsetStr}</div>
              </div>
              <div className="bg-background rounded-lg p-4">
                <div className="text-sm text-muted-foreground">DST</div>
                <div className="font-semibold">{isDST ? 'Active' : 'Not Active'}</div>
              </div>
              <div className="bg-background rounded-lg p-4">
                <div className="text-sm text-muted-foreground">Country</div>
                <div className="font-semibold">{city.country}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - City Info */}
          <div className="lg:col-span-2 space-y-8">
            <WeatherCard city={city.name} citySlug={city.citySlug} latitude={city.latitude} longitude={city.longitude} timezone={city.timezone} />
            <CityTimeInsights city={city} />
            <CitySchedulingSuite city={city} />
            <PublicHolidays country={city.country} countryCode={countryDetails.code} />
            {cityEditorial[city.citySlug] && <section className="rounded-lg border p-5"><h2 className="text-xl font-bold mb-2">Understanding {city.name} time</h2><p className="text-muted-foreground">{cityEditorial[city.citySlug]}</p></section>}
            {/* Time Zone Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Globe className="h-6 w-6 text-primary" />
                Timezone Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard label="Timezone" value={city.timezone} />
                <StatCard label="Abbreviation" value={timezoneAbbr} />
                <StatCard label="UTC Offset" value={utcOffsetStr} />
                <StatCard
                  label="Daylight Saving"
                  value={cityObservesDST ? (isDST ? 'Active now' : 'Observed seasonally') : 'Not observed'}
                />
                {nextTransition && <StatCard label="Next offset change" value={`${formatShortDate(nextTransition.at, city.timezone)} (${getUTCOffsetString(nextTransition.fromOffset)} → ${getUTCOffsetString(nextTransition.toOffset)})`} />}
                {city.dstStart && (
                  <StatCard label="DST Start" value={city.dstStart} />
                )}
                {city.dstEnd && (
                  <StatCard label="DST End" value={city.dstEnd} />
                )}
              </div>
            </section>

            {/* Local Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Building className="h-6 w-6 text-primary" />
                Local Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard label="Region" value={city.region} />
                <StatCard label="Population" value={city.population.toLocaleString()} />
                <StatCard label="Business Hours" value={`${city.businessHoursStart} - ${city.businessHoursEnd}`} />
                <StatCard label="Typical Workweek" value={countryDetails.workweek} />
                <StatCard label="Weekend" value={countryDetails.weekend} />
                <StatCard
                  label="Sunrise / Sunset"
                  value={`${sunrise} / ${sunset}`}
                />
              </div>
            </section>

            {/* Travel Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Plane className="h-6 w-6 text-primary" />
                Travel Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatCard
                  label="Airports"
                  value={city.airports.join(', ')}
                />
                <StatCard label="Currency" value={city.currency} />
                <StatCard label="Language(s)" value={city.language} />
                <StatCard label="Calling Code" value={city.callingCode} />
              </div>
              <div className="mt-4 rounded-lg bg-muted/50 p-4"><h3 className="font-semibold">Travel time tip</h3><p className="text-sm text-muted-foreground mt-1">{countryDetails.travelTip}</p></div>
            </section>

            {/* Related Tools */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Plan with {city.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  href={refTimeDiffHref}
                  className="p-4 rounded-lg border hover:border-primary transition-colors group"
                >
                  <div className="font-medium flex items-center gap-2">
                    Time Difference with {referenceName}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {getTimeDifference(city, cities.find(c => c.id === referenceCity)!)} hours difference
                  </div>
                </Link>
                <Link
                  href={secTimeDiffHref}
                  className="p-4 rounded-lg border hover:border-primary transition-colors group"
                >
                  <div className="font-medium flex items-center gap-2">
                    Time Difference with {secondaryName}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {(() => {
                      const diff = getTimeDifference(city, cities.find(c => c.id === secondaryCity)!);
                      return `${Number(Math.abs(diff).toFixed(2))} hours difference`;
                    })()}
                  </div>
                </Link>
                <Link
                  href={jetLagHref}
                  className="p-4 rounded-lg border hover:border-primary transition-colors group"
                >
                  <div className="font-medium flex items-center gap-2">
                    Jet Lag Calculator
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Calculate jet lag from {referenceName}
                  </div>
                </Link>
                <Link
                  href={meetingHref}
                  className="p-4 rounded-lg border hover:border-primary transition-colors group"
                >
                  <div className="font-medium flex items-center gap-2">
                    Meeting Planner
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Schedule with {referenceName}
                  </div>
                </Link>
              </div>
            </section>

            {/* FAQ Section */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div key={index} className="p-4 rounded-lg bg-muted/50">
                    <h3 className="font-semibold mb-2">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
            <section className="text-sm text-muted-foreground border-t pt-5"><p>Timezone calculations use the IANA identifier <code>{city.timezone}</code> at the relevant instant. <Link href="/methodology" className="text-primary hover:underline">Read the methodology</Link> or <Link href="/corrections" className="text-primary hover:underline">report a correction</Link>.</p></section>
          </div>

          {/* Right Column - Related & Travel */}
          <div className="space-y-8">
            {/* Related Cities */}
            <section>
              <h3 className="text-xl font-bold mb-4">Related Cities</h3>
              <div className="space-y-3">
                {relatedCities.map((relatedCity) => (
                  <Link
                    key={relatedCity.id}
                    href={`/clock/${relatedCity.citySlug}`}
                    className="flex items-center gap-3 p-3 rounded-lg border hover:border-primary transition-colors"
                  >
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{relatedCity.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {getUTCOffsetString(getTimezoneOffset(relatedCity.timezone))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Travel Affiliates */}
            <section>
              <CityTravelAffiliates cityName={city.name} />
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
