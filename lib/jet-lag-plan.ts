import { City } from './timezone-data';
import { getTimeDifference } from './timezone-utils';

export type Chronotype = 'early' | 'normal' | 'late';
export type TripLengthMode = 'short' | 'long';

export interface RouteFlightEstimate {
  distanceKm: number;
  distanceMiles: number;
  estimatedFlightHours: number;
  direction: 'east' | 'west' | 'same';
  directionSummary: string;
}

export interface CircadianDayStep {
  dayLabel: string;
  sleepTarget: string;
  lightTiming: string;
  focus: string;
}

export interface CircadianBlock {
  type: 'seek_light' | 'avoid_light' | 'sleep' | 'meal' | 'caffeine_cutoff';
  label: string;
  window: string;
  tip: string;
}

export interface PragmaticDayPlan {
  dayIndex: number; // -2, -1, 0 (arrival), 1, 2, ...
  dayLabel: string;
  isoDate: string;
  timezoneLabel: string;
  summary: string;
  cabinTip?: string;
  blocks: CircadianBlock[];
}

/** Great-circle haversine distance in kilometers between two cities. */
export function haversineDistanceKm(a: City, b: City): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c);
}

/** Compute realistic commercial flight time and direction metadata for a city pair. */
export function getRouteFlightEstimate(departure: City, arrival: City): RouteFlightEstimate {
  const distanceKm = haversineDistanceKm(departure, arrival);
  const distanceMiles = Math.round(distanceKm * 0.621371);
  const signedDiff = getTimeDifference(departure, arrival);
  const direction: 'east' | 'west' | 'same' =
    signedDiff > 0 ? 'east' : signedDiff < 0 ? 'west' : 'same';

  const cruiseSpeed = direction === 'west' && distanceKm > 4000 ? 780 : 840;
  const rawHours = distanceKm / cruiseSpeed + 0.75;
  const estimatedFlightHours = Math.max(1.5, Math.round(rawHours * 2) / 2);

  const absHours = Number(Math.abs(signedDiff).toFixed(1));
  const directionSummary =
    direction === 'east'
      ? `Eastbound (+${absHours}h): your body clock needs to advance earlier, which typically feels harder than westbound travel.`
      : direction === 'west'
      ? `Westbound (−${absHours}h): your body clock delays later, which most travelers adjust to more smoothly.`
      : `Same UTC offset: no circadian shift is required, though flight duration can still cause travel fatigue.`;

  return {
    distanceKm,
    distanceMiles,
    estimatedFlightHours,
    direction,
    directionSummary,
  };
}

