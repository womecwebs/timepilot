import { City } from './timezone-data';

// Get current time in a specific timezone
export function getCurrentTime(timezone: string): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
}

// Format time for display
export function formatTime(date: Date, timezone?: string, format24h: boolean = false): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !format24h,
    timeZone: timezone
  };
  return date.toLocaleTimeString('en-US', options);
}

// Format short time (hours and minutes only)
export function formatShortTime(date: Date, timezone?: string, format24h: boolean = false): string {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !format24h,
    timeZone: timezone
  };
  return date.toLocaleTimeString('en-US', options);
}

// Format date for display
export function formatDate(date: Date, timezone?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: timezone
  };
  return date.toLocaleDateString('en-US', options);
}

// Format short date
export function formatShortDate(date: Date, timezone?: string): string {
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: timezone
  };
  return date.toLocaleDateString('en-US', options);
}

// Get timezone abbreviation
export function getTimezoneAbbreviation(timezone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'short'
    });
    const parts = formatter.formatToParts(new Date());
    const tzPart = parts.find(p => p.type === 'timeZoneName');
    return tzPart?.value || timezone.split('/').pop() || timezone;
  } catch {
    return timezone.split('/').pop() || timezone;
  }
}

/** Return the IANA timezone's UTC offset, in fractional hours, at an instant. */
export function getTimezoneOffset(timezone: string, date: Date = new Date()): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'longOffset',
  });
  const value = formatter.formatToParts(date).find(part => part.type === 'timeZoneName')?.value;
  if (!value || value === 'GMT') return 0;

  const match = value.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!match) throw new RangeError(`Unable to determine UTC offset for ${timezone}`);
  const minutes = Number(match[2]) * 60 + Number(match[3] || 0);
  return (match[1] === '-' ? -minutes : minutes) / 60;
}

export function getTimezoneOffsetString(timezone: string, date: Date = new Date()): string {
  return getUTCOffsetString(getTimezoneOffset(timezone, date));
}

// Get UTC offset string
export function getUTCOffsetString(offset: number): string {
  const sign = offset >= 0 ? '+' : '-';
  const absOffset = Math.abs(offset);
  const hours = Math.floor(absOffset);
  const minutes = (absOffset % 1) * 60;
  const minuteStr = minutes > 0 ? `:${minutes.toString().padStart(2, '0')}` : ':00';
  return `UTC${sign}${hours.toString().padStart(2, '0')}${minuteStr}`;
}

// Calculate time difference between two cities
export function getTimeDifference(city1: City, city2: City, date: Date = new Date()): number {
  return getTimezoneOffset(city2.timezone, date) - getTimezoneOffset(city1.timezone, date);
}

// Convert time from one timezone to another
export function convertTime(
  sourceTime: Date,
  sourceTimezone: string,
  targetTimezone: string
): Date {
  // A Date represents one instant; formatting it in targetTimezone performs the conversion.
  // sourceTimezone is retained for API compatibility and validation.
  getTimezoneOffset(sourceTimezone, sourceTime);
  getTimezoneOffset(targetTimezone, sourceTime);
  return new Date(sourceTime);
}

/** Convert wall-clock components in an IANA zone into the corresponding UTC instant. */
export function zonedDateTimeToUtc(
  parts: { year: number; month: number; day: number; hour: number; minute?: number },
  timezone: string
): Date {
  const wallClockAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute || 0
  );
  let instant = new Date(wallClockAsUtc);
  // Two passes handle offsets on the other side of a DST transition.
  for (let pass = 0; pass < 2; pass++) {
    instant = new Date(wallClockAsUtc - getTimezoneOffset(timezone, instant) * 3_600_000);
  }
  return instant;
}

