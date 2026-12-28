import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ClockGrid } from '@/components/live-clock';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { FlightsHotelsRow } from '@/components/affiliate-cards';
import { AdLeaderboard728x90, AdBanner728x150 } from '@/components/ad-units';
import {
  generateFAQSchema,
  generateBreadcrumbSchema,
} from '@/lib/seo-config';
import { getCitiesByIds } from '@/lib/timezone-data';
import {
  Clock,
  Timer,
  Calculator,
  CalendarDays,
  Plane,
  Users,
  Briefcase,
  SunDim,
  ArrowRight,
  MapPin,
  Globe,
  CloudSun,
} from 'lucide-react';

export const metadata: Metadata = {
  title: {
    absolute: 'TimePilot — World Clock, Time Zone Converter & Meeting Planner',
  },
  description:
    'Find the best time for global teams to meet, compare live world clocks, convert time zones with DST accuracy, and estimate jet lag across 58 cities.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'TimePilot — World Clock, Time Zone Converter & Meeting Planner',
    description:
      'Find the best time for global teams to meet, compare live world clocks, convert time zones with DST accuracy, and estimate jet lag across 58 cities.',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot — World Clock, Time Zone Converter & Meeting Planner',
    description:
      'Find the best time for global teams to meet, compare live world clocks, convert time zones with DST accuracy, and estimate jet lag across 58 cities.',
  },
};

const featuredTools = [
  {
    name: 'World Weather',
    href: '/weather',
    icon: CloudSun,
    description: 'Check current model conditions and seven-day forecasts for major cities.',
    shortDesc: 'Weather by city',
  },
  {
    name: 'World Clock',
    href: '/clock',
    icon: Clock,
    description: 'View current time in cities across the globe with real-time updates.',
    shortDesc: 'Current time worldwide',
  },
  {
    name: 'Time Converter',
    href: '/time-converter',
    icon: Timer,
    description: 'Convert time between any two time zones instantly.',
    shortDesc: 'Convert between zones',
  },
  {
    name: 'Time Difference',
    href: '/time-difference',
    icon: Calculator,
    description: 'Calculate the exact time difference between two cities.',
    shortDesc: 'Hours between cities',
  },
  {
    name: 'Meeting Planner',
    href: '/meeting-planner',
    icon: CalendarDays,
    description: 'Find overlapping meeting times across multiple time zones.',
    shortDesc: 'Schedule global meetings',
  },
  {
    name: 'Jet Lag Calculator',
    href: '/jet-lag-calculator',
    icon: Plane,
    description: 'Estimate jet lag severity and get recovery recommendations.',
    shortDesc: 'Beat jet lag',
  },
  {
    name: 'Arrival Time',
    href: '/arrival-time-calculator',
    icon: Plane,
    description: 'Calculate arrival times accounting for flight duration and time zones.',
    shortDesc: 'Flight arrival calculator',
  },
];

const popularSearches = [
  { name: 'Time in London', href: '/clock/london' },
  { name: 'Time in Dubai', href: '/clock/dubai' },
  { name: 'Time in Tokyo', href: '/clock/tokyo' },
  { name: 'Time in New York', href: '/clock/new-york' },
  { name: 'Time in Singapore', href: '/clock/singapore' },
  { name: 'Time in Sydney', href: '/clock/sydney' },
];

const quickComparisons = [
  { name: 'London vs New York', href: '/time-difference/london/new-york' },
  { name: 'Dubai vs Singapore', href: '/time-difference/dubai/singapore' },
  { name: 'Tokyo vs Los Angeles', href: '/time-difference/tokyo/los-angeles' },
  { name: 'Sydney vs London', href: '/time-difference/sydney/london' },
];

const remoteWorkFeatures = [
  {
    title: 'Team Time Planner',
    href: '/team-timezone-planner',
    icon: Users,
    description: 'Visualize your remote team\'s working hours across time zones.',
  },
  {
    title: 'Meeting Scheduler',
    href: '/meeting-planner',
    icon: CalendarDays,
    description: 'Find meeting times that work for everyone, everywhere.',
  },
  {
    title: 'Business Hours Checker',
    href: '/business-hours',
    icon: Briefcase,
    description: 'Check business hours in any country before making calls.',
  },
];

const faqs = [
  {
    question: 'What is the current time in London?',
    answer: 'The current time in London depends on whether Daylight Saving Time (British Summer Time) is in effect. London operates on GMT (UTC+0) during winter and BST (UTC+1) during summer. Use our live clock above to see the exact current time.',
  },
  {
    question: 'How many hours ahead is Dubai compared to NYC?',
    answer: 'Dubai is 9 hours ahead of New York. When it\'s 9 AM in New York, it\'s 6 PM in Dubai. Dubai operates on GST (UTC+4) while New York is on EST (UTC-5) or EDT (UTC-4) during daylight saving time.',
  },
  {
    question: 'How do I find overlapping meeting times for global teams?',
    answer: 'Use our Meeting Planner tool to add multiple cities and see overlapping working hours. The tool highlights the best times for meetings that fall within business hours for all participants.',
  },
  {
    question: 'What is jet lag and how can I minimize it?',
    answer: 'Jet lag occurs when your body\'s internal clock is disrupted by crossing time zones quickly. Use our Jet Lag Calculator to estimate recovery time and get personalized tips. Generally, adjust sleep before travel, stay hydrated, and get sunlight at your destination.',
  },
  {
    question: 'Which cities are in the most time zones?',
    answer: 'The world spans 24+ time zones from UTC-12 (Baker Island) to UTC+14 (Line Islands). Major financial centers like New York, London, Tokyo, Hong Kong, and Sydney represent key time zones for global business.',
  },
];

