export interface AirportEntry {
  code: string; // IATA 3-letter uppercase
  name: string;
  city: string;
  citySlug: string;
  country: string;
  countryCode: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

export const AIRPORTS: readonly AirportEntry[] = [
  { code: 'LHR', name: 'London Heathrow', city: 'London', citySlug: 'london', country: 'United Kingdom', countryCode: 'GB', timezone: 'Europe/London', latitude: 51.47, longitude: -0.4543 },
  { code: 'LGW', name: 'London Gatwick', city: 'London', citySlug: 'london', country: 'United Kingdom', countryCode: 'GB', timezone: 'Europe/London', latitude: 51.1537, longitude: -0.1821 },
  { code: 'JFK', name: 'John F. Kennedy Intl', city: 'New York', citySlug: 'new-york', country: 'United States', countryCode: 'US', timezone: 'America/New_York', latitude: 40.6413, longitude: -73.7781 },
  { code: 'EWR', name: 'Newark Liberty Intl', city: 'New York', citySlug: 'new-york', country: 'United States', countryCode: 'US', timezone: 'America/New_York', latitude: 40.6895, longitude: -74.1745 },
  { code: 'LAX', name: 'Los Angeles Intl', city: 'Los Angeles', citySlug: 'los-angeles', country: 'United States', countryCode: 'US', timezone: 'America/Los_Angeles', latitude: 33.9416, longitude: -118.4085 },
  { code: 'SFO', name: 'San Francisco Intl', city: 'San Francisco', citySlug: 'san-francisco', country: 'United States', countryCode: 'US', timezone: 'America/Los_Angeles', latitude: 37.6213, longitude: -122.379 },
  { code: 'ORD', name: "O'Hare Intl", city: 'Chicago', citySlug: 'chicago', country: 'United States', countryCode: 'US', timezone: 'America/Chicago', latitude: 41.9742, longitude: -87.9073 },
  { code: 'MIA', name: 'Miami Intl', city: 'Miami', citySlug: 'miami', country: 'United States', countryCode: 'US', timezone: 'America/New_York', latitude: 25.7959, longitude: -80.287 },
  { code: 'BOS', name: 'Boston Logan Intl', city: 'Boston', citySlug: 'boston', country: 'United States', countryCode: 'US', timezone: 'America/New_York', latitude: 42.3656, longitude: -71.0096 },
  { code: 'SEA', name: 'Seattle-Tacoma Intl', city: 'Seattle', citySlug: 'seattle', country: 'United States', countryCode: 'US', timezone: 'America/Los_Angeles', latitude: 47.4502, longitude: -122.3088 },
  { code: 'IAH', name: 'George Bush Intercontinental', city: 'Houston', citySlug: 'houston', country: 'United States', countryCode: 'US', timezone: 'America/Chicago', latitude: 29.9902, longitude: -95.3368 },
  { code: 'DFW', name: 'Dallas/Fort Worth Intl', city: 'Dallas', citySlug: 'dallas', country: 'United States', countryCode: 'US', timezone: 'America/Chicago', latitude: 32.8998, longitude: -97.0403 },
  { code: 'DEN', name: 'Denver Intl', city: 'Denver', citySlug: 'denver', country: 'United States', countryCode: 'US', timezone: 'America/Denver', latitude: 39.8561, longitude: -104.6737 },
  { code: 'PHX', name: 'Phoenix Sky Harbor', city: 'Phoenix', citySlug: 'phoenix', country: 'United States', countryCode: 'US', timezone: 'America/Phoenix', latitude: 33.4373, longitude: -112.0078 },
  { code: 'YYZ', name: 'Toronto Pearson Intl', city: 'Toronto', citySlug: 'toronto', country: 'Canada', countryCode: 'CA', timezone: 'America/Toronto', latitude: 43.6777, longitude: -79.6248 },
  { code: 'YVR', name: 'Vancouver Intl', city: 'Vancouver', citySlug: 'vancouver', country: 'Canada', countryCode: 'CA', timezone: 'America/Vancouver', latitude: 49.1967, longitude: -123.1815 },
  { code: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', citySlug: 'paris', country: 'France', countryCode: 'FR', timezone: 'Europe/Paris', latitude: 49.0097, longitude: 2.5479 },
  { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', citySlug: 'amsterdam', country: 'Netherlands', countryCode: 'NL', timezone: 'Europe/Amsterdam', latitude: 52.3105, longitude: 4.7683 },
  { code: 'BER', name: 'Berlin Brandenburg', city: 'Berlin', citySlug: 'berlin', country: 'Germany', countryCode: 'DE', timezone: 'Europe/Berlin', latitude: 52.3667, longitude: 13.5033 },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', citySlug: 'berlin', country: 'Germany', countryCode: 'DE', timezone: 'Europe/Berlin', latitude: 50.0379, longitude: 8.5622 },
  { code: 'MAD', name: 'Madrid Barajas', city: 'Madrid', citySlug: 'madrid', country: 'Spain', countryCode: 'ES', timezone: 'Europe/Madrid', latitude: 40.4983, longitude: -3.5676 },
  { code: 'FCO', name: 'Rome Fiumicino', city: 'Rome', citySlug: 'rome', country: 'Italy', countryCode: 'IT', timezone: 'Europe/Rome', latitude: 41.8003, longitude: 12.2389 },
  { code: 'LIS', name: 'Lisbon Humberto Delgado', city: 'Lisbon', citySlug: 'lisbon', country: 'Portugal', countryCode: 'PT', timezone: 'Europe/Lisbon', latitude: 38.7756, longitude: -9.1354 },
  { code: 'ZRH', name: 'Zurich Airport', city: 'Zurich', citySlug: 'zurich', country: 'Switzerland', countryCode: 'CH', timezone: 'Europe/Zurich', latitude: 47.4647, longitude: 8.5492 },
  { code: 'VIE', name: 'Vienna Intl', city: 'Vienna', citySlug: 'vienna', country: 'Austria', countryCode: 'AT', timezone: 'Europe/Vienna', latitude: 48.1103, longitude: 16.5697 },
  { code: 'ATH', name: 'Athens Intl', city: 'Athens', citySlug: 'athens', country: 'Greece', countryCode: 'GR', timezone: 'Europe/Athens', latitude: 37.9364, longitude: 23.9445 },
  { code: 'ARN', name: 'Stockholm Arlanda', city: 'Stockholm', citySlug: 'stockholm', country: 'Sweden', countryCode: 'SE', timezone: 'Europe/Stockholm', latitude: 59.6519, longitude: 17.9186 },
  { code: 'CPH', name: 'Copenhagen Airport', city: 'Copenhagen', citySlug: 'copenhagen', country: 'Denmark', countryCode: 'DK', timezone: 'Europe/Copenhagen', latitude: 55.618, longitude: 12.6508 },
  { code: 'OSL', name: 'Oslo Gardermoen', city: 'Oslo', citySlug: 'oslo', country: 'Norway', countryCode: 'NO', timezone: 'Europe/Oslo', latitude: 60.1976, longitude: 11.1004 },
  { code: 'HEL', name: 'Helsinki-Vantaa', city: 'Helsinki', citySlug: 'helsinki', country: 'Finland', countryCode: 'FI', timezone: 'Europe/Helsinki', latitude: 60.3172, longitude: 24.9633 },
  { code: 'WAW', name: 'Warsaw Chopin', city: 'Warsaw', citySlug: 'warsaw', country: 'Poland', countryCode: 'PL', timezone: 'Europe/Warsaw', latitude: 52.1657, longitude: 20.9671 },
  { code: 'PRG', name: 'Prague Vaclav Havel', city: 'Prague', citySlug: 'prague', country: 'Czech Republic', countryCode: 'CZ', timezone: 'Europe/Prague', latitude: 50.1008, longitude: 14.26 },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', citySlug: 'istanbul', country: 'Turkey', countryCode: 'TR', timezone: 'Europe/Istanbul', latitude: 41.2753, longitude: 28.7519 },
  { code: 'SVO', name: 'Sheremetyevo Intl', city: 'Moscow', citySlug: 'moscow', country: 'Russia', countryCode: 'RU', timezone: 'Europe/Moscow', latitude: 55.9726, longitude: 37.4146 },
  { code: 'DXB', name: 'Dubai Intl', city: 'Dubai', citySlug: 'dubai', country: 'United Arab Emirates', countryCode: 'AE', timezone: 'Asia/Dubai', latitude: 25.2532, longitude: 55.3657 },
  { code: 'DOH', name: 'Hamad Intl', city: 'Doha', citySlug: 'doha', country: 'Qatar', countryCode: 'QA', timezone: 'Asia/Qatar', latitude: 25.2731, longitude: 51.6081 },
  { code: 'TLV', name: 'Ben Gurion Intl', city: 'Tel Aviv', citySlug: 'tel-aviv', country: 'Israel', countryCode: 'IL', timezone: 'Asia/Jerusalem', latitude: 32.0055, longitude: 34.8854 },
  { code: 'CAI', name: 'Cairo Intl', city: 'Cairo', citySlug: 'cairo', country: 'Egypt', countryCode: 'EG', timezone: 'Africa/Cairo', latitude: 30.1219, longitude: 31.4056 },
  { code: 'JNB', name: 'O.R. Tambo Intl', city: 'Johannesburg', citySlug: 'johannesburg', country: 'South Africa', countryCode: 'ZA', timezone: 'Africa/Johannesburg', latitude: -26.1367, longitude: 28.2411 },
  { code: 'CPT', name: 'Cape Town Intl', city: 'Cape Town', citySlug: 'cape-town', country: 'South Africa', countryCode: 'ZA', timezone: 'Africa/Johannesburg', latitude: -33.9715, longitude: 18.6021 },
  { code: 'NBO', name: 'Jomo Kenyatta Intl', city: 'Nairobi', citySlug: 'nairobi', country: 'Kenya', countryCode: 'KE', timezone: 'Africa/Nairobi', latitude: -1.3192, longitude: 36.9278 },
  { code: 'LOS', name: 'Murtala Muhammed Intl', city: 'Lagos', citySlug: 'lagos', country: 'Nigeria', countryCode: 'NG', timezone: 'Africa/Lagos', latitude: 6.5774, longitude: 3.3212 },
  { code: 'BOM', name: 'Chhatrapati Shivaji Intl', city: 'Mumbai', citySlug: 'mumbai', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', latitude: 19.0896, longitude: 72.8656 },
  { code: 'DEL', name: 'Indira Gandhi Intl', city: 'New Delhi', citySlug: 'delhi', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', latitude: 28.5562, longitude: 77.1 },
  { code: 'BLR', name: 'Kempegowda Intl', city: 'Bangalore', citySlug: 'bangalore', country: 'India', countryCode: 'IN', timezone: 'Asia/Kolkata', latitude: 13.1986, longitude: 77.7066 },
  { code: 'SIN', name: 'Singapore Changi', city: 'Singapore', citySlug: 'singapore', country: 'Singapore', countryCode: 'SG', timezone: 'Asia/Singapore', latitude: 1.3644, longitude: 103.9915 },
  { code: 'KUL', name: 'Kuala Lumpur Intl', city: 'Kuala Lumpur', citySlug: 'kuala-lumpur', country: 'Malaysia', countryCode: 'MY', timezone: 'Asia/Kuala_Lumpur', latitude: 2.7456, longitude: 101.7072 },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', citySlug: 'bangkok', country: 'Thailand', countryCode: 'TH', timezone: 'Asia/Bangkok', latitude: 13.69, longitude: 100.7501 },
  { code: 'CGK', name: 'Soekarno-Hatta Intl', city: 'Jakarta', citySlug: 'jakarta', country: 'Indonesia', countryCode: 'ID', timezone: 'Asia/Jakarta', latitude: -6.1256, longitude: 106.6559 },
  { code: 'MNL', name: 'Ninoy Aquino Intl', city: 'Manila', citySlug: 'manila', country: 'Philippines', countryCode: 'PH', timezone: 'Asia/Manila', latitude: 14.5086, longitude: 121.0198 },
  { code: 'HKG', name: 'Hong Kong Intl', city: 'Hong Kong', citySlug: 'hong-kong', country: 'Hong Kong', countryCode: 'HK', timezone: 'Asia/Hong_Kong', latitude: 22.308, longitude: 113.9185 },
  { code: 'PVG', name: 'Shanghai Pudong Intl', city: 'Shanghai', citySlug: 'shanghai', country: 'China', countryCode: 'CN', timezone: 'Asia/Shanghai', latitude: 31.1443, longitude: 121.8083 },
  { code: 'ICN', name: 'Incheon Intl', city: 'Seoul', citySlug: 'seoul', country: 'South Korea', countryCode: 'KR', timezone: 'Asia/Seoul', latitude: 37.4602, longitude: 126.4407 },
  { code: 'NRT', name: 'Tokyo Narita Intl', city: 'Tokyo', citySlug: 'tokyo', country: 'Japan', countryCode: 'JP', timezone: 'Asia/Tokyo', latitude: 35.772, longitude: 140.3929 },
  { code: 'HND', name: 'Tokyo Haneda Airport', city: 'Tokyo', citySlug: 'tokyo', country: 'Japan', countryCode: 'JP', timezone: 'Asia/Tokyo', latitude: 35.5494, longitude: 139.7798 },
  { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', citySlug: 'sydney', country: 'Australia', countryCode: 'AU', timezone: 'Australia/Sydney', latitude: -33.9399, longitude: 151.1753 },
  { code: 'MEL', name: 'Melbourne Tullamarine', city: 'Melbourne', citySlug: 'melbourne', country: 'Australia', countryCode: 'AU', timezone: 'Australia/Melbourne', latitude: -37.6733, longitude: 144.8433 },
  { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', citySlug: 'auckland', country: 'New Zealand', countryCode: 'NZ', timezone: 'Pacific/Auckland', latitude: -37.0082, longitude: 174.785 },
  { code: 'GRU', name: 'São Paulo Guarulhos', city: 'São Paulo', citySlug: 'sao-paulo', country: 'Brazil', countryCode: 'BR', timezone: 'America/Sao_Paulo', latitude: -23.4356, longitude: -46.4731 },
  { code: 'MEX', name: 'Mexico City Intl', city: 'Mexico City', citySlug: 'mexico-city', country: 'Mexico', countryCode: 'MX', timezone: 'America/Mexico_City', latitude: 19.4363, longitude: -99.0721 },
];

export function getAirportByCode(code: string): AirportEntry | undefined {
  const normalized = code.trim().toUpperCase();
  return AIRPORTS.find((a) => a.code === normalized);
}

export function searchAirports(query: string): AirportEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...AIRPORTS.slice(0, 12)];
  return AIRPORTS.filter(
    (a) =>
      a.code.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q)
  ).slice(0, 10);
}
