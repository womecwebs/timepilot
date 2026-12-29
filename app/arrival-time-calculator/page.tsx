'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AIRPORTS, AirportEntry, getAirportByCode, searchAirports } from '@/lib/airports-data';
import { zonedDateTimeToUtc, getTimezoneOffsetString } from '@/lib/timezone-utils';
import { FlightsHotelsRow } from '@/components/affiliate-cards';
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
  Plus,
  Trash2,
  AlertTriangle,
  Copy,
  Check,
  Share2,
  ChevronRight,
  Search,
  Download,
  ArrowLeftRight,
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
  COCKPIT_SELECT_CLS,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_BTN_GHOST,
  COCKPIT_CHIP_CLS,
} from '@/components/tool-cockpit';

interface FlightLeg {
  id: number;
  fromCode: string;
  toCode: string;
  flightHours: number;
  flightMinutes: number;
  layoverMinutesAfter: number;
}

interface ComputedLeg {
  leg: FlightLeg;
  from: AirportEntry;
  to: AirportEntry;
  depUtc: Date;
  arrUtc: Date;
  depLocalStr: string;
  arrLocalStr: string;
  depDateStr: string;
  arrDateStr: string;
  dayShiftFromLeg1: number;
  legDurationMinutes: number;
  layoverMinutes: number;
  tightConnection: boolean;
  nextDepLocalStr?: string;
}

function AirportPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (code: string) => void;
}) {
  const selected = getAirportByCode(value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const matches = useMemo(() => searchAirports(query), [query]);

  return (
    <div className="relative space-y-1">
      <CockpitFieldLabel>{label}</CockpitFieldLabel>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-9 rounded-none border border-white/15 bg-neutral-900 px-3 text-left text-xs flex items-center justify-between gap-2 text-white hover:border-white/40 transition-colors"
      >
        <span className="truncate">
          {selected ? (
            <>
              <span className="font-mono font-bold mr-2">{selected.code}</span>
              <span className="text-neutral-400">{selected.city}</span>
            </>
          ) : (
            <span className="text-neutral-500">Select airport…</span>
          )}
        </span>
        <Search className="h-3 w-3 text-neutral-500 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-40 mt-1 w-full min-w-[260px] rounded-none border border-white/20 bg-neutral-950 shadow-2xl p-2 space-y-1">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="IATA (JFK, LHR) or city…"
            className={`${COCKPIT_INPUT_CLS} h-8 text-xs`}
          />
          <div className="max-h-48 overflow-y-auto tp-scrollbar divide-y divide-white/5">
            {matches.map((airport) => (
              <button
                key={airport.code}
                type="button"
                onClick={() => {
                  onChange(airport.code);
                  setQuery('');
                  setOpen(false);
                }}
                className="w-full px-2.5 py-2 text-left text-xs hover:bg-white/10 transition-colors flex items-center justify-between gap-2 text-white"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold mr-1.5">{airport.code}</span>
                  <span className="font-medium">{airport.city}</span>
                  <div className="text-[10px] text-neutral-400 truncate">{airport.name}</div>
                </div>
                <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                  {airport.countryCode}
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[10px] text-neutral-400 hover:text-white px-2 py-0.5"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function formatLocalTime(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

function formatLocalDate(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function localCalendarStamp(date: Date, timezone: string): number {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const get = (t: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === t)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'));
}

function formatDurationMinutes(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function formatDayShift(shift: number): string {
  if (shift === 0) return 'Same day';
  if (shift > 0) return `+${shift} ${shift === 1 ? 'day' : 'days'}`;
  return `${shift} ${shift === -1 ? 'day' : 'days'}`;
}

const POPULAR_ROUTES: Array<{
  label: string;
  legs: Array<{ from: string; to: string; h: number; m: number; layover?: number }>;
}> = [
  { label: 'LHR → JFK', legs: [{ from: 'LHR', to: 'JFK', h: 8, m: 0 }] },
  {
    label: 'JFK → DXB → SIN',
    legs: [
      { from: 'JFK', to: 'DXB', h: 12, m: 30, layover: 150 },
      { from: 'DXB', to: 'SIN', h: 7, m: 30 },
    ],
  },
  {
    label: 'SFO → NRT → SYD',
    legs: [
      { from: 'SFO', to: 'NRT', h: 11, m: 15, layover: 70 },
      { from: 'NRT', to: 'SYD', h: 9, m: 45 },
    ],
  },
  {
    label: 'LAX → LHR → BOM',
    legs: [
      { from: 'LAX', to: 'LHR', h: 10, m: 30, layover: 120 },
      { from: 'LHR', to: 'BOM', h: 9, m: 15 },
    ],
  },
];

export default function ArrivalTimeCalculatorPage() {
  const [departureDate, setDepartureDate] = useState<string>('2026-06-15');
  const [departureTime, setDepartureTime] = useState<string>('09:30');
  const [calcMode, setCalcMode] = useState<'depart' | 'arrive'>('depart');
  const [activeTab, setActiveTab] = useState<'builder' | 'timeline'>('builder');
  const [legs, setLegs] = useState<FlightLeg[]>([
    { id: 1, fromCode: 'LHR', toCode: 'DXB', flightHours: 7, flightMinutes: 0, layoverMinutesAfter: 135 },
    { id: 2, fromCode: 'DXB', toCode: 'SYD', flightHours: 14, flightMinutes: 0, layoverMinutesAfter: 0 },
  ]);
  const [copiedKey, setCopiedKey] = useState<'itinerary' | 'share' | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const params = new URLSearchParams(window.location.search);
    const d = params.get('date');
    const t = params.get('time');
    const legsParam = params.get('legs');

    setDepartureDate(d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : new Date().toISOString().slice(0, 10));
    if (t && /^\d{2}:\d{2}$/.test(t)) setDepartureTime(t);

    if (legsParam) {
      const parsed: FlightLeg[] = [];
      legsParam.split('|').slice(0, 3).forEach((chunk, idx) => {
        const [from, to, minStr, layStr] = chunk.split('-');
        if (getAirportByCode(from || '') && getAirportByCode(to || '')) {
          const totalMin = Math.max(30, parseInt(minStr || '120', 10) || 120);
          parsed.push({
            id: idx + 1,
            fromCode: from.toUpperCase(),
            toCode: to.toUpperCase(),
            flightHours: Math.floor(totalMin / 60),
            flightMinutes: Math.round((totalMin % 60) / 15) * 15,
            layoverMinutesAfter: Math.max(0, parseInt(layStr || '0', 10) || 0),
          });
        }
      });
      if (parsed.length > 0) setLegs(parsed);
    }
  }, []);

  const computed = useMemo<{
    legs: ComputedLeg[];
    totalMinutes: number;
    totalFlightMinutes: number;
    totalLayoverMinutes: number;
    finalDayShift: number;
    hasTightConnection: boolean;
  } | null>(() => {
    if (!hydrated || legs.length === 0) return null;
    const firstFrom = getAirportByCode(legs[0].fromCode);
    const lastTo = getAirportByCode(legs[legs.length - 1].toCode);
    if (!firstFrom || !lastTo) return null;

    const [year, month, day] = departureDate.split('-').map(Number);
    const [hour, minute] = departureTime.split(':').map(Number);
    if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) return null;

    const plannedJourneyMin = legs.reduce(
      (sum, l, i) => sum + l.flightHours * 60 + l.flightMinutes + (i < legs.length - 1 ? Math.max(0, l.layoverMinutesAfter) : 0),
      0
    );

    let cursorUtc =
      calcMode === 'arrive'
        ? new Date(
            zonedDateTimeToUtc({ year, month, day, hour, minute }, lastTo.timezone).getTime() -
              plannedJourneyMin * 60_000
          )
        : zonedDateTimeToUtc({ year, month, day, hour, minute }, firstFrom.timezone);
    const leg1Stamp = localCalendarStamp(cursorUtc, firstFrom.timezone);

    const out: ComputedLeg[] = [];
    let totalFlightMinutes = 0;
    let totalLayoverMinutes = 0;
    let hasTightConnection = false;

    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i];
      const from = getAirportByCode(leg.fromCode);
      const to = getAirportByCode(leg.toCode);
      if (!from || !to) return null;

      const depUtc = new Date(cursorUtc.getTime());
      const legMin = leg.flightHours * 60 + leg.flightMinutes;
      const arrUtc = new Date(depUtc.getTime() + legMin * 60_000);
      totalFlightMinutes += legMin;

      const isLast = i === legs.length - 1;
      const layoverMin = isLast ? 0 : Math.max(0, leg.layoverMinutesAfter);
      totalLayoverMinutes += layoverMin;
      const tight = !isLast && layoverMin < 90;
      if (tight) hasTightConnection = true;

      const nextDepUtc = isLast ? undefined : new Date(arrUtc.getTime() + layoverMin * 60_000);
      const arrStamp = localCalendarStamp(arrUtc, to.timezone);
      const dayShift = Math.round((arrStamp - leg1Stamp) / 86_400_000);

      out.push({
        leg,
        from,
        to,
        depUtc,
        arrUtc,
        depLocalStr: formatLocalTime(depUtc, from.timezone),
        arrLocalStr: formatLocalTime(arrUtc, to.timezone),
        depDateStr: formatLocalDate(depUtc, from.timezone),
        arrDateStr: formatLocalDate(arrUtc, to.timezone),
        dayShiftFromLeg1: dayShift,
        legDurationMinutes: legMin,
        layoverMinutes: layoverMin,
        tightConnection: tight,
        nextDepLocalStr: nextDepUtc ? formatLocalTime(nextDepUtc, to.timezone) : undefined,
      });

      if (nextDepUtc) cursorUtc = nextDepUtc;
    }

    return {
      legs: out,
      totalMinutes: totalFlightMinutes + totalLayoverMinutes,
      totalFlightMinutes,
      totalLayoverMinutes,
      finalDayShift: out[out.length - 1].dayShiftFromLeg1,
      hasTightConnection,
    };
  }, [hydrated, legs, departureDate, departureTime, calcMode]);

  const updateLeg = (id: number, patch: Partial<FlightLeg>) => {
    setLegs((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, ...patch } : l));
      if (patch.toCode) {
        const idx = next.findIndex((l) => l.id === id);
        if (idx >= 0 && idx < next.length - 1) {
          next[idx + 1] = { ...next[idx + 1], fromCode: patch.toCode };
        }
      }
      return next;
    });
  };

  const addLeg = () => {
    if (legs.length >= 3) return;
    const prev = legs[legs.length - 1];
    const defaultNext = AIRPORTS.find((a) => a.code !== prev.toCode && a.code !== prev.fromCode)?.code ?? 'SIN';
    setLegs((curr) => [
      ...curr.map((l, i) => (i === curr.length - 1 && l.layoverMinutesAfter === 0 ? { ...l, layoverMinutesAfter: 120 } : l)),
      { id: Date.now(), fromCode: prev.toCode, toCode: defaultNext, flightHours: 6, flightMinutes: 0, layoverMinutesAfter: 0 },
    ]);
  };

  const removeLeg = (id: number) => {
    if (legs.length <= 1) return;
    setLegs((curr) => curr.filter((l) => l.id !== id));
  };

  const applyPreset = (preset: (typeof POPULAR_ROUTES)[number]) => {
    setLegs(
      preset.legs.map((l, idx) => ({
        id: idx + 1,
        fromCode: l.from,
        toCode: l.to,
        flightHours: l.h,
        flightMinutes: l.m,
        layoverMinutesAfter: l.layover ?? 0,
      }))
    );
  };

  const duplicateReturnTrip = () => {
    setLegs((prev) => {
      const reversed = prev.slice().reverse();
      return reversed.map((leg, idx) => ({
        id: Date.now() + idx,
        fromCode: leg.toCode,
        toCode: leg.fromCode,
        flightHours: leg.flightHours,
        flightMinutes: leg.flightMinutes,
        layoverMinutesAfter: idx < reversed.length - 1 ? 120 : 0,
      }));
    });
  };

  const applyBufferPreset = (minutes: number) => {
    setLegs((prev) => prev.map((leg, idx) => (idx < prev.length - 1 ? { ...leg, layoverMinutesAfter: minutes } : leg)));
  };

  const buildShareUrl = () => {
    const encodedLegs = legs
      .map((l, idx) => `${l.fromCode}-${l.toCode}-${l.flightHours * 60 + l.flightMinutes}-${idx < legs.length - 1 ? l.layoverMinutesAfter : 0}`)
      .join('|');
    const url = new URL(window.location.href);
    url.searchParams.set('date', departureDate);
    url.searchParams.set('time', departureTime);
    url.searchParams.set('legs', encodedLegs);
    return url.toString();
  };

  const copyItinerary = async () => {
    if (!computed) return;
    const lines = [
      `Flight Itinerary (${departureDate})`,
      ...computed.legs.map(
        (c, idx) => `Leg ${idx + 1}: ${c.from.code} (${c.depLocalStr}) → ${c.to.code} (${c.arrLocalStr}) · ${formatDurationMinutes(c.legDurationMinutes)}`
      ),
      `Total: ${formatDurationMinutes(computed.totalMinutes)}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedKey('itinerary');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const copyShareUrl = async () => {
    const url = buildShareUrl();
    window.history.replaceState({}, '', url);
    await navigator.clipboard.writeText(url);
    setCopiedKey('share');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const downloadItineraryIcs = () => {
    if (!computed) return;
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TimePilot//Flight Itinerary//EN',
      ...computed.legs.flatMap((c, idx) => [
        'BEGIN:VEVENT',
        `UID:timepilot-leg-${idx + 1}-${Date.now()}@timepilots.netlify.app`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(c.depUtc)}`,
        `DTEND:${fmt(c.arrUtc)}`,
        `SUMMARY:Flight ${c.from.code} to ${c.to.code}`,
        'END:VEVENT',
      ]),
      'END:VCALENDAR',
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timepilot-flight-${computed.legs[0].from.code}-${computed.legs[computed.legs.length - 1].to.code}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Flight Arrival & Layover Calculator"
        description="Calculate multi-leg flight arrivals, reverse arrive-by departure times, International Date Line shifts, connection buffers, and .ics calendar itineraries."
        url={canonicalUrl('/arrival-time-calculator')}
        featureList={[
          'Multi-leg IATA transit math with Date Line handling',
          'Reverse arrive-by departure calculation',
          '60/90/180m connection buffer presets',
          'Return-leg duplication and .ics itinerary export',
        ]}
      />
      <header className="relative w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
        <img
          src="/images/features/airport-hub.jpg"
          alt="International airport departure hall showing global transit boards at dusk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40" />
        <div className="relative z-10 container mx-auto max-w-7xl px-4 pt-20 pb-10">
          <div className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-neutral-300 mb-4 backdrop-blur-sm">
            <Plane className="h-3.5 w-3.5 text-neutral-200" />
            Multi-Leg Transit Calculator
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-3">
            Flight Arrival &amp; Layover Calculator
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-neutral-300 leading-relaxed">
            Chain up to 3 flight legs by IATA airport code or city. Exact UTC math tracks
            overnight layovers, International Date Line rollovers (+1/+2/−1 day), and tight
            connections under 90 minutes.
          </p>
        </div>
      </header>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={1} />}
        sidebar={<AdSkyscraper300x600 startIndex={1} />}
        belowFold={
          <div className="max-w-4xl space-y-10 pt-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Explore Major Airport Time Hubs</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['LHR', 'JFK', 'DXB', 'NRT', 'SIN', 'SYD', 'FRA', 'LAX'].map((code) => {
                  const airport = getAirportByCode(code);
                  if (!airport) return null;
                  return (
                    <Link
                      key={code}
                      href={`/airport/${code}`}
                      className="flex items-center justify-between p-3 rounded-lg border hover:border-foreground transition-colors"
                    >
                      <div>
                        <div className="font-mono font-bold text-sm">{code}</div>
                        <div className="text-xs text-muted-foreground">{airport.city}</div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>
            <AdBanner320x100 startIndex={4} />
            <FlightsHotelsRow />
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="arrival-time-calculator" />}
      >
        <CockpitFrame>
          <CockpitHeader
            title="Flight Arrival Calculator"
            meta={
              computed
                ? `${computed.legs[0].from.code} → ${computed.legs[computed.legs.length - 1].to.code} · Arrives ${computed.legs[computed.legs.length - 1].arrLocalStr} (${formatDayShift(computed.finalDayShift)})`
                : 'Multi-leg UTC transit math'
            }
            actions={
              <div className="flex items-center gap-1 border border-white/15 bg-neutral-950 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setCalcMode('depart')}
                  className={`px-2.5 py-1 transition-colors ${calcMode === 'depart' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'}`}
                >
                  Depart X
                </button>
                <button
                  type="button"
                  onClick={() => setCalcMode('arrive')}
                  className={`px-2.5 py-1 transition-colors ${calcMode === 'arrive' ? 'bg-white text-neutral-950 font-semibold' : 'text-neutral-400 hover:text-white'}`}
                >
                  Arrive by X
                </button>
              </div>
            }
          />

          <CockpitSubBar>
            <CockpitTabs
              ariaLabel="Flight calculator views"
              active={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'builder', label: 'Itinerary Builder', count: legs.length },
                { id: 'timeline', label: 'Arrival Timeline' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-1">
              {POPULAR_ROUTES.map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => applyPreset(route)}
                  className={COCKPIT_CHIP_CLS}
                >
                  {route.label}
                </button>
              ))}
            </div>
          </CockpitSubBar>

          <div className="p-4 space-y-4">
            {activeTab === 'builder' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end border-b border-white/10 pb-3">
                  <div>
                    <CockpitFieldLabel htmlFor="arr-dep-date">
                      {calcMode === 'arrive' ? 'Target Arrival Date' : 'Leg 1 Departure Date'}
                    </CockpitFieldLabel>
                    <input
                      id="arr-dep-date"
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className={`${COCKPIT_INPUT_CLS} font-mono`}
                    />
                  </div>
                  <div>
                    <CockpitFieldLabel htmlFor="arr-dep-time">
                      {calcMode === 'arrive' ? 'Target Arrival Time (24h)' : 'Departure Time (24h)'}
                    </CockpitFieldLabel>
                    <input
                      id="arr-dep-time"
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className={`${COCKPIT_INPUT_CLS} font-mono`}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {legs.length > 1 && [60, 90, 180].map((min) => (
                      <button
                        key={min}
                        type="button"
                        onClick={() => applyBufferPreset(min)}
                        className={COCKPIT_CHIP_CLS}
                      >
                        {min}m
                      </button>
                    ))}
                    <button type="button" onClick={duplicateReturnTrip} className={COCKPIT_BTN_GHOST}>
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Flip
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {legs.map((leg, index) => (
                    <div key={leg.id} className="border border-white/10 bg-neutral-900/30 p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-white">LEG {index + 1}</span>
                        {legs.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLeg(leg.id)}
                            className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_80px_80px_115px] gap-2.5 items-end">
                        <AirportPicker label="From" value={leg.fromCode} onChange={(code) => updateLeg(leg.id, { fromCode: code })} />
                        <AirportPicker label="To" value={leg.toCode} onChange={(code) => updateLeg(leg.id, { toCode: code })} />
                        <div>
                          <CockpitFieldLabel>Hrs</CockpitFieldLabel>
                          <select
                            value={leg.flightHours}
                            onChange={(e) => updateLeg(leg.id, { flightHours: parseInt(e.target.value, 10) })}
                            className={`${COCKPIT_SELECT_CLS} font-mono text-xs`}
                          >
                            {Array.from({ length: 21 }, (_, h) => (
                              <option key={h} value={h}>{h}h</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <CockpitFieldLabel>Min</CockpitFieldLabel>
                          <select
                            value={leg.flightMinutes}
                            onChange={(e) => updateLeg(leg.id, { flightMinutes: parseInt(e.target.value, 10) })}
                            className={`${COCKPIT_SELECT_CLS} font-mono text-xs`}
                          >
                            {[0, 15, 30, 45].map((m) => (
                              <option key={m} value={m}>{String(m).padStart(2, '0')}m</option>
                            ))}
                          </select>
                        </div>
                        {index < legs.length - 1 ? (
                          <div>
                            <CockpitFieldLabel>Layover</CockpitFieldLabel>
                            <select
                              value={leg.layoverMinutesAfter}
                              onChange={(e) => updateLeg(leg.id, { layoverMinutesAfter: parseInt(e.target.value, 10) })}
                              className={`${COCKPIT_SELECT_CLS} font-mono text-xs`}
                            >
                              {[45, 60, 75, 90, 120, 135, 150, 180, 240, 360, 480].map((min) => (
                                <option key={min} value={min}>{formatDurationMinutes(min)}</option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="hidden md:block text-[10px] font-mono text-neutral-500 pb-2.5 text-right">
                            FINAL
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {legs.length < 3 && (
                  <button type="button" onClick={addLeg} className={`${COCKPIT_BTN_GHOST} w-full`}>
                    <Plus className="h-3.5 w-3.5" />
                    Add Connecting Leg ({legs.length}/3)
                  </button>
                )}
              </>
            )}

            {activeTab === 'timeline' && computed && (
              <div className="space-y-3">
                {computed.hasTightConnection && (
                  <div className="flex items-start gap-2 border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                    <span>Tight connection warning: one or more layovers are under 90 minutes.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
                  <div className="bg-neutral-900/50 p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Final Arrival</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {computed.legs[computed.legs.length - 1].arrLocalStr}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {computed.legs[computed.legs.length - 1].arrDateStr} · {computed.legs[computed.legs.length - 1].to.code}
                    </div>
                  </div>
                  <div className="bg-neutral-900/50 p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Day Rollover</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {formatDayShift(computed.finalDayShift)}
                    </div>
                    <div className="text-[11px] text-neutral-400">vs {computed.legs[0].from.code} departure</div>
                  </div>
                  <div className="bg-neutral-900/50 p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500">Door-to-Door</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {formatDurationMinutes(computed.totalMinutes)}
                    </div>
                    <div className="text-[11px] text-neutral-400">{computed.legs.length} leg(s)</div>
                  </div>
                </div>

                <div className="space-y-2">
                  {computed.legs.map((c, idx) => (
                    <div key={c.leg.id} className="space-y-2">
                      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3 border border-white/10 bg-neutral-950 p-3.5">
                        <div>
                          <div className="text-[10px] uppercase text-neutral-500">Depart · Leg {idx + 1}</div>
                          <div className="font-mono text-xl font-bold text-white tabular-nums">{c.depLocalStr}</div>
                          <div className="text-xs text-neutral-300">{c.from.code} — {c.from.city}</div>
                          <div className="font-mono text-[10px] text-neutral-500">{c.depDateStr} · {getTimezoneOffsetString(c.from.timezone, c.depUtc)}</div>
                        </div>
                        <div className="flex flex-col items-center text-neutral-500">
                          <Plane className="h-4 w-4 text-white mb-0.5" />
                          <span className="font-mono text-[11px]">{formatDurationMinutes(c.legDurationMinutes)}</span>
                        </div>
                        <div className="md:text-right">
                          <div className="text-[10px] uppercase text-neutral-500">
                            Arrive {c.dayShiftFromLeg1 !== 0 && <span className="ml-1 bg-white/10 px-1 font-mono text-white">{formatDayShift(c.dayShiftFromLeg1)}</span>}
                          </div>
                          <div className="font-mono text-xl font-bold text-white tabular-nums">{c.arrLocalStr}</div>
                          <div className="text-xs text-neutral-300">{c.to.code} — {c.to.city}</div>
                          <div className="font-mono text-[10px] text-neutral-500">{c.arrDateStr} · {getTimezoneOffsetString(c.to.timezone, c.arrUtc)}</div>
                        </div>
                      </div>
                      {c.layoverMinutes > 0 && (
                        <div className={`ml-4 border-l-2 pl-3 py-1 text-xs flex items-center gap-2 ${c.tightConnection ? 'border-amber-500 text-amber-300' : 'border-white/20 text-neutral-400'}`}>
                          <Clock className="h-3 w-3" />
                          Layover at <Link href={`/airport/${c.to.code}`} className="underline text-white">{c.to.code}</Link> · {formatDurationMinutes(c.layoverMinutes)}
                          {c.tightConnection && <span className="font-mono text-[10px] uppercase">[Tight]</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <CockpitFooterBar
            left={
              computed ? (
                <span className="font-mono text-[11px] tabular-nums">
                  {formatDurationMinutes(computed.totalMinutes)} door-to-door ({formatDurationMinutes(computed.totalFlightMinutes)} air)
                </span>
              ) : (
                <span>UTC flight math</span>
              )
            }
            right={
              <>
                <button type="button" onClick={copyItinerary} className={COCKPIT_BTN_GHOST}>
                  {copiedKey === 'itinerary' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'itinerary' ? 'Copied' : 'Copy'}
                </button>
                <button type="button" onClick={copyShareUrl} className={COCKPIT_BTN_GHOST}>
                  {copiedKey === 'share' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                  {copiedKey === 'share' ? 'Linked' : 'Share'}
                </button>
                <button type="button" onClick={downloadItineraryIcs} className={COCKPIT_BTN_PRIMARY}>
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
