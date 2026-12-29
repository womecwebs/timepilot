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
  Moon,
  Sun,
  EyeOff,
  Coffee,
  Utensils,
  CheckCircle,
  ChevronRight,
  ArrowRight,
  Download,
  Image as ImageIcon,
} from 'lucide-react';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { canonicalUrl } from '@/lib/seo-config';
import {
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
  CockpitFieldLabel,
  CockpitFooterBar,
  COCKPIT_INPUT_CLS,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_BTN_GHOST,
  COCKPIT_CHIP_CLS,
  COCKPIT_CHIP_ACTIVE_CLS,
} from '@/components/tool-cockpit';

const BLOCK_STYLES: Record<
  CircadianBlock['type'],
  { badge: string; border: string; icon: typeof Sun }
> = {
  seek_light: {
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/25',
    icon: Sun,
  },
  avoid_light: {
    badge: 'bg-neutral-500/10 text-neutral-300 border-neutral-500/30',
    border: 'border-white/15',
    icon: EyeOff,
  },
  sleep: {
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
    border: 'border-indigo-500/25',
    icon: Moon,
  },
  meal: {
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/25',
    icon: Utensils,
  },
  caffeine_cutoff: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/25',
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
  const [activeTab, setActiveTab] = useState<'route' | 'schedule' | 'tips'>('route');
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    setHydrated(true);
    setDepartureDate(new Date().toISOString().slice(0, 10));
  }, []);

  const effectiveDep = isReturnLeg ? arrivalCity : departureCity;
  const effectiveArr = isReturnLeg ? departureCity : arrivalCity;

  const routeEstimate = useMemo(() => {
    if (!effectiveDep || !effectiveArr) return null;
    return getRouteFlightEstimate(effectiveDep, effectiveArr);
  }, [effectiveDep, effectiveArr]);

  const result = useMemo(() => {
    if (!effectiveDep || !effectiveArr || !hydrated) return null;
    return calculateJetLag(effectiveDep, effectiveArr, flightHours);
  }, [effectiveDep, effectiveArr, flightHours, hydrated]);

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

  const applyQuickRoute = (fromId: string, toId: string) => {
    const fromCity = cities.find((c) => c.id === fromId) ?? null;
    const toCity = cities.find((c) => c.id === toId) ?? null;
    setDepartureCity(fromCity);
    setArrivalCity(toCity);
    if (fromCity && toCity) {
      setFlightHours(getRouteFlightEstimate(fromCity, toCity).estimatedFlightHours);
    }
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

  const severityLabels = {
    none: 'No Jet Lag',
    mild: 'Mild',
    moderate: 'Moderate',
    severe: 'Severe',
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
        <CockpitFrame>
          <CockpitHeader
            title="Jet Lag Recovery Console"
            meta={
              effectiveDep && effectiveArr
                ? `${effectiveDep.name} → ${effectiveArr.name} · ${Math.abs(signedDiff).toFixed(1)}h ${signedDiff >= 0 ? 'East' : 'West'}`
                : 'Circadian adaptation planner'
            }
            actions={
              <div className="flex items-center gap-1 border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setIsReturnLeg(false)}
                  className={`px-2.5 py-1 transition-colors ${!isReturnLeg ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'}`}
                >
                  Outbound
                </button>
                <button
                  type="button"
                  onClick={() => setIsReturnLeg(true)}
                  className={`px-2.5 py-1 transition-colors ${isReturnLeg ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'}`}
                >
                  Return Leg
                </button>
              </div>
            }
          />

          <CockpitSubBar>
            <CockpitTabs
              ariaLabel="Jet lag views"
              active={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'route', label: 'Route & Plan' },
                { id: 'schedule', label: 'Day-by-Day', count: pragmaticPlan.length },
                { id: 'tips', label: 'Tips & Wellness' },
              ]}
            />
            <div className="flex flex-wrap gap-1">
              {QUICK_ROUTES.map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => applyQuickRoute(route.from, route.to)}
                  className={COCKPIT_CHIP_CLS}
                >
                  {route.label}
                </button>
              ))}
            </div>
          </CockpitSubBar>

          <div className="p-4 space-y-4">
            {icsStatus && (
              <div className="border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {icsStatus}
              </div>
            )}

            {activeTab === 'route' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                  <div>
                    <CockpitFieldLabel>Departure City</CockpitFieldLabel>
                    <CitySearch
                      variant="cockpit"
                      placeholder={departureCity ? departureCity.name : 'Departure city...'}
                      redirectOnClick={false}
                      onSelect={(city) => {
                        setDepartureCity(city);
                        if (arrivalCity) setFlightHours(getRouteFlightEstimate(city, arrivalCity).estimatedFlightHours);
                        setIcsStatus(null);
                      }}
                    />
                    {departureCity && (
                      <div className="mt-1 font-mono text-[10px] text-neutral-500" suppressHydrationWarning>
                        {hydrated ? `${getTimezoneAbbreviation(departureCity.timezone)} · ${getTimezoneOffsetString(departureCity.timezone)}` : departureCity.timezone}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-center md:pb-5">
                    <button
                      type="button"
                      onClick={swapCities}
                      aria-label="Swap departure and arrival cities"
                      className={`${COCKPIT_BTN_GHOST} w-9 px-0`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div>
                    <CockpitFieldLabel>Arrival City</CockpitFieldLabel>
                    <CitySearch
                      variant="cockpit"
                      placeholder={arrivalCity ? arrivalCity.name : 'Arrival city...'}
                      redirectOnClick={false}
                      onSelect={(city) => {
                        setArrivalCity(city);
                        if (departureCity) setFlightHours(getRouteFlightEstimate(departureCity, city).estimatedFlightHours);
                        setIcsStatus(null);
                      }}
                    />
                    {arrivalCity && (
                      <div className="mt-1 font-mono text-[10px] text-neutral-500" suppressHydrationWarning>
                        {hydrated ? `${getTimezoneAbbreviation(arrivalCity.timezone)} · ${getTimezoneOffsetString(arrivalCity.timezone)}` : arrivalCity.timezone}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-t border-white/10 pt-3">
                  <div>
                    <CockpitFieldLabel htmlFor="jet-lag-date">Departure Date</CockpitFieldLabel>
                    <input
                      id="jet-lag-date"
                      type="date"
                      value={departureDate}
                      onChange={(e) => {
                        setDepartureDate(e.target.value);
                        setIcsStatus(null);
                      }}
                      className={`${COCKPIT_INPUT_CLS} font-mono`}
                    />
                  </div>
                  <div>
                    <CockpitFieldLabel htmlFor="jet-lag-duration">
                      Flight Duration · {flightHours}h
                    </CockpitFieldLabel>
                    <input
                      id="jet-lag-duration"
                      type="range"
                      min="1"
                      max="20"
                      step="0.5"
                      value={flightHours}
                      onChange={(e) => setFlightHours(parseFloat(e.target.value))}
                      className="mt-2.5 w-full accent-white"
                    />
                  </div>
                  <div>
                    <CockpitFieldLabel>Chronotype</CockpitFieldLabel>
                    <div className="flex gap-1">
                      {(['early', 'normal', 'late'] as const).map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setChronotype(id)}
                          className={`flex-1 justify-center capitalize ${chronotype === id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}`}
                        >
                          {id === 'early' ? 'Early' : id === 'late' ? 'Owl' : 'Std'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <CockpitFieldLabel>Trip Length</CockpitFieldLabel>
                    <div className="flex gap-1">
                      {[
                        { id: 'short', label: '≤4d' },
                        { id: 'long', label: '≥5d' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setTripLengthMode(m.id as TripLengthMode)}
                          className={`flex-1 justify-center ${tripLengthMode === m.id ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {result && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
                      <div className="bg-neutral-900/50 p-3.5">
                        <div className="text-[10px] uppercase tracking-wider text-neutral-500">Severity</div>
                        <div className="mt-1 text-xl font-bold text-white">{severityLabels[result.severity]}</div>
                        <div className="text-[11px] text-neutral-400">
                          {tripLengthMode === 'short' ? 'Anchor to home' : 'Full adaptation'}
                        </div>
                      </div>
                      <div className="bg-neutral-900/50 p-3.5">
                        <div className="text-[10px] uppercase tracking-wider text-neutral-500">Zones Crossed</div>
                        <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">{result.timezoneCrossed}</div>
                        <div className="text-[11px] text-neutral-400">
                          {routeEstimate ? `${routeEstimate.distanceKm.toLocaleString()} km` : 'Great circle'}
                        </div>
                      </div>
                      <div className="bg-neutral-900/50 p-3.5">
                        <div className="text-[10px] uppercase tracking-wider text-neutral-500">Recovery</div>
                        <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                          {tripLengthMode === 'short' ? 'Minimal' : `~${result.recoveryDays}d`}
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          {signedDiff > 0 ? 'Eastbound advance' : signedDiff < 0 ? 'Westbound delay' : 'Same offset'}
                        </div>
                      </div>
                    </div>

                    <div className="border border-white/10 bg-neutral-900/40 px-3.5 py-2.5 text-xs text-neutral-300">
                      <strong className="text-white">In-flight sleep cue:</strong>{' '}
                      {signedDiff > 2
                        ? `Flying east (${effectiveDep?.name} → ${effectiveArr?.name}): sleep during the first half of the flight, dim screens, then seek bright light on morning arrival.`
                        : signedDiff < -2
                          ? `Flying west (${effectiveDep?.name} → ${effectiveArr?.name}): stay awake during the first half of the flight, delay sleep toward destination bedtime.`
                          : 'Minimal timezone shift — sleep according to your normal local bedtime.'}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="space-y-3">
                {pragmaticPlan.map((day) => (
                  <div key={`${day.dayIndex}-${day.isoDate}`} className="border border-white/10 bg-neutral-900/30 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                      <div>
                        <span className="text-sm font-semibold text-white">{day.dayLabel}</span>
                        <span className="ml-2 font-mono text-[11px] text-neutral-500">{day.isoDate}</span>
                      </div>
                      <span className="font-mono text-[10px] text-neutral-400">Anchor: {day.timezoneLabel}</span>
                    </div>
                    <p className="text-xs text-neutral-400">{day.summary}</p>
                    {day.cabinTip && (
                      <div className="flex items-start gap-2 border border-white/10 bg-neutral-950 px-3 py-2 text-[11px] text-neutral-300">
                        <Plane className="h-3.5 w-3.5 shrink-0 text-neutral-400 mt-0.5" />
                        <span>{day.cabinTip}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {day.blocks.map((block, idx) => {
                        const style = BLOCK_STYLES[block.type];
                        const Icon = style.icon;
                        return (
                          <div key={`${block.type}-${idx}`} className={`border bg-neutral-950 p-2.5 ${style.border}`}>
                            <span className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px] font-medium ${style.badge}`}>
                              <Icon className="h-2.5 w-2.5" />
                              {block.label}
                            </span>
                            <div className="mt-1.5 font-mono text-[11px] font-semibold text-white">{block.window}</div>
                            <p className="mt-0.5 text-[11px] text-neutral-400 leading-relaxed">{block.tip}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tips' && result && (
              <div className="space-y-3">
                <ul className="divide-y divide-white/5 border border-white/10 bg-neutral-900/30 px-4">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2.5 py-2.5 text-xs text-neutral-200">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
                <p className="border border-white/10 bg-neutral-900/40 px-3.5 py-2.5 text-[11px] text-neutral-400">
                  <strong className="text-neutral-200">Wellness disclaimer:</strong> General circadian lifestyle guidance (light, meals, sleep hygiene, caffeine cutoffs). Not medical advice.
                </p>
              </div>
            )}
          </div>

          <CockpitFooterBar
            left={
              <span>
                {pragmaticPlan.length} recovery days · {isReturnLeg ? 'Return leg' : 'Outbound'}
              </span>
            }
            right={
              <>
                <button type="button" onClick={handleDownloadCheatSheetPng} className={COCKPIT_BTN_GHOST}>
                  <ImageIcon className="h-3.5 w-3.5" />
                  PNG Card
                </button>
                <button type="button" onClick={handleDownloadIcs} className={COCKPIT_BTN_PRIMARY}>
                  <Download className="h-3.5 w-3.5" />
                  Export .ics
                </button>
              </>
            }
          />
        </CockpitFrame>
      </FocusToolShell>
    </main>
  );
}
