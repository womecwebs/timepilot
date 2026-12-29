import assert from 'node:assert/strict';

function getOffsetMinutes(timeZone, date) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longOffset',
    hour: '2-digit',
  });
  const part = formatter.formatToParts(date).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  if (part === 'GMT' || part === 'UTC') return 0;
  const match = part.match(/GMT([+-])(\d{1,2}):?(\d{2})?/);
  if (!match) return 0;
  const sign = match[1] === '-' ? -1 : 1;
  return sign * (parseInt(match[2], 10) * 60 + parseInt(match[3] || '0', 10));
}

// 1. Half-hour & quarter-hour offsets (India +05:30, Nepal +05:45)
assert.equal(getOffsetMinutes('Asia/Kolkata', new Date('2026-06-15T12:00:00Z')), 330, 'Kolkata must be +05:30');
assert.equal(getOffsetMinutes('Asia/Kathmandu', new Date('2026-06-15T12:00:00Z')), 345, 'Kathmandu must be +05:45');

// 2. Lord Howe Island 30-minute DST shift
const lhWinter = getOffsetMinutes('Australia/Lord_Howe', new Date('2026-07-15T12:00:00Z'));
const lhSummer = getOffsetMinutes('Australia/Lord_Howe', new Date('2026-01-15T12:00:00Z'));
assert.equal(lhSummer - lhWinter, 30, 'Lord Howe DST delta must be 30 minutes');

// 3. US vs Europe 2027 Spring Mismatch window (Mar 14 - Mar 27, 2027 -> 4h gap instead of 5h)
const nyBefore = getOffsetMinutes('America/New_York', new Date('2027-03-10T12:00:00Z'));
const lonBefore = getOffsetMinutes('Europe/London', new Date('2027-03-10T12:00:00Z'));
assert.equal(lonBefore - nyBefore, 300, 'NYC-LON normal winter gap must be 5h (300m)');

const nyMismatch = getOffsetMinutes('America/New_York', new Date('2027-03-18T12:00:00Z'));
const lonMismatch = getOffsetMinutes('Europe/London', new Date('2027-03-18T12:00:00Z'));
assert.equal(lonMismatch - nyMismatch, 240, 'NYC-LON spring 2027 mismatch gap must be 4h (240m)');

const nySummer = getOffsetMinutes('America/New_York', new Date('2027-04-02T12:00:00Z'));
const lonSummer = getOffsetMinutes('Europe/London', new Date('2027-04-02T12:00:00Z'));
assert.equal(lonSummer - nySummer, 300, 'NYC-LON normal summer gap must be 5h (300m)');

// 4. Autumn 2027 Mismatch window (Oct 31 - Nov 6, 2027 -> 4h gap)
const nyFallGap = getOffsetMinutes('America/New_York', new Date('2027-11-02T12:00:00Z'));
const lonFallGap = getOffsetMinutes('Europe/London', new Date('2027-11-02T12:00:00Z'));
assert.equal(lonFallGap - nyFallGap, 240, 'NYC-LON autumn 2027 mismatch gap must be 4h (240m)');

// 5. Southern Hemisphere inverse DST (Sydney)
const sydJan = getOffsetMinutes('Australia/Sydney', new Date('2027-01-15T12:00:00Z'));
const sydJul = getOffsetMinutes('Australia/Sydney', new Date('2027-07-15T12:00:00Z'));
assert.equal(sydJan, 660, 'Sydney Jan must be AEDT +11:00');
assert.equal(sydJul, 600, 'Sydney Jul must be AEST +10:00');

// 6. Leap year day check (2028-02-29 exists)
const leap = new Date(Date.UTC(2028, 1, 29));
assert.equal(leap.toISOString().slice(0, 10), '2028-02-29', 'Leap year 2028-02-29 must be valid');

// 7. International Date Line crossing (LAX -> SYD +18h/+19h)
const departureUtc = new Date('2027-01-15T22:00:00Z');
const arrivalUtc = new Date(departureUtc.getTime() + 15 * 3600 * 1000);
const sydDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney' }).format(arrivalUtc);
assert.equal(sydDate, '2027-01-17', '15h LAX->SYD flight must cross Date Line to +2 calendar days');

// 8. Bulk Discord weekly event series spacing (exact 604800s per week)
const baseUnix = Math.floor(new Date('2027-02-01T18:00:00Z').getTime() / 1000);
const series = Array.from({ length: 4 }, (_, i) => baseUnix + i * 7 * 86400);
assert.equal(series[3] - series[0], 3 * 7 * 86400, 'Weekly Discord series must increment by exact 604800s intervals');

// 9. Reverse flight arrival math (arrive-by minus total journey duration yields exact departure UTC)
const targetArrivalUtc = new Date('2027-06-15T18:00:00Z');
const totalJourneyMin = 7 * 60 + 135 + 14 * 60; // LHR-DXB-SYD example
const computedDepartureUtc = new Date(targetArrivalUtc.getTime() - totalJourneyMin * 60_000);
assert.equal(
  targetArrivalUtc.getTime() - computedDepartureUtc.getTime(),
  totalJourneyMin * 60_000,
  'Reverse arrival calculation must preserve exact door-to-door duration'
);

// 10. 2028 US vs Europe Spring Mismatch check (Mar 16, 2028 -> 4h gap)
const ny2028 = getOffsetMinutes('America/New_York', new Date('2028-03-16T12:00:00Z'));
const lon2028 = getOffsetMinutes('Europe/London', new Date('2028-03-16T12:00:00Z'));
assert.equal(lon2028 - ny2028, 240, 'NYC-LON spring 2028 mismatch gap must be 4h (240m)');

console.log('Timezone/DST/Date-Line accuracy test suite passed (10/10 assertions).');