export function analyzeZonedDateTime(
  parts: { year: number; month: number; day: number; hour: number; minute?: number },
  timezone: string
): { status: 'valid' | 'ambiguous' | 'nonexistent'; instants: Date[] } {
  const first = zonedDateTimeToUtc(parts, timezone);
  const requested = [parts.year, parts.month, parts.day, parts.hour, parts.minute || 0].join('-');
  const wallKey = (date: Date) => {
    const values = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone, year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(date);
    const value = (type: Intl.DateTimeFormatPartTypes) => Number(values.find(item => item.type === type)?.value);
    return [value('year'), value('month'), value('day'), value('hour'), value('minute')].join('-');
  };
  if (wallKey(first) !== requested) return { status: 'nonexistent', instants: [] };
  const candidates = [first, new Date(first.getTime() - 3_600_000), new Date(first.getTime() + 3_600_000)]
    .filter((date, index, all) => wallKey(date) === requested && all.findIndex(item => item.getTime() === date.getTime()) === index)
    .sort((a, b) => a.getTime() - b.getTime());
  return { status: candidates.length > 1 ? 'ambiguous' : 'valid', instants: candidates };
}

// Get day difference when traveling between timezones
export function getDayDifference(city1: City, city2: City): number {
  const diff = getTimeDifference(city1, city2);
  if (diff >= 12) return 1;
  if (diff <= -12) return -1;
  return 0;
}

// Parse HH:MM string into fractional hours (e.g. "09:30" -> 9.5)
export function parseTimeToHours(time: string): number {
  const [hoursStr, minutesStr = '0'] = time.split(':');
  return Number(hoursStr) + Number(minutesStr) / 60;
}

