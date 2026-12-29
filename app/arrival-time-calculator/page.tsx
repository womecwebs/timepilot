'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AIRPORTS, AirportEntry, getAirportByCode, searchAirports } from '@/lib/airports-data';
import { zonedDateTimeToUtc, getTimezoneOffsetString } from '@/lib/timezone-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

interface FlightLeg {
  id: number;
  fromCode: string;
  toCode: string;
  flightHours: number;
  flightMinutes: number;
  layoverMinutesAfter: number; // ignored on final leg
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
    <div className="relative space-y-1.5">
      <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-10 rounded-md border border-input bg-background px-3 text-left text-sm flex items-center justify-between gap-2 hover:border-foreground/50 transition-colors"
      >
        <span className="truncate">
          {selected ? (
            <>
              <span className="font-mono font-bold mr-2">{selected.code}</span>
              <span className="text-muted-foreground">{selected.city}</span>
            </>
          ) : (
            <span className="text-muted-foreground">Select airport or city…</span>
          )}
        </span>
        <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      </button>

      {selected && (
        <div className="text-[11px] text-muted-foreground truncate">
          {selected.name} · {selected.timezone}
        </div>
      )}

      {open && (
        <div className="absolute z-40 mt-1 w-full min-w-[260px] rounded-md border border-neutral-300 dark:border-neutral-700 bg-background shadow-xl p-2 space-y-1">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type IATA (JFK, LHR) or city…"
            className="w-full h-8 rounded border border-input bg-muted/40 px-2.5 text-xs focus:outline-none focus:border-foreground"
          />
          <div className="max-h-52 overflow-y-auto divide-y divide-border">
            {matches.map((airport) => (
              <button
                key={airport.code}
                type="button"
                onClick={() => {
                  onChange(airport.code);
                  setQuery('');
                  setOpen(false);
                }}
                className="w-full px-2.5 py-2 text-left text-xs hover:bg-muted transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold mr-1.5">{airport.code}</span>
                  <span className="font-medium">{airport.city}</span>
                  <div className="text-[11px] text-muted-foreground truncate">{airport.name}</div>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                  {airport.countryCode}
                </span>
              </button>
            ))}
            {matches.length === 0 && (
              <div className="px-2.5 py-3 text-xs text-muted-foreground text-center">
                No matching airport in index.
              </div>
            )}
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] text-muted-foreground hover:text-foreground px-2 py-0.5"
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
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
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
  {
    label: 'LHR → JFK (Nonstop)',
    legs: [{ from: 'LHR', to: 'JFK', h: 8, m: 0 }],
  },
  {
    label: 'JFK → DXB → SIN (1 Stop)',
    legs: [
      { from: 'JFK', to: 'DXB', h: 12, m: 30, layover: 150 },
      { from: 'DXB', to: 'SIN', h: 7, m: 30 },
    ],
  },
  {
    label: 'SFO → NRT → SYD (Tight Test)',
    legs: [
      { from: 'SFO', to: 'NRT', h: 11, m: 15, layover: 70 },
      { from: 'NRT', to: 'SYD', h: 9, m: 45 },
    ],
  },
  {
    label: 'LAX → LHR → BOM (1 Stop)',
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
    } else {
      const from = params.get('from');
      const to = params.get('to');
      if (from && to && getAirportByCode(from) && getAirportByCode(to)) {
        setLegs([
          {
            id: 1,
            fromCode: from.toUpperCase(),
            toCode: to.toUpperCase(),
            flightHours: 8,
            flightMinutes: 0,
            layoverMinutesAfter: 0,
          },
        ]);
      }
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
      // Keep chained airport codes synchronized when changing arrival airport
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
    const defaultNext = AIRPORTS.find(
      (a) => a.code !== prev.toCode && a.code !== prev.fromCode
    )?.code ?? 'SIN';
    setLegs((curr) => [
      ...curr.map((l, i) =>
        i === curr.length - 1 && l.layoverMinutesAfter === 0
          ? { ...l, layoverMinutesAfter: 120 }
          : l
      ),
      {
        id: Date.now(),
        fromCode: prev.toCode,
        toCode: defaultNext,
        flightHours: 6,
        flightMinutes: 0,
        layoverMinutesAfter: 0,
      },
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

  const buildShareUrl = () => {
    const encodedLegs = legs
      .map(
        (l, idx) =>
          `${l.fromCode}-${l.toCode}-${l.flightHours * 60 + l.flightMinutes}-${
            idx < legs.length - 1 ? l.layoverMinutesAfter : 0
          }`
      )
      .join('|');
    const url = new URL(window.location.href);
    url.searchParams.set('date', departureDate);
    url.searchParams.set('time', departureTime);
    url.searchParams.set('legs', encodedLegs);
    url.searchParams.delete('from');
    url.searchParams.delete('to');
    return url.toString();
  };

  const copyItinerary = async () => {
    if (!computed) return;
    const lines = [
      `Flight Itinerary (${departureDate})`,
      ...computed.legs.flatMap((c, idx) => {
        const legLine = `Leg ${idx + 1}: ${c.from.code} (${c.depLocalStr}, ${c.depDateStr}) → ${
          c.to.code
        } (${c.arrLocalStr}, ${c.arrDateStr}) · ${formatDurationMinutes(c.legDurationMinutes)}${
          c.dayShiftFromLeg1 !== 0 ? ` [${formatDayShift(c.dayShiftFromLeg1)}]` : ''
        }`;
        if (c.layoverMinutes > 0) {
          return [
            legLine,
            `  Layover in ${c.to.city} (${c.to.code}): ${formatDurationMinutes(c.layoverMinutes)}${
              c.tightConnection ? ' [TIGHT CONNECTION]' : ''
            }`,
          ];
        }
        return [legLine];
      }),
      `Total journey: ${formatDurationMinutes(computed.totalMinutes)} (${formatDurationMinutes(
        computed.totalFlightMinutes
      )} flying + ${formatDurationMinutes(computed.totalLayoverMinutes)} layovers)`,
      `Final arrival day shift: ${formatDayShift(computed.finalDayShift)}`,
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopiedKey('itinerary');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyShareUrl = async () => {
    const url = buildShareUrl();
    window.history.replaceState({}, '', url);
    await navigator.clipboard.writeText(url);
    setCopiedKey('share');
    setTimeout(() => setCopiedKey(null), 2000);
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
    setLegs((prev) =>
      prev.map((leg, idx) =>
        idx < prev.length - 1 ? { ...leg, layoverMinutesAfter: minutes } : leg
      )
    );
  };

  const downloadItineraryIcs = () => {
    if (!computed) return;
    const fmt = (d: Date) =>
      d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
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
        `DESCRIPTION:Leg ${idx + 1} (${c.from.city} to ${c.to.city}) · Duration ${formatDurationMinutes(c.legDurationMinutes)}`,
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
      {/* Dark-First Hero Header */}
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

      {/* Builder Card */}
      <Card className="mb-8 border-neutral-200 dark:border-neutral-800">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Build Your Itinerary</CardTitle>
            <CardDescription>
              Set your departure date, time, and 1–3 connecting flight legs.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => applyPreset(route)}
                className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-neutral-900/80 px-2.5 py-1 text-[11px] font-medium hover:border-foreground transition-colors"
              >
                {route.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Mode + Buffer Presets + Reverse Return */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setCalcMode('depart')}
                className={`px-3 py-1 font-medium transition-colors ${calcMode === 'depart' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Depart at X
              </button>
              <button
                type="button"
                onClick={() => setCalcMode('arrive')}
                className={`px-3 py-1 font-medium transition-colors ${calcMode === 'arrive' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Arrive by X (Reverse)
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {legs.length > 1 && (
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-muted-foreground mr-1">Buffer:</span>
                  {[60, 90, 180].map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => applyBufferPreset(min)}
                      className="border border-border bg-muted/30 px-2 py-0.5 font-mono hover:border-foreground"
                    >
                      {min}m
                    </button>
                  ))}
                </div>
              )}
              <Button variant="outline" size="sm" type="button" onClick={duplicateReturnTrip} className="h-7 text-xs">
                <ArrowLeftRight className="mr-1.5 h-3 w-3" />
                Flip Return
              </Button>
            </div>
          </div>

          {/* Leg 1 Departure or Final Arrival Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-border">
            <div className="space-y-1.5">
              <label htmlFor="arr-dep-date" className="text-sm font-medium">
                {calcMode === 'arrive' ? 'Target Arrival Date (Final Airport)' : 'Leg 1 Departure Date (Local Airport)'}
              </label>
              <input
                id="arr-dep-date"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="arr-dep-time" className="text-sm font-medium">
                {calcMode === 'arrive' ? 'Target Arrival Time (24-Hour Local)' : 'Leg 1 Departure Time (24-Hour Local)'}
              </label>
              <input
                id="arr-dep-time"
                type="time"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>

          {/* Flight Legs */}
          <div className="space-y-5">
            {legs.map((leg, index) => (
              <div
                key={leg.id}
                className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-background text-xs font-mono">
                      {index + 1}
                    </span>
                    Flight Leg {index + 1}
                  </div>
                  {legs.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      onClick={() => removeLeg(leg.id)}
                      className="text-muted-foreground hover:text-red-500 h-8 px-2"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AirportPicker
                    label="From (IATA / City)"
                    value={leg.fromCode}
                    onChange={(code) => updateLeg(leg.id, { fromCode: code })}
                  />
                  <AirportPicker
                    label="To (IATA / City)"
                    value={leg.toCode}
                    onChange={(code) => updateLeg(leg.id, { toCode: code })}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Flight Hours
                    </label>
                    <select
                      value={leg.flightHours}
                      onChange={(e) =>
                        updateLeg(leg.id, { flightHours: parseInt(e.target.value, 10) })
                      }
                      className="w-full h-9 rounded-md border border-input bg-background px-2.5 text-sm"
                    >
                      {Array.from({ length: 21 }, (_, h) => (
                        <option key={h} value={h}>
                          {h}h
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Minutes
                    </label>
                    <select
                      value={leg.flightMinutes}
                      onChange={(e) =>
                        updateLeg(leg.id, { flightMinutes: parseInt(e.target.value, 10) })
                      }
                      className="w-full h-9 rounded-md border border-input bg-background px-2.5 text-sm"
                    >
                      {[0, 15, 30, 45].map((m) => (
                        <option key={m} value={m}>
                          {String(m).padStart(2, '0')}m
                        </option>
                      ))}
                    </select>
                  </div>

                  {index < legs.length - 1 && (
                    <div className="space-y-1.5 col-span-2 sm:col-span-1">
                      <label className="text-xs font-medium text-muted-foreground">
                        Layover After Leg {index + 1}
                      </label>
                      <select
                        value={leg.layoverMinutesAfter}
                        onChange={(e) =>
                          updateLeg(leg.id, {
                            layoverMinutesAfter: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full h-9 rounded-md border border-input bg-background px-2.5 text-sm"
                      >
                        {[45, 60, 75, 90, 105, 120, 135, 150, 180, 240, 300, 360, 480, 600, 720].map(
                          (min) => (
                            <option key={min} value={min}>
                              {formatDurationMinutes(min)} {min < 90 ? '(Tight)' : ''}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {legs.length < 3 && (
            <Button variant="outline" type="button" onClick={addLeg} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Add Connecting Leg ({legs.length}/3)
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Computed Timeline */}
      {computed && (
        <Card className="mb-12 border-neutral-300 dark:border-neutral-700">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Door-to-Door Arrival Timeline</CardTitle>
              <CardDescription>
                Total journey:{' '}
                <strong className="text-foreground">
                  {formatDurationMinutes(computed.totalMinutes)}
                </strong>{' '}
                ({formatDurationMinutes(computed.totalFlightMinutes)} in the air
                {computed.totalLayoverMinutes > 0
                  ? ` + ${formatDurationMinutes(computed.totalLayoverMinutes)} layovers`
                  : ''}
                )
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={downloadItineraryIcs}>
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Export .ics
              </Button>
              <Button variant="outline" size="sm" onClick={copyItinerary}>
                {copiedKey === 'itinerary' ? (
                  <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                )}
                {copiedKey === 'itinerary' ? 'Copied' : 'Copy Itinerary'}
              </Button>
              <Button variant="outline" size="sm" onClick={copyShareUrl}>
                {copiedKey === 'share' ? (
                  <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Share2 className="mr-1.5 h-3.5 w-3.5" />
                )}
                {copiedKey === 'share' ? 'Link Copied' : 'Share URL'}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {computed.hasTightConnection && (
              <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Tight connection warning:</strong> One or more layovers are under 90
                  minutes. Factor in passport control, terminal changes, and potential inbound
                  delays.
                </span>
              </div>
            )}

            {/* Headline Arrival Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-lg border border-border bg-muted/40">
                <div className="text-xs text-muted-foreground mb-1">Final Arrival (Local)</div>
                <div className="text-2xl font-bold font-mono">
                  {computed.legs[computed.legs.length - 1].arrLocalStr}
                </div>
                <div className="text-xs text-muted-foreground">
                  {computed.legs[computed.legs.length - 1].arrDateStr} ·{' '}
                  {computed.legs[computed.legs.length - 1].to.code}
                </div>
              </div>
              <div className="p-4 rounded-lg border border-border bg-muted/40">
                <div className="text-xs text-muted-foreground mb-1">Day Rollover</div>
                <div className="text-2xl font-bold font-mono">
                  {formatDayShift(computed.finalDayShift)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Compared to {computed.legs[0].from.code} departure day
                </div>
              </div>
              <div className="p-4 rounded-lg border border-border bg-muted/40">
                <div className="text-xs text-muted-foreground mb-1">Door-to-Door</div>
                <div className="text-2xl font-bold font-mono">
                  {formatDurationMinutes(computed.totalMinutes)}
                </div>
                <div className="text-xs text-muted-foreground">
                  {computed.legs.length} {computed.legs.length === 1 ? 'leg' : 'legs'}
                </div>
              </div>
            </div>

            {/* Per-leg breakdown */}
            <div className="space-y-3">
              {computed.legs.map((c, idx) => (
                <div key={c.leg.id} className="space-y-3">
                  <div className="rounded-lg border border-border bg-background p-4 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">
                        Depart · Leg {idx + 1}
                      </div>
                      <div className="text-2xl font-bold font-mono">{c.depLocalStr}</div>
                      <div className="text-sm font-medium">
                        {c.from.code} — {c.from.city}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {c.depDateStr} · {getTimezoneOffsetString(c.from.timezone, c.depUtc)}
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center text-muted-foreground px-3">
                      <Plane className="h-5 w-5 text-foreground mb-1" />
                      <span className="text-xs font-mono">
                        {formatDurationMinutes(c.legDurationMinutes)}
                      </span>
                    </div>

                    <div className="md:text-right">
                      <div className="text-xs text-muted-foreground mb-0.5 flex md:justify-end items-center gap-2">
                        <span>Arrive</span>
                        {c.dayShiftFromLeg1 !== 0 && (
                          <span className="rounded bg-neutral-200 dark:bg-neutral-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-foreground">
                            {formatDayShift(c.dayShiftFromLeg1)}
                          </span>
                        )}
                      </div>
                      <div className="text-2xl font-bold font-mono">{c.arrLocalStr}</div>
                      <div className="text-sm font-medium">
                        {c.to.code} — {c.to.city}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {c.arrDateStr} · {getTimezoneOffsetString(c.to.timezone, c.arrUtc)}
                      </div>
                    </div>
                  </div>

                  {c.layoverMinutes > 0 && (
                    <div
                      className={`ml-4 pl-4 border-l-2 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                        c.tightConnection
                          ? 'border-amber-500 text-amber-300'
                          : 'border-neutral-700 text-muted-foreground'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" />
                        Layover at{' '}
                        <Link
                          href={`/airport/${c.to.code}`}
                          className="underline hover:text-foreground font-medium"
                        >
                          {c.to.code} ({c.to.city})
                        </Link>{' '}
                        — <strong>{formatDurationMinutes(c.layoverMinutes)}</strong>
                        {c.nextDepLocalStr ? ` · next board around ${c.nextDepLocalStr} local` : ''}
                      </span>
                      {c.tightConnection && (
                        <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                          Tight Connection
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      </FocusToolShell>
    </main>
  );
}
