'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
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
import {
  Timer,
  ArrowRightLeft,
  ChevronRight,
  Copy,
  Check,
  Share2,
} from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { isTier1MeetingPair } from '@/lib/indexing-config';
import { WeatherCard } from '@/components/weather-card';
import { PublicHolidays } from '@/components/public-holidays';
import { getCountryInfo } from '@/lib/country-info';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { RecentPairsStrip } from '@/components/recent-pairs-strip';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { recordRecentPair } from '@/lib/user-pins';
import { parseOmniboxQuery, type ParsedOmniboxResult } from '@/lib/query-parser';
import { canonicalUrl } from '@/lib/seo-config';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
  CockpitFieldLabel,
  CockpitFooterBar,
  CockpitFormatToggle,
  COCKPIT_INPUT_CLS,
  COCKPIT_SELECT_CLS,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_BTN_GHOST,
  COCKPIT_CHIP_CLS,
} from '@/components/tool-cockpit';

export default function TimeConverterPage() {
  const [sourceCity, setSourceCity] = useState<City | null>(null);
  const [targetCity, setTargetCity] = useState<City | null>(null);
  const [extraCitySlugs, setExtraCitySlugs] = useState<string[]>([]);
  const [nlResult, setNlResult] = useState<ParsedOmniboxResult | null>(null);
  const [hours, setHours] = useState('9');
  const [minutes, setMinutes] = useState('00');
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');
  const [date, setDate] = useState('2026-06-15');
  const [format24h, setFormat24h] = useState(false);
  const [timeWarning, setTimeWarning] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'converter' | 'context'>('converter');
  const [copied, setCopied] = useState(false);
  const [convertedTime, setConvertedTime] = useState<{
    sourceTime: Date;
    targetTime: Date;
    timeDiff: number;
    dayChange: number;
  } | null>(null);

  const computeConversion = (
    src: City,
    tgt: City,
    dateStr: string,
    hrStr: string,
    minStr: string,
    per: 'AM' | 'PM',
    persist: boolean
  ) => {
    const hour24 =
      per === 'PM' && parseInt(hrStr, 10) !== 12
        ? parseInt(hrStr, 10) + 12
        : per === 'AM' && parseInt(hrStr, 10) === 12
          ? 0
          : parseInt(hrStr, 10);

    const [year, month, day] = dateStr.split('-').map(Number);
    if (!year || !month || !day) return;

    const analysis = analyzeZonedDateTime(
      { year, month, day, hour: hour24, minute: parseInt(minStr, 10) },
      src.timezone
    );
    if (analysis.status === 'nonexistent') {
      setConvertedTime(null);
      setTimeWarning(
        'This local time does not exist because the clock moves forward. Choose a later time.'
      );
      if (persist) trackEvent('converter_invalid_dst_gap', { timezone: src.timezone });
      return;
    }
    setTimeWarning(
      analysis.status === 'ambiguous'
        ? 'This local time occurs twice when clocks move back. Showing the earlier occurrence.'
        : null
    );
    const sourceTime =
      analysis.instants[0] ||
      zonedDateTimeToUtc({ year, month, day, hour: hour24, minute: parseInt(minStr, 10) }, src.timezone);
    const timeDiff =
      getTimezoneOffset(tgt.timezone, sourceTime) - getTimezoneOffset(src.timezone, sourceTime);
    const calendarKey = (timezone: string) => {
      const values = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      }).formatToParts(sourceTime);
      const value = (type: Intl.DateTimeFormatPartTypes) =>
        Number(values.find((item) => item.type === type)?.value);
      return Date.UTC(value('year'), value('month') - 1, value('day'));
    };
    const dayChange = Math.round(
      (calendarKey(tgt.timezone) - calendarKey(src.timezone)) / 86_400_000
    );

    setConvertedTime({ sourceTime, targetTime: sourceTime, timeDiff, dayChange });
    if (persist) {
      const query = new URLSearchParams({ from: src.citySlug, to: tgt.citySlug, date: dateStr });
      window.history.replaceState(null, '', `/time-converter?${query}`);
      recordRecentPair(src.citySlug, tgt.citySlug);
      trackEvent('converter_complete', { from: src.citySlug, to: tgt.citySlug, date: dateStr });
    }
  };

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const fromParam = cities.find((city) => city.citySlug === query.get('from'));
    const toParam = cities.find((city) => city.citySlug === query.get('to'));
    const defaultFrom = fromParam || cities.find((city) => city.citySlug === 'london') || null;
    const defaultTo = toParam || cities.find((city) => city.citySlug === 'new-york') || null;
    const dateParam = query.get('date');
    const resolvedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateParam || '')
      ? dateParam!
      : new Date().toISOString().slice(0, 10);
    setSourceCity(defaultFrom);
    setTargetCity(defaultTo);
    setDate(resolvedDate);
    if (defaultFrom && defaultTo) {
      computeConversion(defaultFrom, defaultTo, resolvedDate, '9', '00', 'AM', false);
    }
    const qParam = query.get('q');
    if (qParam) {
      setNlResult(parseOmniboxQuery(qParam));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyQuickTime = (preset: 'now' | '+1h' | '+3h' | 'tmrw9') => {
    const base = new Date();
    let nextDate = date;
    let nextHours = hours;
    let nextMinutes = minutes;
    let nextPeriod = period;

    if (preset === '+1h') base.setHours(base.getHours() + 1);
    if (preset === '+3h') base.setHours(base.getHours() + 3);
    if (preset === 'tmrw9') {
      base.setDate(base.getDate() + 1);
      nextDate = base.toISOString().slice(0, 10);
      nextHours = '9';
      nextMinutes = '00';
      nextPeriod = 'AM';
    } else {
      const tz = sourceCity?.timezone || 'UTC';
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(base);
      const get = (t: Intl.DateTimeFormatPartTypes) =>
        parts.find((p) => p.type === t)?.value || '00';
      nextDate = `${get('year')}-${get('month')}-${get('day')}`;
      const h24 = parseInt(get('hour'), 10) % 24;
      const snappedMin = Math.floor(parseInt(get('minute'), 10) / 15) * 15;
      nextPeriod = h24 >= 12 ? 'PM' : 'AM';
      nextHours = String(h24 % 12 === 0 ? 12 : h24 % 12);
      nextMinutes = String(snappedMin).padStart(2, '0');
    }

    setDate(nextDate);
    setHours(nextHours);
    setMinutes(nextMinutes);
    setPeriod(nextPeriod);
    if (sourceCity && targetCity) {
      computeConversion(sourceCity, targetCity, nextDate, nextHours, nextMinutes, nextPeriod, true);
    }
  };

  const handleConvert = () => {
    if (!sourceCity || !targetCity) return;
    computeConversion(sourceCity, targetCity, date, hours, minutes, period, true);
  };

  const swapCities = () => {
    const nextFrom = targetCity;
    const nextTo = sourceCity;
    setSourceCity(nextFrom);
    setTargetCity(nextTo);
    if (nextFrom && nextTo) {
      computeConversion(nextFrom, nextTo, date, hours, minutes, period, true);
    }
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
    await navigator.clipboard.writeText(
      `${date} ${hours}:${minutes} ${period} in ${sourceCity.name} = ${formatShortTime(
        convertedTime.targetTime,
        targetCity.timezone,
        format24h
      )} in ${targetCity.name}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    trackEvent('converter_copy');
  };

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Time Zone Converter"
        description="Date-aware IANA time zone converter with DST ambiguity detection, quick chips, recent pairs, and multi-city comparison."
        url={canonicalUrl('/time-converter')}
        featureList={[
          'Date-aware IANA DST rules',
          'Non-existent and ambiguous hour warnings',
          'Quick time presets and recent city pairs',
          'Multi-city inline comparison',
        ]}
      />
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
                {[
                  ['1', 'Select Source City', 'Choose the city where the time you want to convert from is located.'],
                  ['2', 'Select Target City', 'Choose the city where you want to see the converted time.'],
                  ['3', 'Enter Time', 'Input the time in the source timezone using the hour, minute, and AM/PM selectors.'],
                  ['4', 'Get Result', 'See the equivalent time in the target timezone, including time difference and any day change.'],
                ].map(([num, title, desc]) => (
                  <div key={num} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">{num}</span>
                    </div>
                    <div>
                      <h3 className="font-medium">{title}</h3>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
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
              <ul>
                <li>Using an abbreviation such as IST or CST without a city.</li>
                <li>Applying today’s UTC offset to a future date.</li>
                <li>Forgetting that a destination may already be on the next or previous calendar day.</li>
                <li>Assuming all countries use a Monday–Friday workweek or change clocks together.</li>
              </ul>
              <h2>Continue planning</h2>
              <p>
                <Link href="/meeting-planner">Find a meeting time</Link>, compare{' '}
                <Link href="/business-hours">global business hours</Link>, or read{' '}
                <Link href="/guides/utc-vs-gmt">UTC vs GMT</Link>.
              </p>
            </section>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="time-converter" />}
      >
        <CockpitFrame>
          <CockpitHeader
            title="Time Converter"
            meta={
              sourceCity && targetCity
                ? `${sourceCity.name} (${getTimezoneAbbreviation(sourceCity.timezone)}) → ${targetCity.name} (${getTimezoneAbbreviation(targetCity.timezone)})`
                : 'Date-aware IANA conversion'
            }
            actions={
              <div className="flex items-center gap-2">
                <CockpitFormatToggle
                  value={format24h ? '24h' : '12h'}
                  onChange={(fmt) => setFormat24h(fmt === '24h')}
                />
                <SaveToDashboardLink href="/dashboard/converter" label="Save" className="h-9" />
              </div>
            }
          />

          <CockpitSubBar>
            <CockpitTabs
              ariaLabel="Converter views"
              active={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'converter', label: 'Converter' },
                { id: 'context', label: 'Overlap & Context' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-1">
              {[
                { id: 'now', label: 'Now' },
                { id: '+1h', label: '+1h' },
                { id: '+3h', label: '+3h' },
                { id: 'tmrw9', label: 'Tomorrow 9am' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => applyQuickTime(chip.id as 'now' | '+1h' | '+3h' | 'tmrw9')}
                  className={COCKPIT_CHIP_CLS}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </CockpitSubBar>

          {activeTab === 'converter' ? (
            <div className="p-4 space-y-4">
              {nlResult && (
                <div className="border border-white/15 bg-neutral-900/70 px-3 py-2 text-xs">
                  <div className="font-semibold text-white">{nlResult.headline}</div>
                  <div className="text-neutral-400">{nlResult.subtext}</div>
                </div>
              )}

              <RecentPairsStrip
                onSelect={(fromSlug, toSlug) => {
                  const from = cities.find((c) => c.citySlug === fromSlug) || null;
                  const to = cities.find((c) => c.citySlug === toSlug) || null;
                  if (from) setSourceCity(from);
                  if (to) setTargetCity(to);
                  if (from && to) computeConversion(from, to, date, hours, minutes, period, true);
                }}
              />

              {/* Split City Pickers */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                <div>
                  <CockpitFieldLabel>From City</CockpitFieldLabel>
                  <CitySearch
                    variant="cockpit"
                    placeholder={sourceCity ? `${sourceCity.name}, ${sourceCity.country}` : 'Select source city...'}
                    redirectOnClick={false}
                    onSelect={(city) => {
                      setSourceCity(city);
                      if (targetCity) computeConversion(city, targetCity, date, hours, minutes, period, true);
                    }}
                  />
                  {sourceCity && (
                    <div className="mt-1 font-mono text-[11px] text-neutral-500">
                      {getTimezoneAbbreviation(sourceCity.timezone)} · {getTimezoneOffsetString(sourceCity.timezone)}
                    </div>
                  )}
                </div>

                <div className="flex justify-center md:pb-5">
                  <button
                    type="button"
                    onClick={swapCities}
                    disabled={!sourceCity && !targetCity}
                    aria-label="Swap source and target cities"
                    className={`${COCKPIT_BTN_GHOST} w-9 px-0`}
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <CockpitFieldLabel>To City</CockpitFieldLabel>
                  <CitySearch
                    variant="cockpit"
                    placeholder={targetCity ? `${targetCity.name}, ${targetCity.country}` : 'Select target city...'}
                    redirectOnClick={false}
                    onSelect={(city) => {
                      setTargetCity(city);
                      if (sourceCity) computeConversion(sourceCity, city, date, hours, minutes, period, true);
                    }}
                  />
                  {targetCity && (
                    <div className="mt-1 font-mono text-[11px] text-neutral-500">
                      {getTimezoneAbbreviation(targetCity.timezone)} · {getTimezoneOffsetString(targetCity.timezone)}
                    </div>
                  )}
                </div>
              </div>

              {/* Date + Time row */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto_auto_auto] gap-2 items-end border-t border-white/10 pt-3">
                <div>
                  <CockpitFieldLabel htmlFor="conversion-date">Source Date</CockpitFieldLabel>
                  <input
                    id="conversion-date"
                    type="date"
                    value={date}
                    onChange={(event) => {
                      const next = event.target.value;
                      setDate(next);
                      if (sourceCity && targetCity) computeConversion(sourceCity, targetCity, next, hours, minutes, period, true);
                    }}
                    className={`${COCKPIT_INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <CockpitFieldLabel htmlFor="conv-hr">Hour</CockpitFieldLabel>
                  <select
                    id="conv-hr"
                    value={hours}
                    onChange={(e) => {
                      setHours(e.target.value);
                      if (sourceCity && targetCity) computeConversion(sourceCity, targetCity, date, e.target.value, minutes, period, true);
                    }}
                    className={`${COCKPIT_SELECT_CLS} w-20 font-mono`}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                      <option key={h} value={h.toString()}>{h}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <CockpitFieldLabel htmlFor="conv-min">Min</CockpitFieldLabel>
                  <select
                    id="conv-min"
                    value={minutes}
                    onChange={(e) => {
                      setMinutes(e.target.value);
                      if (sourceCity && targetCity) computeConversion(sourceCity, targetCity, date, hours, e.target.value, period, true);
                    }}
                    className={`${COCKPIT_SELECT_CLS} w-20 font-mono`}
                  >
                    {['00', '15', '30', '45'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <CockpitFieldLabel htmlFor="conv-per">AM/PM</CockpitFieldLabel>
                  <select
                    id="conv-per"
                    value={period}
                    onChange={(e) => {
                      const next = e.target.value as 'AM' | 'PM';
                      setPeriod(next);
                      if (sourceCity && targetCity) computeConversion(sourceCity, targetCity, date, hours, minutes, next, true);
                    }}
                    className={`${COCKPIT_SELECT_CLS} w-20 font-mono`}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={!sourceCity || !targetCity}
                  className={COCKPIT_BTN_PRIMARY}
                >
                  <Timer className="h-3.5 w-3.5" />
                  Convert
                </button>
              </div>

              {timeWarning && (
                <div
                  role="alert"
                  className="border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
                >
                  {timeWarning}
                </div>
              )}

              {/* Result Strip */}
              {convertedTime && sourceCity && targetCity && (
                <div className="border border-white/15 bg-neutral-900/40 divide-y divide-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 p-4">
                    <div className="text-center md:text-left">
                      <div className="text-[11px] uppercase tracking-wider text-neutral-500">
                        {sourceCity.name} · {getTimezoneAbbreviation(sourceCity.timezone)}
                      </div>
                      <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-neutral-200">
                        {formatShortTime(convertedTime.sourceTime, sourceCity.timezone, format24h)}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {formatShortDate(convertedTime.sourceTime, sourceCity.timezone)}
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center px-3">
                      <span className="font-mono text-xs font-semibold text-white">
                        {convertedTime.timeDiff >= 0 ? '+' : ''}
                        {convertedTime.timeDiff}h
                      </span>
                      <ArrowRightLeft className="h-4 w-4 text-neutral-500 mt-1" />
                    </div>

                    <div className="text-center md:text-right">
                      <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                        {targetCity.name} · {getTimezoneAbbreviation(targetCity.timezone)}
                      </div>
                      <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                        {formatShortTime(convertedTime.targetTime, targetCity.timezone, format24h)}
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {formatShortDate(convertedTime.targetTime, targetCity.timezone)}
                        {convertedTime.dayChange !== 0 && (
                          <span className="ml-2 border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
                            {convertedTime.dayChange > 0 ? `+${convertedTime.dayChange}d` : `${convertedTime.dayChange}d`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Extra 3rd / 4th city compare */}
                  <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-neutral-950/60">
                    <div className="flex flex-wrap items-center gap-2">
                      {extraCitySlugs.map((slug) => {
                        const extra = cities.find((c) => c.citySlug === slug);
                        if (!extra) return null;
                        return (
                          <div
                            key={slug}
                            className="inline-flex items-center gap-2 border border-white/15 bg-neutral-900 px-2.5 py-1 text-xs"
                          >
                            <span className="text-neutral-300">{extra.name}</span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {formatShortTime(convertedTime.sourceTime, extra.timezone, format24h)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setExtraCitySlugs((prev) => prev.filter((item) => item !== slug))}
                              aria-label={`Remove ${extra.name}`}
                              className="text-neutral-500 hover:text-white"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    {extraCitySlugs.length < 2 && (
                      <select
                        value=""
                        onChange={(e) => {
                          const slug = e.target.value;
                          if (slug && !extraCitySlugs.includes(slug)) {
                            setExtraCitySlugs((prev) => [...prev, slug].slice(0, 2));
                          }
                        }}
                        className={`${COCKPIT_SELECT_CLS} h-8 w-auto min-w-[170px] text-xs`}
                      >
                        <option value="">+ Compare {extraCitySlugs.length === 0 ? '3rd' : '4th'} city</option>
                        {cities
                          .filter(
                            (c) =>
                              c.citySlug !== sourceCity.citySlug &&
                              c.citySlug !== targetCity.citySlug &&
                              !extraCitySlugs.includes(c.citySlug)
                          )
                          .map((c) => (
                            <option key={c.citySlug} value={c.citySlug}>
                              {c.name}, {c.country}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {convertedTime && sourceCity && targetCity ? (
                <>
                  {(() => {
                    const overlap = calculateWorkingHoursOverlap(sourceCity, targetCity, convertedTime.sourceTime);
                    const times = findBestMeetingTimes([sourceCity, targetCity], 1, convertedTime.sourceTime).slice(0, 6);
                    return (
                      <div className="border border-white/10 bg-neutral-900/40 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                            Business-Hour Overlap
                          </span>
                          <Link
                            href={
                              isTier1MeetingPair(sourceCity.citySlug, targetCity.citySlug)
                                ? `/meeting-planner/${sourceCity.citySlug}/${targetCity.citySlug}`
                                : '/meeting-planner'
                            }
                            className="text-xs text-white underline underline-offset-2"
                          >
                            Open full meeting planner →
                          </Link>
                        </div>
                        <p className="text-xs text-neutral-400">
                          {overlap.length
                            ? `${overlap[0].hours} overlapping hours: ${overlap[0].start}–${overlap[0].end} (${sourceCity.name} time).`
                            : 'No standard business-hour overlap for this date.'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {times.map((item) => (
                            <span
                              key={item.time}
                              className="border border-white/15 bg-neutral-950 px-2.5 py-1 font-mono text-[11px] text-neutral-200"
                            >
                              {item.time}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[sourceCity, targetCity].map((city) => {
                      const info = getCountryInfo(city.country);
                      const sun = getSunriseSunset(city.latitude, city.longitude, new Date(), city.timezone);
                      const transition = getNextTimezoneTransition(city.timezone);
                      return (
                        <div key={city.id} className="space-y-3">
                          <WeatherCard
                            variant="cockpit"
                            city={city.name}
                            citySlug={city.citySlug}
                            latitude={city.latitude}
                            longitude={city.longitude}
                            timezone={city.timezone}
                          />
                          <div className="border border-white/10 bg-neutral-900/40 p-4">
                            <div className="mb-2 border-b border-white/10 pb-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
                              {city.name} Context
                            </div>
                            <dl className="grid grid-cols-2 gap-2.5 text-xs">
                              <div>
                                <dt className="text-neutral-500">Offset</dt>
                                <dd className="font-mono text-neutral-200">{getTimezoneOffsetString(city.timezone)}</dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Work hours</dt>
                                <dd className="font-mono text-neutral-200">{city.businessHoursStart}–{city.businessHoursEnd}</dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Weekend</dt>
                                <dd className="text-neutral-200">{info.weekend}</dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Sun</dt>
                                <dd className="font-mono text-neutral-200">{sun.sunrise} / {sun.sunset}</dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Next DST</dt>
                                <dd className="font-mono text-neutral-200">{transition ? formatShortDate(transition.at, city.timezone) : 'None'}</dd>
                              </div>
                              <div>
                                <dt className="text-neutral-500">Airports</dt>
                                <dd className="font-mono text-neutral-200">{city.airports.join(', ')}</dd>
                              </div>
                            </dl>
                          </div>
                          <PublicHolidays variant="cockpit" country={city.country} countryCode={info.code} />
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="py-6 text-center text-xs text-neutral-400">
                  Select both cities to inspect overlap, weather, and public holidays.
                </p>
              )}
            </div>
          )}

          <CockpitFooterBar
            left={
              convertedTime && sourceCity && targetCity ? (
                <span className="font-mono text-[11px] tabular-nums">
                  {targetCity.name} is {Math.abs(convertedTime.timeDiff)}h{' '}
                  {convertedTime.timeDiff >= 0 ? 'ahead of' : 'behind'} {sourceCity.name}
                </span>
              ) : (
                <span>IANA date-aware conversion</span>
              )
            }
            right={
              <>
                <button
                  type="button"
                  onClick={copyResult}
                  disabled={!convertedTime}
                  className={COCKPIT_BTN_GHOST}
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={shareResult}
                  disabled={!convertedTime}
                  className={COCKPIT_BTN_GHOST}
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
              </>
            }
          />
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
