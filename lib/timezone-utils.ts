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

// Calculate working hours overlap between two cities
export function calculateWorkingHoursOverlap(
  city1: City,
  city2: City,
  date: Date = new Date()
): { start: string; end: string; hours: number }[] {
  const overlaps: { start: string; end: string; hours: number }[] = [];

  // Convert city1 business hours to city2 timezone
  const city1StartHour = parseInt(city1.businessHoursStart.split(':')[0]);
  const city1EndHour = parseInt(city1.businessHoursEnd.split(':')[0]);
  const city2StartHour = parseInt(city2.businessHoursStart.split(':')[0]);
  const city2EndHour = parseInt(city2.businessHoursEnd.split(':')[0]);

  const timeDiff = getTimeDifference(city1, city2, date);

  // City1's business hours in City2's timezone
  const city1StartInCity2 = city1StartHour + timeDiff;
  const city1EndInCity2 = city1EndHour + timeDiff;

  // Find overlap
  const overlapStart = Math.max(city1StartInCity2, city2StartHour);
  const overlapEnd = Math.min(city1EndInCity2, city2EndHour);

  if (overlapStart < overlapEnd) {
    overlaps.push({
      start: `${overlapStart.toString().padStart(2, '0')}:00`,
      end: `${overlapEnd.toString().padStart(2, '0')}:00`,
      hours: overlapEnd - overlapStart
    });
  }

  return overlaps;
}

// Check if it's currently business hours in a city
export function isBusinessHours(city: City): boolean {
  const now = getCurrentTime(city.timezone);
  const currentHour = now.getHours();
  const startHour = parseInt(city.businessHoursStart.split(':')[0]);
  const endHour = parseInt(city.businessHoursEnd.split(':')[0]);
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
  recommendations: string[];
} {
  const timezoneDiff = Math.abs(getTimeDifference(departureCity, arrivalCity));

  let severity: 'none' | 'mild' | 'moderate' | 'severe';
  let recoveryDays: number;
  let recommendations: string[] = [];

  if (timezoneDiff <= 2) {
    severity = 'none';
    recoveryDays = 0;
    recommendations = ['No significant jet lag expected. Enjoy your trip!'];
  } else if (timezoneDiff <= 4) {
    severity = 'mild';
    recoveryDays = 1;
    recommendations = [
      'Adjust your sleep schedule a few days before traveling',
      'Stay hydrated during the flight',
      'Get sunlight exposure upon arrival'
    ];
  } else if (timezoneDiff <= 8) {
    severity = 'moderate';
    recoveryDays = Math.ceil(timezoneDiff / 2);
    recommendations = [
      'Start adjusting your sleep schedule 3-4 days before departure',
      'Consider taking melatonin supplements',
      'Avoid caffeine and alcohol during the flight',
      'Stay hydrated and move around during the flight',
      'Upon arrival, adapt to local meal times immediately'
    ];
  } else {
    severity = 'severe';
    recoveryDays = Math.ceil(timezoneDiff / 1.5);
    recommendations = [
      'Begin adjusting sleep schedule a week before travel',
      'Consider arriving a day early to recover',
      'Use light therapy: bright light in the morning if traveling west, in the evening if traveling east',
      'Take short naps (20-30 minutes) during the day',
      'Stay hydrated and avoid alcohol',
      'Plan lighter activities for the first few days'
    ];
  }

  return {
    timezoneCrossed: Math.round(timezoneDiff),
    severity,
    recoveryDays,
    recommendations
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

  const timeDiff = getUTCOffsetString(getTimeDifference(departureCity, arrivalCity, departureTime));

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
  // Simplified calculation - for production, use a proper library
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));

  const declination = -23.45 * Math.cos((360 / 365) * (dayOfYear + 10) * Math.PI / 180);
  const hourAngle = Math.acos(-Math.tan(latitude * Math.PI / 180) * Math.tan(declination * Math.PI / 180)) * 180 / Math.PI / 15;

  const solarNoon = 12 - longitude / 15 + getTimezoneOffset(timezone, date);
  const sunrise = solarNoon - hourAngle;
  const sunset = solarNoon + hourAngle;

  const formatHour = (hour: number): string => {
    const h = Math.floor(hour);
    const m = Math.round((hour - h) * 60);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h > 12 ? h - 12 : h;
    return `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return {
    sunrise: formatHour(Math.max(0, sunrise)),
    sunset: formatHour(Math.min(24, sunset))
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
      const startHour = parseInt(city.businessHoursStart.split(':')[0]);
      const endHour = parseInt(city.businessHoursEnd.split(':')[0]);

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