/** Backward-compatible concise day-by-day schedule for tier-1 pair pages. */
export function buildCircadianSchedule(
  departure: City,
  arrival: City,
  recoveryDays: number,
  direction: 'east' | 'west' | 'same'
): CircadianDayStep[] {
  if (direction === 'same' || recoveryDays === 0) {
    return [
      {
        dayLabel: 'Arrival Day',
        sleepTarget: `Keep your normal bedtime in ${arrival.name}`,
        lightTiming: 'Natural daylight during local morning/midday',
        focus: 'Hydrate after the flight and stretch to clear stiffness.',
      },
      {
        dayLabel: 'Day 1',
        sleepTarget: 'Normal schedule',
        lightTiming: 'Standard daylight exposure',
        focus: 'Minimal circadian disruption expected on this route.',
      },
    ];
  }

  const isEast = direction === 'east';
  const steps: CircadianDayStep[] = [
    {
      dayLabel: '2 Days Before',
      sleepTarget: isEast
        ? `Go to bed 30–60 min earlier (${departure.name} time)`
        : `Stay up 30–60 min later (${departure.name} time)`,
      lightTiming: isEast
        ? 'Bright light soon after waking; dim screens late evening'
        : 'Bright light in the late afternoon; avoid early-morning glare',
      focus: 'Start nudging circadian timing before boarding.',
    },
    {
      dayLabel: 'Flight Day',
      sleepTarget: `Switch your watch to ${arrival.name} time immediately`,
      lightTiming: isEast
        ? 'Avoid bright screens during local destination night'
        : 'Stay awake if it is still daytime at destination',
      focus: 'Drink water regularly and limit alcohol/late caffeine.',
    },
    {
      dayLabel: 'Arrival Day',
      sleepTarget: `Hold out until early local evening in ${arrival.name}`,
      lightTiming: isEast
        ? 'Seek morning outdoor sunlight; wear sunglasses late afternoon if sleepy'
        : 'Get outdoor daylight in late afternoon/early evening',
      focus: 'Eat meals on the destination schedule; cap naps at 20–30 min.',
    },
  ];

  const extraDays = Math.min(Math.max(recoveryDays, 1), 5);
  for (let d = 1; d <= extraDays; d++) {
    steps.push({
      dayLabel: `Day ${d}`,
      sleepTarget:
        d < extraDays
          ? `Consistent local bedtime in ${arrival.name}`
          : 'Target full alignment to local rhythm',
      lightTiming: isEast
        ? '30 min bright morning daylight within 1 hour of waking'
        : 'Late-afternoon outdoor walk to anchor evening melatonin delay',
      focus:
        d === 1
          ? 'Keep intense workouts or high-stakes decisions lighter if possible.'
          : d < extraDays
          ? 'Maintain steady meal times and avoid sleeping in past 9 AM.'
          : 'Resume your regular work, travel, and sleep routine.',
    });
  }

  return steps;
}

