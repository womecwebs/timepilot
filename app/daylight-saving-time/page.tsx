import { Metadata } from 'next';
import Link from 'next/link';
import { cities } from '@/lib/timezone-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  SunDim,
  ArrowRight,
  ArrowLeft,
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
  },
  {
    region: 'European Union & UK',
    start: 'Last Sunday in March',
    end: 'Last Sunday in October',
    countries: ['United Kingdom', 'France', 'Germany', 'Spain', 'Italy', 'Netherlands'],
    cities: ['london', 'paris', 'berlin', 'madrid', 'rome', 'amsterdam'],
  },
  {
    region: 'Australia (Most States)',
    start: 'First Sunday in October',
    end: 'First Sunday in April',
    countries: ['Australia'],
    cities: ['sydney', 'melbourne'],
  },
  {
    region: 'Israel',
    start: 'Friday before last Sunday in March',
    end: 'Last Sunday in October',
    countries: ['Israel'],
    cities: ['tel-aviv'],
  },
  {
    region: 'Egypt',
    start: 'Last Friday in April',
    end: 'Last Thursday in October',
    countries: ['Egypt'],
    cities: ['cairo'],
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
        <div className="space-y-6">
          <DstCountdownStrip />

          {/* Regional Schedules inside monochrome hairline grid */}
          <div className="rounded-none border border-white/15 bg-neutral-950 text-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 bg-neutral-900/60 px-4 py-2.5">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
                <Globe className="h-3.5 w-3.5 text-neutral-400" />
                DST Schedules by Region
              </h2>
              <span className="font-mono text-[11px] text-neutral-500">5 rules</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/10">
              {dstSchedules.map((schedule) => (
                <div key={schedule.region} className="bg-neutral-950 p-4 space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{schedule.region}</h3>
                    <p className="text-[11px] text-neutral-500">{schedule.countries.join(', ')}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border border-emerald-500/25 bg-emerald-500/10 p-2.5">
                      <div className="text-[10px] uppercase text-emerald-300/80">Spring Forward</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">{schedule.start}</div>
                      <div className="mt-1 flex items-center text-[10px] font-mono text-emerald-300">
                        <ArrowRight className="mr-1 h-3 w-3" />
                        +1 hour
                      </div>
                    </div>
                    <div className="border border-amber-500/25 bg-amber-500/10 p-2.5">
                      <div className="text-[10px] uppercase text-amber-300/80">Fall Back</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">{schedule.end}</div>
                      <div className="mt-1 flex items-center text-[10px] font-mono text-amber-300">
                        <ArrowLeft className="mr-1 h-3 w-3" />
                        -1 hour
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {schedule.cities.map((cityId) => {
                      const city = cities.find((c) => c.id === cityId);
                      if (!city) return null;
                      return (
                        <Link
                          key={city.id}
                          href={`/clock/${city.citySlug}`}
                          className="border border-white/15 bg-neutral-900 px-2 py-0.5 text-[10px] text-neutral-300 hover:border-white/40 hover:text-white"
                        >
                          {city.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <AdBanner320x100 startIndex={1} />

          {/* No DST Countries inside monochrome hairline grid */}
          <div className="rounded-none border border-white/15 bg-neutral-950 text-white overflow-hidden">
            <div className="border-b border-white/10 bg-neutral-900/60 px-4 py-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Regions Without DST
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10">
              {noDSTCountries.map((group) => (
                <div key={group.region} className="bg-neutral-950 p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-white">{group.region}</h3>
                  <p className="text-[11px] text-neutral-400">{group.countries.join(', ')}</p>
                  <div className="flex flex-wrap gap-1">
                    {group.cities.map((cityId) => {
                      const city = cities.find((c) => c.id === cityId);
                      if (!city) return null;
                      return (
                        <Link
                          key={city.id}
                          href={`/clock/${city.citySlug}`}
                          className="border border-white/15 bg-neutral-900 px-2 py-0.5 text-[10px] text-neutral-300 hover:border-white/40 hover:text-white"
                        >
                          {city.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FocusToolShell>
    </main>
  );
}
