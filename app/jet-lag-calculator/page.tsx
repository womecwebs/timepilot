'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import {
  calculateJetLag,
  getTimezoneAbbreviation,
  getTimezoneOffsetString,
  getTimeDifference,
} from '@/lib/timezone-utils';
import {
  Chronotype,
  TripLengthMode,
  CircadianBlock,
  buildPragmaticCircadianPlan,
  buildJetLagIcs,
  getRouteFlightEstimate,
} from '@/lib/jet-lag-plan';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { JetLagAffiliates } from '@/components/affiliate-cards';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import {
  AdLeaderboard728x90,
  AdBanner320x100,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import {
  Plane,
  Clock,
  Moon,
  Sun,
  EyeOff,
  Coffee,
  Utensils,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  ChevronRight,
  ArrowRight,
  Download,
  CalendarDays,
  Info,
  Image as ImageIcon,
} from 'lucide-react';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';

const BLOCK_STYLES: Record<
  CircadianBlock['type'],
  { badge: string; border: string; icon: typeof Sun }
> = {
  seek_light: {
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/20',
    icon: Sun,
  },
  avoid_light: {
    badge: 'bg-neutral-500/10 text-neutral-300 border-neutral-500/30',
    border: 'border-neutral-700/60',
    icon: EyeOff,
  },
  sleep: {
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
    border: 'border-indigo-500/20',
    icon: Moon,
  },
  meal: {
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/20',
    icon: Utensils,
  },
  caffeine_cutoff: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/20',
    icon: Coffee,
  },
};

const QUICK_ROUTES = [
  { from: 'london', to: 'new-york', label: 'LON → NYC' },
  { from: 'new-york', to: 'tokyo', label: 'NYC → TYO' },
  { from: 'london', to: 'tokyo', label: 'LON → TYO' },
  { from: 'dubai', to: 'sydney', label: 'DXB → SYD' },
  { from: 'los-angeles', to: 'london', label: 'LAX → LON' },
];