// Format fractional hours (wrapping modulo 24) as HH:MM
export function formatHoursToClock(hours: number): string {
  const totalMinutes = ((Math.round(hours * 60) % 1440) + 1440) % 1440;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// Calculate working hours overlap between two cities (returned in city1 local time)
export function calculateWorkingHoursOverlap(
  city1: City,
  city2: City,
  date: Date = new Date()
): { start: string; end: string; hours: number }[] {
  const overlaps: { start: string; end: string; hours: number }[] = [];

  const city1Start = parseTimeToHours(city1.businessHoursStart);
  const city1End = parseTimeToHours(city1.businessHoursEnd);
  const city2Start = parseTimeToHours(city2.businessHoursStart);
  const city2End = parseTimeToHours(city2.businessHoursEnd);

  // Offset from city2 back into city1's local wall-clock time
  const diffToCity1 = getTimeDifference(city2, city1, date);

  // Check previous, same, and next calendar day shifts to catch midnight wraparound
  for (const shift of [-24, 0, 24]) {
    const city2StartInCity1 = city2Start + diffToCity1 + shift;
    const city2EndInCity1 = city2End + diffToCity1 + shift;

    const overlapStart = Math.max(city1Start, city2StartInCity1);
    const overlapEnd = Math.min(city1End, city2EndInCity1);

    if (overlapStart < overlapEnd) {
      overlaps.push({
        start: formatHoursToClock(overlapStart),
        end: formatHoursToClock(overlapEnd),
        hours: Math.round((overlapEnd - overlapStart) * 100) / 100,
      });
    }
  }

  return overlaps;
}

// Check if it's currently business hours in a city
export function isBusinessHours(city: City): boolean {
  const now = getCurrentTime(city.timezone);
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const startHour = parseTimeToHours(city.businessHoursStart);
  const endHour = parseTimeToHours(city.businessHoursEnd);
  return currentHour >= startHour && currentHour < endHour;
}

// Calculate jet lag severity
export function calculateJetLag(
  departureCity: City,
  arrivalCity: City,
  flightDurationHours: number
): {
  timezoneCrossed: number;
  severity: 'none' | 'mild' | 'moderate' | 'severe';
  recoveryDays: number;
  direction: 'east' | 'west' | 'same';
  recommendations: string[];
} {
  const signedDiff = getTimeDifference(departureCity, arrivalCity);
  const timezoneDiff = Math.abs(signedDiff);
  const direction: 'east' | 'west' | 'same' =
    signedDiff > 0 ? 'east' : signedDiff < 0 ? 'west' : 'same';

  const lightTip =
    direction === 'east'
      ? 'Get bright morning sunlight after arrival (and limit bright late-evening light) to advance your clock eastward.'
      : direction === 'west'
      ? 'Seek late-afternoon and early-evening daylight after arrival to delay your clock westward.'
      : 'Get natural daylight during local daytime hours to stay energized.';

  let severity: 'none' | 'mild' | 'moderate' | 'severe';
  let recoveryDays: number;
  let recommendations: string[] = [];

  if (timezoneDiff <= 2) {
    severity = 'none';
    recoveryDays = 0;
    recommendations = ['No significant jet lag expected. Stay hydrated and enjoy your trip!'];
  } else if (timezoneDiff <= 4) {
    severity = 'mild';
    recoveryDays = 1;
    recommendations = [
      'Adjust your sleep schedule by 30-60 minutes a few days before traveling',
      'Stay hydrated during the flight',
      lightTip,
    ];
  } else if (timezoneDiff <= 8) {
    severity = 'moderate';
    recoveryDays = Math.ceil(timezoneDiff / 2);
    recommendations = [
      'Start adjusting your sleep schedule 3-4 days before departure',
      lightTip,
      'Avoid caffeine late in the trip and limit alcohol during the flight',
      'Stay hydrated and walk periodically on board',
      'Upon arrival, adapt to local meal times immediately',
    ];
  } else {
    severity = 'severe';
    recoveryDays = Math.ceil(timezoneDiff / 1.5);
    recommendations = [
      'Begin adjusting your sleep schedule 5-7 days before travel',
      'Consider arriving a day early if you have critical meetings',
      lightTip,
      'Keep daytime naps short (20-30 minutes) so night sleep stays protected',
      'Stay hydrated and limit alcohol during the flight',
      'Schedule lighter activities for the first couple of days',
    ];
  }

  if (flightDurationHours >= 10 && timezoneDiff > 2) {
    recoveryDays += 1;
    recommendations.push(
      `Long-haul flight (${Math.round(flightDurationHours)}h): allow extra recovery rest for travel fatigue alongside time-zone adjustment.`
    );
  }

  return {
    timezoneCrossed: Math.round(timezoneDiff),
    severity,
    recoveryDays,
    direction,
    recommendations,
  };
}

// Calculate arrival time given departure and flight duration
export function calculateArrivalTime(
  departureCity: City,
  arrivalCity: City,
  departureTime: Date,
  flightDurationHours: number
): {
  arrivalTime: Date;
  timeDifference: string;
  dayChange: number;
} {
  const flightDurationMs = flightDurationHours * 60 * 60 * 1000;
  const departureUtc = zonedDateTimeToUtc({
    year: departureTime.getFullYear(),
    month: departureTime.getMonth() + 1,
    day: departureTime.getDate(),
    hour: departureTime.getHours(),
    minute: departureTime.getMinutes(),
  }, departureCity.timezone);
  const arrivalTime = new Date(departureUtc.getTime() + flightDurationMs);

  const calendarKey = (date: Date, timezone: string) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone, year: 'numeric', month: 'numeric', day: 'numeric',
    }).formatToParts(date);
    const value = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find(part => part.type === type)?.value);
    return Date.UTC(value('year'), value('month') - 1, value('day'));
  };
  const dayChange = Math.round(
    (calendarKey(arrivalTime, arrivalCity.timezone) - calendarKey(departureUtc, departureCity.timezone)) / 86_400_000
  );

  const diffHours = getTimeDifference(departureCity, arrivalCity, departureUtc);
  const absHours = Number(Math.abs(diffHours).toFixed(2));
  const timeDiff =
    absHours === 0
      ? 'Same time'
      : `${diffHours > 0 ? '+' : '-'}${absHours} ${absHours === 1 ? 'hour' : 'hours'}`;

  return {
    arrivalTime,
    timeDifference: timeDiff,
    dayChange
  };
}

