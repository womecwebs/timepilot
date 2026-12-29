'use client';

import { useEffect, useState } from 'react';
import { CitySearch } from '@/components/city-search';
import { cities, City } from '@/lib/timezone-data';
import {
  formatShortTime,
  formatShortDate,
  getTimezoneAbbreviation,
  getTimezoneOffset,
  getTimezoneOffsetString,
  zonedDateTimeToUtc,
  analyzeZonedDateTime,
  getNextTimezoneTransition,
  getSunriseSunset,
  calculateWorkingHoursOverlap,
  findBestMeetingTimes,
} from '@/lib/timezone-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import {
  Timer,
  ArrowRightLeft,
  Clock,
  Globe,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { WeatherCard } from '@/components/weather-card';
import { PublicHolidays } from '@/components/public-holidays';
import { getCountryInfo } from '@/lib/country-info';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';

export default function TimeConverterPage() {
  const [sourceCity, setSourceCity] = useState<City | null>(null);
  const [targetCity, setTargetCity] = useState<City | null>(null);
  const [hours, setHours] = useState('12');
  const [minutes, setMinutes] = useState('00');
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [format24h, setFormat24h] = useState(false);
  const [timeWarning, setTimeWarning] = useState<string | null>(null);
  const [convertedTime, setConvertedTime] = useState<{
    sourceTime: Date;
    targetTime: Date;
    timeDiff: number;
    dayChange: number;
  } | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const from = cities.find(city => city.citySlug === query.get('from'));
    const to = cities.find(city => city.citySlug === query.get('to'));
    if (from) setSourceCity(from);
    if (to) setTargetCity(to);
    if (/^\d{4}-\d{2}-\d{2}$/.test(query.get('date') || '')) setDate(query.get('date')!);
  }, []);

  const handleConvert = () => {
    if (!sourceCity || !targetCity) return;

    const hour24 = period === 'PM' && parseInt(hours) !== 12
      ? parseInt(hours) + 12
      : period === 'AM' && parseInt(hours) === 12
      ? 0
      : parseInt(hours);

    const [year, month, day] = date.split('-').map(Number);
    const analysis = analyzeZonedDateTime({ year, month, day, hour: hour24, minute: parseInt(minutes) }, sourceCity.timezone);
    if (analysis.status === 'nonexistent') {
      setConvertedTime(null);
      setTimeWarning('This local time does not exist because the clock moves forward. Choose a later time.');
      trackEvent('converter_invalid_dst_gap', { timezone: sourceCity.timezone });
      return;
    }
    setTimeWarning(analysis.status === 'ambiguous' ? 'This local time occurs twice when clocks move back. The earlier occurrence is shown.' : null);
    const sourceTime = analysis.instants[0] || zonedDateTimeToUtc({
      year, month, day,
      hour: hour24, minute: parseInt(minutes),
    }, sourceCity.timezone);
    const targetTime = sourceTime;
    const timeDiff = getTimezoneOffset(targetCity.timezone, sourceTime)
      - getTimezoneOffset(sourceCity.timezone, sourceTime);
    const calendarKey = (timezone: string) => {
      const values = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone, year: 'numeric', month: 'numeric', day: 'numeric',
      }).formatToParts(sourceTime);
      const value = (type: Intl.DateTimeFormatPartTypes) =>
        Number(values.find(item => item.type === type)?.value);
      return Date.UTC(value('year'), value('month') - 1, value('day'));
    };
    const dayChange = Math.round(
      (calendarKey(targetCity.timezone) - calendarKey(sourceCity.timezone)) / 86_400_000
    );

    setConvertedTime({
      sourceTime,
      targetTime,
      timeDiff,
      dayChange,
    });
    const query = new URLSearchParams({ from: sourceCity.citySlug, to: targetCity.citySlug, date });
    window.history.replaceState(null, '', `/time-converter?${query}`);
    trackEvent('converter_complete', { from: sourceCity.citySlug, to: targetCity.citySlug, date });
  };

  const swapCities = () => {
    const temp = sourceCity;
    setSourceCity(targetCity);
    setTargetCity(temp);
    trackEvent('converter_swap');
  };

  const shareResult = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: 'TimePilot conversion', url });
    else await navigator.clipboard.writeText(url);
    trackEvent('converter_share');
  };

  const copyResult = async () => {
    if (!convertedTime || !sourceCity || !targetCity) return;
    await navigator.clipboard.writeText(`${date} ${hours}:${minutes} ${period} in ${sourceCity.name} = ${formatShortTime(convertedTime.targetTime, targetCity.timezone, format24h)} in ${targetCity.name}`);
    trackEvent('converter_copy');
  };

  return (
    <main className="w-full">
      {/* Header */}
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <Timer className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Time Zone Converter
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Convert time between any two time zones. Enter a time in one city and see
          the equivalent time in another city instantly.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={0} />}
        sidebar={<AdSkyscraper300x600 startIndex={0} />}
        belowFold={
          <div className="max-w-3xl space-y-12 pt-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Popular Conversions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { source: 'london', target: 'new-york' },
                  { source: 'dubai', target: 'singapore' },
                  { source: 'tokyo', target: 'los-angeles' },
                  { source: 'sydney', target: 'london' },
                ].map((pair) => {
                  const source = cities.find((c) => c.id === pair.source);
                  const target = cities.find((c) => c.id === pair.target);
                  if (!source || !target) return null;
                  return (
                    <Link
                      key={`${pair.source}-${pair.target}`}
                      href={`/time-difference/${source.citySlug}/${target.citySlug}`}
                      className="flex items-center justify-between p-4 rounded-lg border hover:border-primary transition-colors"
                    >
                      <span className="font-medium">
                        {source.name} to {target.name}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <AdBanner320x100 startIndex={3} />

            <div>
              <h2 className="text-xl font-bold mb-4">How to Use</h2>
              <div className="space-y-4">
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">1</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Select Source City</h3>
                    <p className="text-sm text-muted-foreground">
                      Choose the city where the time you want to convert from is located.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">2</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Select Target City</h3>
                    <p className="text-sm text-muted-foreground">
                      Choose the city where you want to see the converted time.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">3</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Enter Time</h3>
                    <p className="text-sm text-muted-foreground">
                      Input the time in the source timezone using the hour, minute, and AM/PM selectors.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">4</span>
                  </div>
                  <div>
                    <h3 className="font-medium">Get Result</h3>
                    <p className="text-sm text-muted-foreground">
                      Click convert to see the equivalent time in the target timezone, including time difference and any day change.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <section className="prose prose-neutral dark:prose-invert">
              <h2>Accurate date-aware time conversion</h2>
              <p>TimePilot uses IANA timezone rules for the selected date. City abbreviations such as CST can be ambiguous, while fixed UTC offsets do not account for seasonal clock changes. Selecting cities and a date lets the converter apply the relevant local rule.</p>
              <h2>What happens during daylight-saving changes?</h2>
              <p>When clocks move forward, a range of local times may not exist. When clocks move back, one local time can occur twice. The converter detects these cases and explains the assumption instead of silently applying a permanent offset.</p>
              <h2>Privacy</h2>
              <p>Conversions run in your browser. Shareable URLs contain only the selected city slugs and date; no account or personal itinerary is required.</p>
              <h2>Common timezone mistakes</h2>
              <ul><li>Using an abbreviation such as IST or CST without a city.</li><li>Applying today’s UTC offset to a future date.</li><li>Forgetting that a destination may already be on the next or previous calendar day.</li><li>Assuming all countries use a Monday–Friday workweek or change clocks together.</li></ul>
              <h2>Continue planning</h2>
              <p><Link href="/meeting-planner">Find a meeting time</Link>, compare <Link href="/business-hours">global business hours</Link>, or read <Link href="/guides/utc-vs-gmt">UTC vs GMT</Link>.</p>
            </section>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="time-converter" />}
      >

      {/* Converter Card */}
      <Card className="max-w-3xl mx-auto mb-12">
        <CardHeader>
          <CardTitle>Convert Time</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Source City */}
          <div className="space-y-2">
            <label className="text-sm font-medium">From City</label>
            <CitySearch
              placeholder="Select source city..."
              redirectOnClick={false}
              onSelect={setSourceCity}
              className="w-full"
            />
            {sourceCity && (
              <div className="text-sm text-muted-foreground">
                {sourceCity.name}, {sourceCity.country} - {getTimezoneAbbreviation(sourceCity.timezone)}
                {' '}
                ({getTimezoneOffsetString(sourceCity.timezone)})
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={swapCities}
              disabled={!sourceCity && !targetCity}
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* Target City */}
          <div className="space-y-2">
            <label className="text-sm font-medium">To City</label>
            <CitySearch
              placeholder="Select target city..."
              redirectOnClick={false}
              onSelect={setTargetCity}
              className="w-full"
            />
            {targetCity && (
              <div className="text-sm text-muted-foreground">
                {targetCity.name}, {targetCity.country} - {getTimezoneAbbreviation(targetCity.timezone)}
                {' '}
                ({getTimezoneOffsetString(targetCity.timezone)})
              </div>
            )}
          </div>

          {/* Time Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="conversion-date">Date and time in the source city</label>
            <input id="conversion-date" type="date" value={date} onChange={event => setDate(event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <div className="flex gap-2 flex-wrap">
              <Select value={hours} onValueChange={setHours}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                    <SelectItem key={h} value={h.toString()}>
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={minutes} onValueChange={setMinutes}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['00', '15', '30', '45'].map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={period} onValueChange={(v) => setPeriod(v as 'AM' | 'PM')}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AM">AM</SelectItem>
                  <SelectItem value="PM">PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {timeWarning && <p className="text-sm text-orange-700 dark:text-orange-300" role="alert">{timeWarning}</p>}
          </div>

          {/* Convert Button */}
          <Button
            onClick={handleConvert}
            disabled={!sourceCity || !targetCity}
            className="w-full"
          >
            <Timer className="mr-2 h-4 w-4" />
            Convert Time
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      {convertedTime && sourceCity && targetCity && (
        <div className="max-w-5xl mx-auto mb-12">
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle>Conversion Result</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                {/* Source Time */}
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-sm text-muted-foreground mb-2">
                    {sourceCity.name}
                  </div>
                  <div className="text-3xl font-bold font-mono">
                    {hours}:{minutes} {period}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {getTimezoneAbbreviation(sourceCity.timezone)}
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex justify-center">
                  <ArrowRightLeft className="h-8 w-8 text-primary" />
                </div>

                {/* Target Time */}
                <div className="text-center p-4 rounded-lg bg-primary/10 border border-primary/30">
                  <div className="text-sm text-muted-foreground mb-2">
                    {targetCity.name}
                  </div>
                  <div className="text-3xl font-bold font-mono text-primary">
                    {formatShortTime(convertedTime.targetTime, targetCity.timezone, format24h)}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {getTimezoneAbbreviation(targetCity.timezone)}
                  </div>
                </div>
              </div>

              {/* Time Difference */}
              <div className="mt-6 p-4 rounded-lg bg-muted/50 text-center">
                <div className="text-lg">
                  {targetCity.name} is <strong>{Math.abs(convertedTime.timeDiff)} hours</strong>{' '}
                  {convertedTime.timeDiff >= 0 ? 'ahead of' : 'behind'} {sourceCity.name}
                </div>
                {convertedTime.dayChange !== 0 && (
                  <div className="text-sm text-muted-foreground mt-1">
                    When it&apos;s {hours}:{minutes} {period} in {sourceCity.name},
                    it&apos;s {Math.abs(convertedTime.dayChange)} day
                    {Math.abs(convertedTime.dayChange) > 1 ? 's' : ''}{' '}
                    {convertedTime.dayChange > 0 ? 'ahead' : 'behind'} in {targetCity.name}
                  </div>
                )}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button variant="outline" onClick={() => setFormat24h(value => !value)}>{format24h ? 'Use 12-hour time' : 'Use 24-hour time'}</Button>
                <Button variant="outline" onClick={copyResult}>Copy result</Button>
                <Button variant="outline" onClick={shareResult}>Share conversion</Button>
              </div>
            </CardContent>
          </Card>
          <Card className="mt-6"><CardHeader><CardTitle>Business-hour overlap and best meeting times</CardTitle></CardHeader><CardContent>{(()=>{const overlap=calculateWorkingHoursOverlap(sourceCity,targetCity,convertedTime.sourceTime);const times=findBestMeetingTimes([sourceCity,targetCity],1,convertedTime.sourceTime).slice(0,6);return <><p className="text-sm text-muted-foreground">{overlap.length?`${overlap[0].hours} overlapping hours: ${overlap[0].start}–${overlap[0].end} (${sourceCity.name} time).`:'No standard business-hour overlap for this date.'}</p><div className="flex flex-wrap gap-2 mt-4">{times.map(item=><span key={item.time} className="rounded-full bg-muted px-3 py-1 text-sm">{item.time}</span>)}</div><Button asChild variant="outline" className="mt-4"><Link href={`/meeting-planner/${sourceCity.citySlug}/${targetCity.citySlug}`}>Open full meeting planner</Link></Button></>})()}</CardContent></Card>
          <div className="grid lg:grid-cols-2 gap-5 mt-6">{[sourceCity,targetCity].map(city=>{const info=getCountryInfo(city.country);const sun=getSunriseSunset(city.latitude,city.longitude,new Date(),city.timezone);const transition=getNextTimezoneTransition(city.timezone);return <div key={city.id} className="space-y-5"><WeatherCard city={city.name} citySlug={city.citySlug} latitude={city.latitude} longitude={city.longitude} timezone={city.timezone}/><Card><CardHeader><CardTitle>{city.name} scheduling context</CardTitle></CardHeader><CardContent><dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-muted-foreground">Current time</dt><dd>{formatShortTime(new Date(),city.timezone,false)}</dd></div><div><dt className="text-muted-foreground">IANA timezone</dt><dd>{city.timezone}</dd></div><div><dt className="text-muted-foreground">Current offset</dt><dd>{getTimezoneOffsetString(city.timezone)}</dd></div><div><dt className="text-muted-foreground">Next clock change</dt><dd>{transition?formatShortDate(transition.at,city.timezone):'No seasonal change found'}</dd></div><div><dt className="text-muted-foreground">Working hours</dt><dd>{city.businessHoursStart}–{city.businessHoursEnd}</dd></div><div><dt className="text-muted-foreground">Weekend</dt><dd>{info.weekend}</dd></div><div><dt className="text-muted-foreground">Sunrise / sunset</dt><dd>{sun.sunrise} / {sun.sunset}</dd></div><div><dt className="text-muted-foreground">Country</dt><dd>{city.country}</dd></div><div><dt className="text-muted-foreground">Currency</dt><dd>{city.currency}</dd></div><div><dt className="text-muted-foreground">Airports</dt><dd>{city.airports.join(', ')}</dd></div><div><dt className="text-muted-foreground">Calling code</dt><dd>{city.callingCode}</dd></div></dl><p className="text-sm text-muted-foreground mt-4">{info.travelTip}</p></CardContent></Card><PublicHolidays country={city.country} countryCode={info.code}/></div>})}</div>
        </div>
      )}

      </FocusToolShell>
    </main>
  );
}