export default function JetLagCalculatorPage() {
  const [departureCity, setDepartureCity] = useState<City | null>(
    () => cities.find((c) => c.id === 'london') ?? null
  );
  const [arrivalCity, setArrivalCity] = useState<City | null>(
    () => cities.find((c) => c.id === 'tokyo') ?? null
  );
  const [departureDate, setDepartureDate] = useState<string>('2026-06-15');
  const [flightHours, setFlightHours] = useState<number>(11.5);
  const [chronotype, setChronotype] = useState<Chronotype>('normal');
  const [tripLengthMode, setTripLengthMode] = useState<TripLengthMode>('long');
  const [isReturnLeg, setIsReturnLeg] = useState<boolean>(false);
  const [icsStatus, setIcsStatus] = useState<string | null>(null);
  const [hasCalculated, setHasCalculated] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    setHydrated(true);
    const todayIso = new Date().toISOString().slice(0, 10);
    setDepartureDate(todayIso);
  }, []);

  const effectiveDep = isReturnLeg ? arrivalCity : departureCity;
  const effectiveArr = isReturnLeg ? departureCity : arrivalCity;

  const routeEstimate = useMemo(() => {
    if (!effectiveDep || !effectiveArr) return null;
    return getRouteFlightEstimate(effectiveDep, effectiveArr);
  }, [effectiveDep, effectiveArr]);

  const result = useMemo(() => {
    if (!hasCalculated || !effectiveDep || !effectiveArr || !hydrated) return null;
    return calculateJetLag(effectiveDep, effectiveArr, flightHours);
  }, [hasCalculated, effectiveDep, effectiveArr, flightHours, hydrated]);

  const pragmaticPlan = useMemo(() => {
    if (!result || !effectiveDep || !effectiveArr) return [];
    return buildPragmaticCircadianPlan({
      departure: effectiveDep,
      arrival: effectiveArr,
      departureDate,
      recoveryDays: result.recoveryDays,
      chronotype,
      tripLengthMode,
    });
  }, [result, effectiveDep, effectiveArr, departureDate, chronotype, tripLengthMode]);

  const signedDiff = useMemo(() => {
    if (!effectiveDep || !effectiveArr || !hydrated) return 0;
    return getTimeDifference(
      effectiveDep,
      effectiveArr,
      new Date(`${departureDate}T12:00:00Z`)
    );
  }, [effectiveDep, effectiveArr, departureDate, hydrated]);

  const handleCalculate = () => {
    if (!departureCity || !arrivalCity) return;
    setHasCalculated(true);
    setIcsStatus(null);
  };

  const applyQuickRoute = (fromId: string, toId: string) => {
    const fromCity = cities.find((c) => c.id === fromId) ?? null;
    const toCity = cities.find((c) => c.id === toId) ?? null;
    setDepartureCity(fromCity);
    setArrivalCity(toCity);
    if (fromCity && toCity) {
      setFlightHours(getRouteFlightEstimate(fromCity, toCity).estimatedFlightHours);
    }
    setHasCalculated(true);
    setIcsStatus(null);
  };

  const swapCities = () => {
    const temp = departureCity;
    setDepartureCity(arrivalCity);
    setArrivalCity(temp);
    setIcsStatus(null);
  };

  const handleDownloadIcs = () => {
    if (!effectiveDep || !effectiveArr || pragmaticPlan.length === 0) return;
    const ics = buildJetLagIcs(effectiveDep, effectiveArr, pragmaticPlan);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timepilot-jet-lag-${effectiveDep.citySlug}-to-${effectiveArr.citySlug}-${departureDate}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setIcsStatus('Calendar schedule (.ics) downloaded.');
  };

  const handleDownloadCheatSheetPng = () => {
    if (!effectiveDep || !effectiveArr || !result) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 1008, 1278);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 22px monospace';
    ctx.fillText('TIMEPILOT JET LAG CHEAT-SHEET', 76, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px sans-serif';
    ctx.fillText(`${effectiveDep.name} → ${effectiveArr.name}`, 76, 185);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '400 26px monospace';
    ctx.fillText(
      `${isReturnLeg ? 'Return Leg' : 'Outbound'} · ${departureDate} · ${Math.abs(signedDiff).toFixed(1)}h ${signedDiff >= 0 ? 'East' : 'West'}`,
      76,
      235
    );

    ctx.fillStyle = '#18181b';
    ctx.fillRect(76, 280, 928, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px sans-serif';
    ctx.fillText(`Severity: ${result.severity.toUpperCase()}  ·  Recovery: ~${result.recoveryDays} days`, 108, 345);

    let y = 450;
    pragmaticPlan.slice(0, 4).forEach((day) => {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 26px sans-serif';
      ctx.fillText(`${day.dayLabel} (${day.isoDate})`, 76, y);
      y += 34;
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '400 22px sans-serif';
      ctx.fillText(day.summary.slice(0, 74), 76, y);
      y += 36;
      day.blocks.slice(0, 3).forEach((b) => {
        ctx.fillStyle = '#e4e4e7';
        ctx.font = '500 21px monospace';
        ctx.fillText(`• ${b.label}: ${b.window}`, 96, y);
        y += 32;
      });
      y += 28;
    });

    ctx.fillStyle = '#71717a';
    ctx.font = '400 20px monospace';
    ctx.fillText('timepilots.netlify.app/jet-lag-calculator', 76, 1265);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `timepilot-jetlag-${effectiveDep.citySlug}-${effectiveArr.citySlug}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setIcsStatus('Mobile dark PNG cheat-sheet downloaded.');
  };

  const severityColors = {
    none: 'bg-emerald-500',
    mild: 'bg-amber-400',
    moderate: 'bg-orange-500',
    severe: 'bg-red-500',
  };

  const severityLabels = {
    none: 'No Jet Lag',
    mild: 'Mild Jet Lag',
    moderate: 'Moderate Jet Lag',
    severe: 'Severe Jet Lag',
  };

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Jet Lag Calculator"
        description="Build a day-by-day circadian light, sleep, caffeine, and meal recovery plan with round-trip toggle, .ics calendar export, and mobile PNG cheat-sheet."
        url={canonicalUrl('/jet-lag-calculator')}
        featureList={[
          'Chronotype-aware circadian recovery schedule',
          'Outbound and round-trip return leg toggle',
          'One-click .ics calendar export',
          'Downloadable dark mobile PNG cheat-sheet',
        ]}
      />
      {/* Editorial Dark-First Hero Header */}
      <header className="relative w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
        <img
          src="/images/features/circadian-cabin.jpg"
          alt="Calm aircraft cabin at dusk with soft horizon light representing circadian jet lag planning"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40" />
        <div className="relative z-10 container mx-auto max-w-7xl px-4 pt-20 pb-10 text-left">
          <div className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-neutral-300 mb-4 backdrop-blur-sm">
            <Moon className="h-3.5 w-3.5 text-neutral-200" />
            Pragmatic Circadian Planner
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-3">
            Jet Lag Calculator &amp; Recovery Plan
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-neutral-300 leading-relaxed">
            Get a realistic day-by-day light, sleep, caffeine, and meal schedule built around your
            chronotype and trip length — plus a one-click calendar (.ics) export.
          </p>
        </div>
      </header>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={0} />}
        sidebar={<AdSkyscraper300x600 startIndex={0} />}
        belowFold={
          <div className="max-w-4xl space-y-10 pt-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Popular Flight Route Guides</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { from: 'london', to: 'new-york' },
                  { from: 'dubai', to: 'sydney' },
                  { from: 'tokyo', to: 'los-angeles' },
                  { from: 'london', to: 'tokyo' },
                ].map((route) => {
                  const fromCity = cities.find((c) => c.id === route.from);
                  const toCity = cities.find((c) => c.id === route.to);
                  if (!fromCity || !toCity) return null;
                  return (
                    <Link
                      key={`${route.from}-${route.to}`}
                      href={`/jet-lag/${fromCity.citySlug}/${toCity.citySlug}`}
                      className="flex items-center justify-between p-4 rounded-lg border hover:border-primary transition-colors"
                    >
                      <span>
                        <span className="font-medium">{fromCity.name}</span>
                        <span className="mx-2 text-muted-foreground">→</span>
                        <span className="font-medium">{toCity.name}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>
            <AdBanner320x100 startIndex={3} />
            <JetLagAffiliates />
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="jet-lag-calculator" />}
      >

      {/* Calculator Card */}
      <Card className="mb-10 border-neutral-200 dark:border-neutral-800">
        <CardHeader>
          <CardTitle>Plan Your Route</CardTitle>
          <CardDescription>
            Choose your departure and destination cities, date, chronotype, and trip length.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Pick Routes & Round-Trip Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground mr-1">
                Quick routes:
              </span>
              {QUICK_ROUTES.map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => applyQuickRoute(route.from, route.to)}
                  className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900/80 px-2.5 py-1 text-xs font-medium hover:border-foreground transition-colors"
                >
                  {route.label}
                </button>
              ))}
            </div>
            <div className="inline-flex border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setIsReturnLeg(false)}
                className={`px-2.5 py-1 font-medium transition-colors ${!isReturnLeg ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Outbound
              </button>
              <button
                type="button"
                onClick={() => setIsReturnLeg(true)}
                className={`px-2.5 py-1 font-medium transition-colors ${isReturnLeg ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Return Leg
              </button>
            </div>
          </div>

          {/* Route Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-start">
            <div className="space-y-2">
              <label className="text-sm font-medium">Departure City</label>
              <CitySearch
                placeholder="Where are you flying from?"
                redirectOnClick={false}
                onSelect={(city) => {
                  setDepartureCity(city);
                  if (arrivalCity) {
                    setFlightHours(getRouteFlightEstimate(city, arrivalCity).estimatedFlightHours);
                  }
                  setIcsStatus(null);
                }}
                className="w-full"
              />
              {departureCity && (
                <div className="text-xs text-muted-foreground" suppressHydrationWarning>
                  {departureCity.name}, {departureCity.country} ·{' '}
                  {hydrated
                    ? `${getTimezoneAbbreviation(departureCity.timezone)} (${getTimezoneOffsetString(departureCity.timezone)})`
                    : departureCity.timezone}
                </div>
              )}
            </div>

            <div className="flex justify-center md:pt-7">
              <Button
                variant="outline"
                size="icon"
                type="button"
                onClick={swapCities}
                aria-label="Swap departure and arrival cities"
              >
                <ArrowRight className="h-4 w-4 md:rotate-0 rotate-90" />
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Arrival City</label>
              <CitySearch
                placeholder="Where are you flying to?"
                redirectOnClick={false}
                onSelect={(city) => {
                  setArrivalCity(city);
                  if (departureCity) {
                    setFlightHours(getRouteFlightEstimate(departureCity, city).estimatedFlightHours);
                  }
                  setIcsStatus(null);
                }}
                className="w-full"
              />
              {arrivalCity && (
                <div className="text-xs text-muted-foreground" suppressHydrationWarning>
                  {arrivalCity.name}, {arrivalCity.country} ·{' '}
                  {hydrated
                    ? `${getTimezoneAbbreviation(arrivalCity.timezone)} (${getTimezoneOffsetString(arrivalCity.timezone)})`
                    : arrivalCity.timezone}
                </div>
              )}
            </div>
          </div>

          {/* Date + Flight Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="jet-lag-date" className="text-sm font-medium flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                Departure Date
              </label>
              <input
                id="jet-lag-date"
                type="date"
                value={departureDate}
                onChange={(e) => {
                  setDepartureDate(e.target.value);
                  setIcsStatus(null);
                }}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="jet-lag-duration" className="text-sm font-medium">
                  Estimated Flight Duration
                </label>
                <span className="text-sm font-mono font-semibold">{flightHours}h</span>
              </div>
              <input
                id="jet-lag-duration"
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={flightHours}
                onChange={(e) => setFlightHours(parseFloat(e.target.value))}
                className="w-full accent-foreground"
              />
              {routeEstimate && (
                <p className="text-xs text-muted-foreground">
                  Great-circle distance: {routeEstimate.distanceKm.toLocaleString()} km (
                  {routeEstimate.distanceMiles.toLocaleString()} mi) · typical nonstop ~
                  {routeEstimate.estimatedFlightHours}h
                </p>
              )}
            </div>
          </div>

          {/* Chronotype & Trip Length */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <span className="text-sm font-medium block">Your Sleep Chronotype</span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'early', label: 'Early Bird', sub: '6 AM – 10 PM' },
                    { id: 'normal', label: 'Normal', sub: '7 AM – 11 PM' },
                    { id: 'late', label: 'Night Owl', sub: '8:30 AM – 12:30' },
                  ] as const
                ).map((item) => {
                  const active = chronotype === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setChronotype(item.id);
                        setIcsStatus(null);
                      }}
                      className={`rounded-md border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-foreground bg-foreground text-background'
                          : 'border-neutral-200 dark:border-neutral-800 bg-muted/40 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div
                        className={`text-[11px] ${
                          active ? 'text-background/80' : 'text-muted-foreground'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium block">Trip Length Strategy</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTripLengthMode('short');
                    setIcsStatus(null);
                  }}
                  className={`rounded-md border px-3 py-2 text-left transition-colors ${
                    tripLengthMode === 'short'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-neutral-200 dark:border-neutral-800 bg-muted/40 hover:border-neutral-400 dark:hover:border-neutral-600'
                  }`}
                >
                  <div className="text-xs font-semibold">Short Trip (≤ 4 days)</div>
                  <div
                    className={`text-[11px] ${
                      tripLengthMode === 'short' ? 'text-background/80' : 'text-muted-foreground'
                    }`}
                  >
                    Stay closer to home clock
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTripLengthMode('long');
                    setIcsStatus(null);
                  }}
                  className={`rounded-md border px-3 py-2 text-left transition-colors ${
                    tripLengthMode === 'long'
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-neutral-200 dark:border-neutral-800 bg-muted/40 hover:border-neutral-400 dark:hover:border-neutral-600'
                  }`}
                >
                  <div className="text-xs font-semibold">Long Trip (≥ 5 days)</div>
                  <div
                    className={`text-[11px] ${
                      tripLengthMode === 'long' ? 'text-background/80' : 'text-muted-foreground'
                    }`}
                  >
                    Gradual pre-flight shift
                  </div>
                </button>
              </div>
            </div>
          </div>

          <Button
            onClick={handleCalculate}
            disabled={!departureCity || !arrivalCity}
            className="w-full"
          >
            <Moon className="mr-2 h-4 w-4" />
            Update Recovery Plan
          </Button>
        </CardContent>
      </Card>

      {/* Assessment & Pragmatic Timeline */}
      {result && departureCity && arrivalCity && (
        <div className="space-y-6 mb-12">
          {/* Severity Summary */}
          <Card className="border-neutral-300 dark:border-neutral-700">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Jet Lag Assessment</CardTitle>
                <CardDescription>
                  {effectiveDep?.name} → {effectiveArr?.name} ·{' '}
                  {signedDiff === 0
                    ? 'same UTC offset'
                    : `${Math.abs(signedDiff).toFixed(1)}h ${
                        signedDiff > 0 ? 'eastward (advance)' : 'westward (delay)'
                      }`}
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleDownloadCheatSheetPng} variant="outline" size="sm">
                  <ImageIcon className="mr-2 h-4 w-4" />
                  Save PNG Card
                </Button>
                <Button onClick={handleDownloadIcs} variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Download .ics Schedule
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {icsStatus && (
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  {icsStatus}
                </div>
              )}
              <div className="border border-border bg-muted/30 px-4 py-3 text-xs text-foreground">
                <strong>In-flight sleep cue:</strong>{' '}
                {signedDiff > 2
                  ? `Flying east (${effectiveDep?.name} → ${effectiveArr?.name}): sleep during the first half of the flight, dim screens, then seek bright light on morning arrival.`
                  : signedDiff < -2
                    ? `Flying west (${effectiveDep?.name} → ${effectiveArr?.name}): stay awake during the first half of the flight, delay sleep toward destination bedtime.`
                    : 'Minimal timezone shift — sleep according to your normal local bedtime.'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                  {result.severity === 'none' ? (
                    <CheckCircle className="h-8 w-8 text-emerald-500 shrink-0" />
                  ) : (
                    <AlertTriangle
                      className={`h-8 w-8 shrink-0 ${
                        result.severity === 'mild'
                          ? 'text-amber-400'
                          : result.severity === 'moderate'
                          ? 'text-orange-500'
                          : 'text-red-500'
                      }`}
                    />
                  )}
                  <div>
                    <div className="text-lg font-bold">{severityLabels[result.severity]}</div>
                    <div className="text-xs text-muted-foreground">
                      {tripLengthMode === 'short' ? 'Short-trip anchor mode' : 'Full adaptation mode'}
                    </div>
                  </div>
                </div>

                <div className="text-center p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="text-2xl font-bold font-mono">{result.timezoneCrossed}</div>
                  <div className="text-xs text-muted-foreground">Time Zones Crossed</div>
                </div>

                <div className="text-center p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="text-2xl font-bold font-mono">
                    {tripLengthMode === 'short' ? 'Minimal shift' : `${result.recoveryDays}d`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {tripLengthMode === 'short' ? 'Preserves return home' : 'Estimated Recovery'}
                  </div>
                </div>
              </div>

              {/* Severity Bar */}
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>None</span>
                  <span>Mild</span>
                  <span>Moderate</span>
                  <span>Severe</span>
                </div>
                <div className="h-2.5 rounded-full bg-muted relative overflow-hidden">
                  <div
                    className={`absolute left-0 top-0 bottom-0 rounded-full transition-all ${
                      severityColors[result.severity]
                    }`}
                    style={{
                      width:
                        result.severity === 'none'
                          ? '10%'
                          : result.severity === 'mild'
                          ? '35%'
                          : result.severity === 'moderate'
                          ? '65%'
                          : '100%',
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Day-by-Day Circadian Timeline */}
          <Card className="border-neutral-200 dark:border-neutral-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                Day-by-Day Schedule ({departureDate})
              </CardTitle>
              <CardDescription>
                Tailored to{' '}
                <strong className="text-foreground">
                  {chronotype === 'early'
                    ? 'Early Bird'
                    : chronotype === 'late'
                    ? 'Night Owl'
                    : 'Normal'}
                </strong>{' '}
                sleep timing in{' '}
                <strong className="text-foreground">
                  {tripLengthMode === 'short' ? 'short trip (≤ 4 days)' : 'long trip (≥ 5 days)'}
                </strong>{' '}
                mode.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {pragmaticPlan.map((day) => (
                <div
                  key={`${day.dayIndex}-${day.isoDate}`}
                  className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <span className="text-base font-bold">{day.dayLabel}</span>
                      <span className="ml-2 text-xs font-mono text-muted-foreground">
                        {day.isoDate}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      Clock anchor: {day.timezoneLabel}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">{day.summary}</p>

                  {day.cabinTip && (
                    <div className="rounded-md border border-neutral-700/60 bg-neutral-900/90 px-3.5 py-2.5 text-xs text-neutral-300 flex items-start gap-2.5">
                      <Plane className="h-4 w-4 text-neutral-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-white">Cabin window shade note:</strong>{' '}
                        {day.cabinTip}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {day.blocks.map((block, idx) => {
                      const style = BLOCK_STYLES[block.type];
                      const Icon = style.icon;
                      return (
                        <div
                          key={`${block.type}-${idx}`}
                          className={`rounded-md border p-3 bg-background/60 ${style.border}`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium ${style.badge}`}
                            >
                              <Icon className="h-3 w-3" />
                              {block.label}
                            </span>
                          </div>
                          <div className="text-xs font-mono font-semibold mb-1">{block.window}</div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{block.tip}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Honest Non-Medical Disclaimer */}
              <div className="rounded-md border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground flex items-start gap-2.5">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Wellness disclaimer:</strong> This schedule provides general circadian
                  lifestyle guidance (light exposure, meal timing, sleep hygiene, and caffeine
                  cutoffs). It is not medical advice and does not prescribe supplements or
                  medications. Consult a healthcare professional before using melatonin or sleep
                  aids.
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Practical Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-400" />
                Additional Route Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/arrival-time-calculator">
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Calculate Multi-Leg Arrival Time
              </Button>
            </Link>
            <Link href={`/time-difference/${departureCity.citySlug}/${arrivalCity.citySlug}`}>
              <Button variant="outline" className="w-full">
                <Sun className="mr-2 h-4 w-4" />
                Compare {departureCity.name} &amp; {arrivalCity.name}
              </Button>
            </Link>
          </div>
        </div>
      )}

      </FocusToolShell>
    </main>
  );
}
