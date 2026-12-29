import { Metadata } from 'next';
import Link from 'next/link';
import { cities, City } from '@/lib/timezone-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  SunDim,
  ArrowRight,
  ArrowLeft,
  Clock,
  Globe,
  Info,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { DstCountdownStrip } from '@/components/tool-upgrades/dst-countdown-strip';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';

export const metadata: Metadata = {
  title: 'Daylight Saving Time Checker',
  description:
    'Check when Daylight Saving Time starts and ends in countries around the world. Never miss a DST transition again.',
};

const dstSchedules = [
  {
    region: 'United States & Canada',
    start: 'Second Sunday in March',
    end: 'First Sunday in November',
    countries: ['United States', 'Canada'],
    cities: ['new-york', 'los-angeles', 'toronto', 'vancouver'],
    direction: 'forward',
  },
  {
    region: 'European Union & UK',
    start: 'Last Sunday in March',
    end: 'Last Sunday in October',
    countries: ['United Kingdom', 'France', 'Germany', 'Spain', 'Italy', 'Netherlands'],
    cities: ['london', 'paris', 'berlin', 'madrid', 'rome', 'amsterdam'],
    direction: 'forward',
  },
  {
    region: 'Australia (Most States)',
    start: 'First Sunday in October',
    end: 'First Sunday in April',
    countries: ['Australia'],
    cities: ['sydney', 'melbourne'],
    direction: 'forward',
  },
  {
    region: 'Israel',
    start: 'Friday before last Sunday in March',
    end: 'Last Sunday in October',
    countries: ['Israel'],
    cities: ['tel-aviv'],
    direction: 'forward',
  },
  {
    region: 'Egypt',
    start: 'Last Friday in April',
    end: 'Last Thursday in October',
    countries: ['Egypt'],
    cities: ['cairo'],
    direction: 'forward',
  },
];

const noDSTCountries = [
  { region: 'Asia (Most)', countries: ['Japan', 'China', 'India', 'Singapore'], cities: ['tokyo', 'shanghai', 'mumbai', 'singapore'] },
  { region: 'Middle East', countries: ['UAE', 'Qatar', 'Saudi Arabia'], cities: ['dubai', 'doha'] },
  { region: 'Sub-Saharan Africa', countries: ['South Africa', 'Kenya', 'Nigeria'], cities: ['johannesburg', 'nairobi', 'lagos'] },
];

export default function DaylightSavingTimePage() {
  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Daylight Saving Time Checker"
        description="Track global DST start and end dates, live countdowns to the next 4 clock changes, and countries that never change clocks."
        url={canonicalUrl('/daylight-saving-time')}
        featureList={[
          'Live countdown to next 4 global clock changes',
          'Multi-year 2026–2028 DST lookup',
          'Country DST status filter',
          'Link to interactive DST Mismatch Radar',
        ]}
      />
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <SunDim className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Daylight Saving Time Checker
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Find out when clocks change around the world. Different countries switch at
          different times, which can affect scheduling and meeting times.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={4} />}
        sidebar={<AdSkyscraper300x600 startIndex={4} />}
        belowFold={
          <div className="max-w-4xl space-y-6 pt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  About Daylight Saving Time
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  <strong>What is DST?</strong> Daylight Saving Time is the practice of
                  setting clocks forward by one hour during the warmer months to extend
                  evening daylight.
                </p>
                <p>
                  <strong>Why it matters:</strong> When scheduling meetings or calls with
                  international contacts, be aware that time differences may temporarily
                  change by an hour when one location observes DST but another does not.
                </p>
                <p>
                  <strong>Common confusion:</strong> The US and Europe change dates at
                  different times, meaning for about 3 weeks in spring and fall, the time
                  difference between US and European cities is off by 1 hour from normal.
                </p>
                <p>
                  <strong>Example:</strong> Normally, London is 5 hours ahead of New York.
                  But during the DST transition period, it may temporarily be 4 or 6 hours
                  due to the different change dates.
                </p>
              </CardContent>
            </Card>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="daylight-saving-time" />}
      >
      <div className="max-w-4xl mx-auto">
        <DstCountdownStrip />
      </div>

      <div className="max-w-4xl mx-auto mb-10 rounded-lg border border-amber-500/30 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold">Track exact mismatch weeks &amp; recurring calls</div>
          <p className="text-xs text-muted-foreground">
            Open the interactive DST Mismatch Radar for a 12-month divergence bar, regional countdowns, and .ics calendar reminders.
          </p>
        </div>
        <Link
          href="/tools/dst-mismatch-radar"
          className="inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          Open DST Mismatch Radar →
        </Link>
      </div>

      {/* DST Regions */}
      <div className="max-w-4xl mx-auto mb-12">
        <h2 className="text-2xl font-bold mb-6">DST Schedules by Region</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {dstSchedules.map((schedule) => (
            <Card key={schedule.region}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  {schedule.region}
                </CardTitle>
                <CardDescription>
                  {schedule.countries.join(', ')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                    <div className="text-xs text-muted-foreground mb-1">Spring Forward</div>
                    <div className="font-semibold">{schedule.start}</div>
                    <div className="flex items-center text-xs text-green-600 mt-1">
                      <ArrowRight className="h-3 w-3 mr-1" />
                      Clocks +1 hour
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30">
                    <div className="text-xs text-muted-foreground mb-1">Fall Back</div>
                    <div className="font-semibold">{schedule.end}</div>
                    <div className="flex items-center text-xs text-orange-600 mt-1">
                      <ArrowLeft className="h-3 w-3 mr-1" />
                      Clocks -1 hour
                    </div>
                  </div>
                </div>

                {/* Cities */}
                <div className="flex flex-wrap gap-2">
                  {schedule.cities.map((cityId) => {
                    const city = cities.find((c) => c.id === cityId);
                    if (!city) return null;
                    return (
                      <Link
                        key={city.id}
                        href={`/clock/${city.citySlug}`}
                        className="text-xs hover:underline"
                      >
                        <Badge variant="outline">{city.name}</Badge>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <AdBanner320x100 startIndex={1} className="my-10" />

      {/* No DST Countries */}
      <div className="max-w-4xl mx-auto mb-12">
        <h2 className="text-2xl font-bold mb-6">Countries Without DST</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {noDSTCountries.map((group) => (
            <Card key={group.region}>
              <CardHeader>
                <CardTitle>{group.region}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {group.countries.join(', ')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.cities.map((cityId) => {
                    const city = cities.find((c) => c.id === cityId);
                    if (!city) return null;
                    return (
                      <Link
                        key={city.id}
                        href={`/clock/${city.citySlug}`}
                        className="text-xs"
                      >
                        <Badge variant="secondary">{city.name}</Badge>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      </FocusToolShell>
    </main>
  );
}
