import { cities, type City } from './timezone-data';
import { AIRPORTS, type AirportEntry } from './airports-data';
import { countryInfo } from './country-info';

export interface CountryHub {
  slug: string;
  countryName: string;
  code: string;
  summary: string;
  isMultiZone: boolean;
}

export const COUNTRY_HUBS: readonly CountryHub[] = [
  {
    slug: 'united-states',
    countryName: 'United States',
    code: 'US',
    summary: 'Spans six primary time zones from Eastern to Hawaii-Aleutian, with Arizona (except Navajo Nation) and Hawaii opting out of DST.',
    isMultiZone: true,
  },
  {
    slug: 'canada',
    countryName: 'Canada',
    code: 'CA',
    summary: 'Covers six main zones from Newfoundland (UTC-03:30) to Pacific, with Saskatchewan remaining on CST year-round.',
    isMultiZone: true,
  },
  {
    slug: 'australia',
    countryName: 'Australia',
    code: 'AU',
    summary: 'Uses three core zones plus half-hour South Australia (ACST/ACDT). Queensland and Western Australia do not observe DST.',
    isMultiZone: true,
  },
  {
    slug: 'brazil',
    countryName: 'Brazil',
    code: 'BR',
    summary: 'Covers four civil time zones; São Paulo and Rio de Janeiro share Brasília Time (UTC-03:00) year-round.',
    isMultiZone: true,
  },
  {
    slug: 'indonesia',
    countryName: 'Indonesia',
    code: 'ID',
    summary: 'Divided into three national zones—WIB (UTC+7), WITA (UTC+8), and WIT (UTC+9)—with zero seasonal clock changes.',
    isMultiZone: true,
  },
  {
    slug: 'mexico',
    countryName: 'Mexico',
    code: 'MX',
    summary: 'Operates across four civil zones; most of central Mexico (including Mexico City) abolished DST in 2022.',
    isMultiZone: true,
  },
  {
    slug: 'united-kingdom',
    countryName: 'United Kingdom',
    code: 'GB',
    summary: 'Runs on GMT (UTC+0) in winter and BST (UTC+1) from the last Sunday of March through the last Sunday of October.',
    isMultiZone: false,
  },
  {
    slug: 'japan',
    countryName: 'Japan',
    code: 'JP',
    summary: 'Unified nationwide under Japan Standard Time (JST, UTC+9) with no daylight saving transitions.',
    isMultiZone: false,
  },
  {
    slug: 'india',
    countryName: 'India',
    code: 'IN',
    summary: 'Unified nationwide under Indian Standard Time (IST, UTC+05:30) year-round without DST.',
    isMultiZone: false,
  },
  {
    slug: 'germany',
    countryName: 'Germany',
    code: 'DE',
    summary: 'Follows Central European Time (CET/CEST) matching the EU transition Sundays in March and October.',
    isMultiZone: false,
  },
  {
    slug: 'france',
    countryName: 'France',
    code: 'FR',
    summary: 'Metropolitan France follows CET/CEST, while overseas territories span the highest number of zones of any country.',
    isMultiZone: true,
  },
  {
    slug: 'united-arab-emirates',
    countryName: 'United Arab Emirates',
    code: 'AE',
    summary: 'Operates on Gulf Standard Time (UTC+4) year-round with no daylight saving changes.',
    isMultiZone: false,
  },
  {
    slug: 'singapore',
    countryName: 'Singapore',
    code: 'SG',
    summary: 'Uses Singapore Standard Time (UTC+8) year-round, aligned with Hong Kong and Manila.',
    isMultiZone: false,
  },
];

export function getCountryHub(slug: string): CountryHub | undefined {
  return COUNTRY_HUBS.find((h) => h.slug === slug);
}

export function getCountryHubDetails(slug: string): {
  hub: CountryHub;
  info: (typeof countryInfo)[string] | undefined;
  hubCities: City[];
  hubAirports: AirportEntry[];
} | null {
  const hub = getCountryHub(slug);
  if (!hub) return null;
  const countryLookupName = hub.countryName;
  return {
    hub,
    info: countryInfo[countryLookupName],
    hubCities: cities.filter((c) => c.country === countryLookupName),
    hubAirports: AIRPORTS.filter((a) => a.countryCode === hub.code),
  };
}