export default function HomePage() {
  const clockCities = getCitiesByIds([
    'london', 'dubai', 'new-york', 'tokyo', 'singapore', 'paris', 'sydney', 'los-angeles'
  ]);

  const faqSchema = generateFAQSchema(faqs);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://timepilots.netlify.app' },
  ]);

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 pointer-events-none" />
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Find the Best Time{' '}
              <span className="text-primary">for Everyone to Meet</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Compare every participant’s local day, protect sleep, score fair meeting windows,
              and share a calendar-ready plan for global teams.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/tools/meeting-time-calculator">
                  <Users className="mr-2 h-5 w-5" />
                  Find a Meeting Time
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/remote-work/meeting-rotation-planner">
                  <CalendarDays className="mr-2 h-5 w-5" />
                  Plan a Fair Rotation
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 728x90 Leaderboard below Hero */}
      <div className="container mx-auto px-4 pt-6 pb-2">
        <AdLeaderboard728x90 startIndex={0} />
      </div>

      <section className="container mx-auto px-4 py-12" aria-labelledby="scheduler-heading">
        <div className="mx-auto mb-8 max-w-3xl text-center">
          <h2 id="scheduler-heading" className="text-3xl font-bold">When should we meet?</h2>
          <p className="mt-3 text-muted-foreground">Add participant cities to get a date-aware recommendation based on business hours, sleep protection, and fairness.</p>
        </div>
        <SchedulingWorkbench compact purpose="homepage" />
        <div className="mt-5 text-center"><Link href="/tools/meeting-time-calculator" className="font-medium text-primary hover:underline">Open the complete meeting planner with ranked alternatives →</Link></div>
      </section>

      {/* Live Clocks Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Live World Clocks
          </h2>
          <p className="text-muted-foreground">
            Current local time in major cities around the world
          </p>
        </div>
        <ClockGrid cities={clockCities} columns={4} />
        <div className="text-center mt-6">
          <Button variant="outline" asChild>
            <Link href="/clock">
              View All Cities
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Popular Searches Section */}
      <section className="bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <h2 className="text-xl font-semibold mb-6 text-center">
            Popular Searches
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {popularSearches.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background border hover:border-primary hover:bg-primary/5 transition-colors text-sm"
              >
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {item.name}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {quickComparisons.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background border hover:border-primary hover:bg-primary/5 transition-colors text-sm"
              >
                <Calculator className="h-4 w-4 text-muted-foreground" />
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 728x150 Feature Banner mid-page */}
      <div className="container mx-auto px-4 pt-12 pb-2">
        <AdBanner728x150 startIndex={2} />
      </div>

      {/* Featured Tools */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Powerful Time Tools
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to manage time across timezones, from simple clocks to
            advanced planning tools.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTools.map((tool) => (
            <Link key={tool.href} href={tool.href} className="group">
              <Card className="h-full transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <tool.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="flex items-center gap-2">
                    {tool.name}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </CardTitle>
                  <CardDescription>{tool.shortDesc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {tool.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Remote Work Section */}
      <section className="bg-muted/30">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">
              Built for Remote Teams
            </h2>
            <p className="text-muted-foreground">
              Working across timezones? Our tools help you coordinate with colleagues
              around the world.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {remoteWorkFeatures.map((feature) => (
              <Link key={feature.href} href={feature.href}>
                <Card className="h-full hover:border-primary/50 hover:shadow-lg transition-all">
                  <CardHeader>
                    <feature.icon className="h-8 w-8 text-primary mb-2" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Travel Planning Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Travel Planning Made Easy
          </h2>
          <p className="text-muted-foreground">
            Plan your trips with confidence using our arrival time calculator and jet lag tools.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5 text-primary" />
                Jet Lag Calculator
              </CardTitle>
              <CardDescription>
                Beat jet lag before it beats you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Calculate expected jet lag severity and get personalized recovery tips
                for flights between any two cities.
              </p>
              <Button asChild>
                <Link href="/jet-lag-calculator">Calculate Jet Lag</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Arrival Time Calculator
              </CardTitle>
              <CardDescription>
                Know exactly when you&apos;ll arrive
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Enter your departure city, destination, and flight duration to calculate
                arrival times accounting for time zone changes.
              </p>
              <Button asChild>
                <Link href="/arrival-time-calculator">Calculate Arrival</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Travel Links */}
        <div className="mt-12">
          <FlightsHotelsRow />
        </div>
      </section>

      {/* Daylight Saving Section */}
      <section className="bg-muted/30">
        <div className="container mx-auto px-4 py-16">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <SunDim className="h-16 w-16 text-primary mb-4" />
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                Daylight Saving Time Checker
              </h2>
              <p className="text-muted-foreground mb-6">
                Stay informed about DST transitions around the world. Different countries
                change clocks at different times, which can affect scheduling and meetings.
              </p>
              <Button asChild>
                <Link href="/daylight-saving-time">Check DST Dates</Link>
              </Button>
            </div>
            <div className="flex-1 bg-background p-6 rounded-lg border">
              <h3 className="font-semibold mb-3">Upcoming DST Changes</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Track when countries switch between standard time and daylight saving time.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  EU: Last Sunday in March (spring forward)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  US: Second Sunday in March (spring forward)
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                  AU: First Sunday in October (spring forward)
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground">
              Common questions about time zones, travel, and global scheduling
            </p>
          </div>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-card border rounded-lg p-6">
                <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 border-t">
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Ready to Master Global Time?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Join thousands of travelers and remote teams who trust TimePilot for
            accurate global time information.
          </p>
          <Button size="lg" asChild>
            <Link href="/clock">
              Start Using TimePilot
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
