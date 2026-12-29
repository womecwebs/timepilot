'use client';

export interface CachedHolidayItem {
  date: string;
  name: string;
  localName: string;
}

const CACHE_PREFIX = 'timepilot-holidays-v1:';
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface CacheEntry {
  savedAt: number;
  items: CachedHolidayItem[];
}

export async function fetchCachedHolidays(
  countryCode: string,
  year: number
): Promise<CachedHolidayItem[]> {
  if (!countryCode) return [];
  const code = countryCode.toUpperCase();
  const key = `${CACHE_PREFIX}${code}:${year}`;

  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as CacheEntry;
        if (
          parsed &&
          typeof parsed.savedAt === 'number' &&
          Array.isArray(parsed.items) &&
          Date.now() - parsed.savedAt < TTL_MS
        ) {
          return parsed.items;
        }
      }
    } catch {
      // Ignore corrupt or blocked localStorage
    }
  }

  const res = await fetch(`/api/holidays?country=${encodeURIComponent(code)}&year=${year}`);
  if (!res.ok) {
    throw new Error(`Holiday API returned ${res.status}`);
  }
  const items = (await res.json()) as CachedHolidayItem[];
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined' && Array.isArray(items)) {
    try {
      const entry: CacheEntry = { savedAt: Date.now(), items };
      window.localStorage.setItem(key, JSON.stringify(entry));
    } catch {
      // Ignore quota errors
    }
  }
  return Array.isArray(items) ? items : [];
}