// Get sunrise/sunset times (approximate based on latitude)
export function getSunriseSunset(
  latitude: number,
  longitude: number,
  date: Date = new Date(),
  timezone: string = 'UTC'
): { sunrise: string; sunset: string } {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));

  const declination = -23.45 * Math.cos((360 / 365) * (dayOfYear + 10) * Math.PI / 180);
  const cosHourAngle = -Math.tan(latitude * Math.PI / 180) * Math.tan(declination * Math.PI / 180);
  if (cosHourAngle <= -1) return { sunrise: 'Midnight sun', sunset: 'Midnight sun' };
  if (cosHourAngle >= 1) return { sunrise: 'Polar night', sunset: 'Polar night' };

  const hourAngle = Math.acos(cosHourAngle) * 180 / Math.PI / 15;
  const solarNoon = 12 - longitude / 15 + getTimezoneOffset(timezone, date);
  const sunrise = solarNoon - hourAngle;
  const sunset = solarNoon + hourAngle;

  const formatHour = (hour: number): string => {
    const totalMinutes = ((Math.round(hour * 60) % 1440) + 1440) % 1440;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 || 12;
    return `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return {
    sunrise: formatHour(sunrise),
    sunset: formatHour(sunset),
  };
}

// Format duration
export function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// Get best meeting times for multiple cities
export function findBestMeetingTimes(
  cities: City[],
  meetingDuration: number = 1,
  date: Date = new Date()
): { time: string; cities: string[]; overlapHours: number }[] {
  const suggestions: { time: string; cities: string[]; overlapHours: number }[] = [];

  // Check each hour of the day (in UTC)
  for (let hour = 0; hour < 24; hour++) {
    const availableCities: string[] = [];
    let minOverlap = Infinity;

    cities.forEach(city => {
      const localHour = (hour + getTimezoneOffset(city.timezone, date) + 24) % 24;
      const startHour = parseTimeToHours(city.businessHoursStart);
      const endHour = parseTimeToHours(city.businessHoursEnd);

      if (localHour >= startHour && localHour < endHour) {
        availableCities.push(city.name);
        const remainingHours = endHour - localHour;
        minOverlap = Math.min(minOverlap, remainingHours);
      }
    });

    if (availableCities.length === cities.length && minOverlap >= meetingDuration) {
      suggestions.push({
        time: `${hour.toString().padStart(2, '0')}:00 UTC`,
        cities: availableCities,
        overlapHours: minOverlap
      });
    }
  }

  return suggestions;
}

// Check if DST is currently active
export function isDSTActive(city: City): boolean {
  const now = new Date();
  const januaryOffset = getTimezoneOffset(city.timezone, new Date(Date.UTC(now.getUTCFullYear(), 0, 15)));
  const julyOffset = getTimezoneOffset(city.timezone, new Date(Date.UTC(now.getUTCFullYear(), 6, 15)));
  const standardOffset = Math.min(januaryOffset, julyOffset);
  return getTimezoneOffset(city.timezone, now) > standardOffset;
}

export function observesDST(timezone: string, year: number = new Date().getUTCFullYear()): boolean {
  return getTimezoneOffset(timezone, new Date(Date.UTC(year, 0, 15))) !==
    getTimezoneOffset(timezone, new Date(Date.UTC(year, 6, 15)));
}

export function getNextTimezoneTransition(timezone: string, from: Date = new Date()): { at: Date; fromOffset: number; toOffset: number } | null {
  let previousDate = from;
  let previousOffset = getTimezoneOffset(timezone, previousDate);
  for (let day = 1; day <= 400; day++) {
    const candidate = new Date(from.getTime() + day * 86_400_000);
    const candidateOffset = getTimezoneOffset(timezone, candidate);
    if (candidateOffset !== previousOffset) {
      let low = previousDate.getTime(); let high = candidate.getTime();
      while (high - low > 60_000) {
        const middle = Math.floor((low + high) / 2);
        if (getTimezoneOffset(timezone, new Date(middle)) === previousOffset) low = middle; else high = middle;
      }
      return { at: new Date(high), fromOffset: previousOffset, toOffset: candidateOffset };
    }
    previousDate = candidate; previousOffset = candidateOffset;
  }
  return null;
}