function addDaysIso(baseIso: string, delta: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function formatHourWindow(startHour: number, endHour: number): string {
  const fmt = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;
  return `${fmt(startHour)}–${fmt(endHour)}`;
}

/**
 * Pragmatic circadian plan responding directly to traveler complaints:
 * - Short trips (<= 4 days): stay anchored closer to home clock instead of disruptive 7-day pre-shifts
 * - Long trips (>= 5 days): gradual chronotype-aware light, caffeine, meal, and sleep blocks
 * - Realistic cabin notes when crew locks window shades
 */
export function buildPragmaticCircadianPlan(options: {
  departure: City;
  arrival: City;
  departureDate: string; // YYYY-MM-DD
  recoveryDays: number;
  chronotype: Chronotype;
  tripLengthMode: TripLengthMode;
}): PragmaticDayPlan[] {
  const { departure, arrival, departureDate, recoveryDays, chronotype, tripLengthMode } = options;
  const signedDiff = getTimeDifference(departure, arrival, new Date(`${departureDate}T12:00:00Z`));
  const absDiff = Math.abs(signedDiff);
  const isEast = signedDiff > 0;
  const chronoShift = chronotype === 'early' ? -1 : chronotype === 'late' ? 1 : 0;

  if (absDiff < 1) {
    return [
      {
        dayIndex: 0,
        dayLabel: 'Arrival Day',
        isoDate: departureDate,
        timezoneLabel: arrival.name,
        summary: 'Minimal offset difference — stay on your normal sleep and meal rhythm.',
        blocks: [
          { type: 'seek_light', label: 'Seek daylight', window: formatHourWindow(8 + chronoShift, 11 + chronoShift), tip: 'Step outside for fresh air after landing.' },
          { type: 'caffeine_cutoff', label: 'Caffeine cutoff', window: 'After 14:00', tip: 'Protect normal sleep quality after travel fatigue.' },
          { type: 'sleep', label: 'Normal bedtime', window: formatHourWindow(22 + chronoShift, 6 + chronoShift), tip: 'Keep your standard wake and sleep schedule.' },
        ],
      },
    ];
  }

  if (tripLengthMode === 'short') {
    return [
      {
        dayIndex: 0,
        dayLabel: 'Flight & Arrival',
        isoDate: departureDate,
        timezoneLabel: `${arrival.name} (anchored toward ${departure.name})`,
        summary: `Short trip mode (${absDiff.toFixed(1)}h gap): skip aggressive pre-flight shifting so your return home is effortless.`,
        cabinTip: 'If cabin window shades are locked down mid-flight, use a sleep mask + earplugs during your home night window and avoid bright phone screens.',
        blocks: [
          {
            type: 'caffeine_cutoff',
            label: 'Caffeine cutoff',
            window: '8h before home bedtime',
            tip: 'Keep caffeine strictly aligned with your home daytime hours.',
          },
          {
            type: 'meal',
            label: 'Light meal timing',
            window: 'Eat moderately on arrival',
            tip: 'Avoid heavy late-night dinners that clash with your body clock.',
          },
          {
            type: 'sleep',
            label: 'Core sleep anchor',
            window: `Protect 6h overlapping ${departure.name} night`,
            tip: 'Take a single 20–30 minute power nap if needed before key meetings.',
          },
        ],
      },
      {
        dayIndex: 1,
        dayLabel: 'On-Site Day 1–4',
        isoDate: addDaysIso(departureDate, 1),
        timezoneLabel: arrival.name,
        summary: 'Schedule high-focus meetings inside your natural peak energy window.',
        blocks: [
          {
            type: 'seek_light',
            label: 'Strategic daylight',
            window: isEast ? formatHourWindow(9 + chronoShift, 12 + chronoShift) : formatHourWindow(14 + chronoShift, 17 + chronoShift),
            tip: 'Moderate daylight keeps you alert without swinging your clock violently.',
          },
          {
            type: 'avoid_light',
            label: 'Dim bright screens',
            window: '2h before sleep',
            tip: 'Lower screen brightness and wear blue-light glasses in hotel lighting.',
          },
          {
            type: 'meal',
            label: 'Anchor meal',
            window: formatHourWindow(12, 13),
            tip: 'Consistent midday meals keep digestion stable across a brief trip.',
          },
        ],
      },
    ];
  }

  // Long trip mode (>= 5 days): gradual shift before flight + structured recovery
  const days: PragmaticDayPlan[] = [
    {
      dayIndex: -2,
      dayLabel: '2 Days Before',
      isoDate: addDaysIso(departureDate, -2),
      timezoneLabel: departure.name,
      summary: isEast
        ? 'Nudge your rhythm 45–60 minutes earlier — no extreme 3 AM alarms required.'
        : 'Stay up 45–60 minutes later to soften the westward shift.',
      blocks: [
        {
          type: 'seek_light',
          label: 'Seek bright light',
          window: isEast ? formatHourWindow(7 + chronoShift, 9 + chronoShift) : formatHourWindow(17 + chronoShift, 19 + chronoShift),
          tip: 'Outdoor daylight is far stronger than indoor lamps.',
        },
        {
          type: 'caffeine_cutoff',
          label: 'Caffeine cutoff',
          window: isEast ? '13:00 local' : '16:00 local',
          tip: 'Protects deep sleep so the earlier/later shift sticks.',
        },
        {
          type: 'sleep',
          label: 'Target bedtime',
          window: isEast ? formatHourWindow(21 + chronoShift, 5 + chronoShift) : formatHourWindow(23 + chronoShift, 7 + chronoShift),
          tip: 'Keep bedroom cool and dark.',
        },
      ],
    },
    {
      dayIndex: -1,
      dayLabel: 'Flight Day',
      isoDate: addDaysIso(departureDate, -1),
      timezoneLabel: `En route to ${arrival.name}`,
      summary: `Switch your watch to ${arrival.name} time once seated and align snacks/sleep to the destination clock.`,
      cabinTip: 'Window shades often stay shut on long-haul daytime legs — turn up a bright tablet screen only during your target "seek light" window, and wear an eye mask when avoiding light.',
      blocks: [
        {
          type: isEast ? 'avoid_light' : 'seek_light',
          label: isEast ? 'Avoid bright light / sleep mask' : 'Stay alert & lightly lit',
          window: `During ${arrival.name} night hours`,
          tip: isEast ? 'Resting during destination night makes arrival morning manageable.' : 'Save deep sleep until evening in your destination zone.',
        },
        {
          type: 'meal',
          label: 'Destination meal shift',
          window: 'Eat at destination breakfast/lunch time',
          tip: 'Skip extra airline meal trays that land during destination sleep hours.',
        },
        {
          type: 'caffeine_cutoff',
          label: 'No coffee / alcohol late',
          window: '8h before destination sleep',
          tip: 'Hydrate with water and electrolytes instead of cabin wine.',
        },
      ],
    },
  ];

  const totalRecovery = Math.min(Math.max(recoveryDays, 1), 4);
  for (let i = 0; i < totalRecovery; i++) {
    const label = i === 0 ? 'Arrival Day' : `Recovery Day ${i}`;
    days.push({
      dayIndex: i,
      dayLabel: label,
      isoDate: addDaysIso(departureDate, i),
      timezoneLabel: arrival.name,
      summary:
        i === 0
          ? `Hold out until local evening in ${arrival.name}; cap any nap at 25 minutes.`
          : i < totalRecovery - 1
          ? 'Reinforce destination morning/evening cues with steady light and meals.'
          : 'Most travelers feel aligned to the local rhythm by today.',
      blocks: [
        {
          type: 'seek_light',
          label: 'Outdoor daylight',
          window: isEast
            ? formatHourWindow(7 + chronoShift, 10 + chronoShift)
            : formatHourWindow(16 + chronoShift, 19 + chronoShift),
          tip: isEast
            ? 'Morning sunlight pulls your internal clock forward.'
            : 'Late-afternoon light delays melatonin release smoothly.',
        },
        {
          type: 'avoid_light',
          label: isEast ? 'Wear sunglasses late afternoon' : 'Avoid harsh pre-dawn light',
          window: isEast ? '17:00–19:00' : 'Before 08:00',
          tip: 'Prevents accidentally pushing your clock the wrong way.',
        },
        {
          type: 'caffeine_cutoff',
          label: 'Caffeine cutoff',
          window: formatHourWindow(13 + chronoShift, 14 + chronoShift),
          tip: 'No coffee or energy drinks after early afternoon.',
        },
        {
          type: 'meal',
          label: 'Destination breakfast & dinner',
          window: `${formatHourWindow(7, 9)} / ${formatHourWindow(18, 20)}`,
          tip: 'Meal timing reinforces liver and gut circadian clocks alongside light.',
        },
        {
          type: 'sleep',
          label: 'Target sleep window',
          window: formatHourWindow(22 + chronoShift, 6 + chronoShift),
          tip: 'Aim for consistent wake time even after a restless night.',
        },
      ],
    });
  }

  return days;
}

/** Generate a valid downloadable .ics calendar file from a pragmatic jet lag plan. */
export function buildJetLagIcs(
  departure: City,
  arrival: City,
  plan: PragmaticDayPlan[]
): string {
  const escape = (text: string) => text.replace(/[\r\n,;]/g, ' ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TimePilot//JetLagPlanner//EN',
    `X-WR-CALNAME:Jet Lag Plan ${escape(departure.name)} to ${escape(arrival.name)}`,
  ];

  plan.forEach((day, idx) => {
    const dt = day.isoDate.replace(/-/g, '');
    const nextIso = addDaysIso(day.isoDate, 1).replace(/-/g, '');
    const details = day.blocks
      .map((b) => `${b.label} (${b.window}): ${b.tip}`)
      .join(' | ');
    lines.push(
      'BEGIN:VEVENT',
      `UID:timepilot-jetlag-${dt}-${idx}@timepilot`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${nextIso}`,
      `SUMMARY:${escape(`Jet Lag · ${day.dayLabel} (${departure.name} -> ${arrival.name})`)}`,
      `DESCRIPTION:${escape(`${day.summary} — ${details}. Non-medical lifestyle guidance.`)}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
