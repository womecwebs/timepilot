import { City } from './timezone-data';
import { getTimeDifference } from './timezone-utils';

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

  // Typical commercial block speed (~820 km/h cruise + 0.75h taxi/climb/descent buffer)
  // Slight headwind/tailwind adjustment: westbound long-haul routes average slightly longer.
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

/** Build a concise, direction-aware circadian recovery schedule. */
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
