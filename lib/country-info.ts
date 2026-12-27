export interface CountryInfo {
  code: string;
  weekend: string;
  workweek: string;
  travelTip: string;
}

export const countryInfo: Record<string, CountryInfo> = {
  Argentina: {
    code: 'AR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Argentina uses UTC-03:00 year-round without DST. Business days often start slightly later and dinner runs late.',
  },
  Australia: {
    code: 'AU',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Australian states do not all follow the same daylight-saving policy, so use the destination city rather than "Australia time".',
  },
  Austria: {
    code: 'AT',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Vienna follows Central European Time (CET/CEST). Most retail stores close on Sundays and public holidays.',
  },
  Brazil: {
    code: 'BR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Brazil spans multiple time zones, though São Paulo and Rio de Janeiro share Brasília Time (UTC-03:00) with no DST.',
  },
  Canada: {
    code: 'CA',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Canada spans six main time zones with regional DST exceptions such as Saskatchewan. Always confirm the city.',
  },
  China: {
    code: 'CN',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'China observes a single national time zone (UTC+08:00) with no DST, despite its wide east-west geography.',
  },
  'Czech Republic': {
    code: 'CZ',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Prague observes European CET/CEST transition dates on the last Sundays of March and October.',
  },
  Denmark: {
    code: 'DK',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Danish offices often start around 08:00 and finish earlier on Fridays; check European summer-time changes.',
  },
  Egypt: {
    code: 'EG',
    weekend: 'Friday and Saturday',
    workweek: 'Sunday–Thursday',
    travelTip: 'Egypt observes Daylight Saving Time seasonally (reinstated in 2023). Confirm exact meeting offsets around late April and October.',
  },
  Finland: {
    code: 'FI',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Helsinki operates on Eastern European Time (EET/EEST), one hour ahead of Central Europe.',
  },
  France: {
    code: 'FR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Metropolitan France follows CET/CEST, though overseas territories span many additional time zones.',
  },
  Germany: {
    code: 'DE',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Long-distance transport uses local Central European time; many shops have restricted Sunday hours.',
  },
  Greece: {
    code: 'GR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Summer travel uses Eastern European Summer Time; recheck connections around European clock-change Sundays.',
  },
  'Hong Kong': {
    code: 'HK',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Hong Kong stays on UTC+08:00 all year without DST, matching Singapore and mainland China.',
  },
  India: {
    code: 'IN',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'India uses one national half-hour zone (UTC+05:30, Asia/Kolkata) year-round. Avoid writing "IST" alone in global invites.',
  },
  Indonesia: {
    code: 'ID',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Indonesia spans three time zones: Jakarta is Western Indonesia Time (WIB, UTC+07:00), while Bali is UTC+08:00.',
  },
  Israel: {
    code: 'IL',
    weekend: 'Friday and Saturday',
    workweek: 'Sunday–Thursday',
    travelTip: 'Tel Aviv follows a Sunday–Thursday standard workweek and shifts for DST on a Friday before the last Sunday of March.',
  },
  Italy: {
    code: 'IT',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Italy uses CET/CEST. Offices run full days (often 09:00–18:00), though smaller shops may take a midday break.',
  },
  Japan: {
    code: 'JP',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Rail and flight schedules use local Japan Standard Time (UTC+09:00); the country does not currently change clocks.',
  },
  Kenya: {
    code: 'KE',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Nairobi observes East Africa Time (UTC+03:00) year-round with minimal seasonal daylight variation.',
  },
  Malaysia: {
    code: 'MY',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Kuala Lumpur stays on UTC+08:00 year-round (some northern states observe a Friday–Saturday weekend).',
  },
  Mexico: {
    code: 'MX',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Mexico abolished DST for most regions including Mexico City in 2022, though northern border zones still shift with the US.',
  },
  Netherlands: {
    code: 'NL',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Amsterdam follows CET/CEST and is well aligned with Western European business hours.',
  },
  'New Zealand': {
    code: 'NZ',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Auckland shifts for Southern Hemisphere DST from late September to early April; expect International Date Line rollovers with the Americas.',
  },
  Nigeria: {
    code: 'NG',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Lagos observes West Africa Time (UTC+01:00) year-round without DST.',
  },
  Norway: {
    code: 'NO',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Oslo uses CET/CEST. Expect very long summer daylight hours and short winter days.',
  },
  Philippines: {
    code: 'PH',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Manila stays on UTC+08:00 year-round without DST and serves as a major hub for global remote teams.',
  },
  Poland: {
    code: 'PL',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Warsaw follows CET/CEST; Sunday trading bans apply to most large retail stores.',
  },
  Portugal: {
    code: 'PT',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Lisbon uses Western European Time (WET/WEST), matching London rather than Madrid or Paris.',
  },
  Qatar: {
    code: 'QA',
    weekend: 'Friday and Saturday',
    workweek: 'Sunday–Thursday',
    travelTip: 'Doha stays on UTC+03:00 year-round and follows a Sunday–Thursday workweek for most offices and government agencies.',
  },
  Russia: {
    code: 'RU',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Russia spans 11 time zones without DST. Moscow Time (UTC+03:00) is the primary reference for national rail schedules.',
  },
  Singapore: {
    code: 'SG',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Singapore observes UTC+08:00 year-round with no DST, making it a consistent bridge between Asia, Europe, and Australia.',
  },
  'South Africa': {
    code: 'ZA',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'South Africa uses UTC+02:00 all year without DST, giving stable year-round alignment with Central Europe in summer.',
  },
  'South Korea': {
    code: 'KR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Seoul operates on Korea Standard Time (UTC+09:00) year-round without DST, matching Tokyo.',
  },
  Spain: {
    code: 'ES',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Madrid uses CET/CEST. Meal and evening schedules run later than in Northern Europe.',
  },
  Sweden: {
    code: 'SE',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Stockholm follows CET/CEST; confirm summer holiday windows in July when many teams pause projects.',
  },
  Switzerland: {
    code: 'CH',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Zurich follows CET/CEST. Punctuality is prized—double-check meeting offsets around March and October DST switches.',
  },
  Thailand: {
    code: 'TH',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Bangkok stays on Indochina Time (UTC+07:00) year-round without DST.',
  },
  Turkey: {
    code: 'TR',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Turkey keeps permanent UTC+03:00 year-round (no DST since 2016), shifting its gap with Europe between winter and summer.',
  },
  'United Arab Emirates': {
    code: 'AE',
    weekend: 'Saturday and Sunday (some agencies Friday PM–Sunday)',
    workweek: 'Monday–Friday (half-day Friday for government)',
    travelTip: 'Dubai stays on Gulf Standard Time (UTC+04:00) year-round. Many private firms use a Mon–Fri week since 2022, though some keep Friday flexible.',
  },
  'United Kingdom': {
    code: 'GB',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'The UK uses GMT (UTC+00:00) in winter and BST (UTC+01:00) from the last Sunday in March to the last Sunday in October.',
  },
  'United States': {
    code: 'US',
    weekend: 'Saturday and Sunday',
    workweek: 'Monday–Friday',
    travelTip: 'Confirm the state and airport: the country spans several time zones and Arizona (except Navajo Nation) and Hawaii do not observe DST.',
  },
};

export function getCountryInfo(country: string): CountryInfo {
  return (
    countryInfo[country] || {
      code: '',
      weekend: 'Varies by local policy',
      workweek: 'Confirm locally',
      travelTip: 'Confirm the local working week, holidays, and airport timezone before travel.',
    }
  );
}
