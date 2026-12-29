/**
 * Central source of truth for Phase 2 GSC Indexing Recovery.
 *
 * Strategy:
 * - Keep ALL pre-rendered routes LIVE (HTTP 200) so no existing visitor or link breaks.
 * - Submit ONLY Tier 1 high-value, differentiated pages in sitemap.xml (`index, follow`).
 * - Serve Tier 2 low-demand permutation pairs with `robots: { index: false, follow: true }`
 *   until domain authority grows and GSC index coverage exceeds 80%.
 */

/** Phase 4 staged directory hub flags — keep false until GSC indexed coverage exceeds 80%. */
export const ENABLE_INDEX_AIRPORT_HUBS = false;
export const ENABLE_INDEX_COUNTRY_HUBS = false;

export const TIER1_HUB_SLUGS = [
  'london',
  'new-york',
  'tokyo',
  'dubai',
  'singapore',
  'paris',
  'sydney',
  'los-angeles',
  'hong-kong',
  'mumbai',
] as const;

/** Extra high-demand time-difference pairs beyond the top-10 bidirectional matrix. */
const EXTRA_TIME_DIFF_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['berlin', 'san-francisco'],
];

/** Top 20 iconic long-haul corridors (bidirectional = 40 indexed jet-lag routes). */
const TIER1_JET_LAG_CORRIDORS: ReadonlyArray<readonly [string, string]> = [
  ['london', 'new-york'],
  ['london', 'tokyo'],
  ['london', 'sydney'],
  ['london', 'singapore'],
  ['london', 'dubai'],
  ['london', 'los-angeles'],
  ['london', 'hong-kong'],
  ['london', 'mumbai'],
  ['new-york', 'tokyo'],
  ['new-york', 'paris'],
  ['new-york', 'sydney'],
  ['new-york', 'los-angeles'],
  ['new-york', 'dubai'],
  ['new-york', 'mumbai'],
  ['new-york', 'hong-kong'],
  ['los-angeles', 'tokyo'],
  ['los-angeles', 'sydney'],
  ['paris', 'tokyo'],
  ['dubai', 'sydney'],
  ['singapore', 'sydney'],
];

/** Top 15 high-volume business scheduling corridors (bidirectional = 30 indexed meeting routes). */
const TIER1_MEETING_CORRIDORS: ReadonlyArray<readonly [string, string]> = [
  ['london', 'new-york'],
  ['london', 'dubai'],
  ['london', 'singapore'],
  ['london', 'tokyo'],
  ['london', 'sydney'],
  ['london', 'mumbai'],
  ['london', 'paris'],
  ['london', 'los-angeles'],
  ['new-york', 'los-angeles'],
  ['new-york', 'paris'],
  ['new-york', 'tokyo'],
  ['new-york', 'singapore'],
  ['new-york', 'mumbai'],
  ['new-york', 'dubai'],
  ['singapore', 'sydney'],
];

function pairKey(city1: string, city2: string): string {
  return `${city1}/${city2}`;
}

export function getTier1TimeDiffPairs(): Array<{ city1: string; city2: string }> {
  const seen = new Set<string>();
  const result: Array<{ city1: string; city2: string }> = [];

  const push = (city1: string, city2: string) => {
    if (city1 === city2) return;
    const key = pairKey(city1, city2);
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ city1, city2 });
  };

  for (const c1 of TIER1_HUB_SLUGS) {
    for (const c2 of TIER1_HUB_SLUGS) {
      push(c1, c2);
    }
  }
  for (const [c1, c2] of EXTRA_TIME_DIFF_PAIRS) {
    push(c1, c2);
  }
  return result;
}

export function getTier1JetLagPairs(): Array<{ city1: string; city2: string }> {
  const seen = new Set<string>();
  const result: Array<{ city1: string; city2: string }> = [];
  for (const [a, b] of TIER1_JET_LAG_CORRIDORS) {
    for (const [c1, c2] of [
      [a, b],
      [b, a],
    ] as const) {
      const key = pairKey(c1, c2);
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ city1: c1, city2: c2 });
      }
    }
  }
  return result;
}

export function getTier1MeetingPairs(): Array<{ city1: string; city2: string }> {
  const seen = new Set<string>();
  const result: Array<{ city1: string; city2: string }> = [];
  for (const [a, b] of TIER1_MEETING_CORRIDORS) {
    for (const [c1, c2] of [
      [a, b],
      [b, a],
    ] as const) {
      const key = pairKey(c1, c2);
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ city1: c1, city2: c2 });
      }
    }
  }
  return result;
}

const timeDiffSet = new Set(getTier1TimeDiffPairs().map((p) => pairKey(p.city1, p.city2)));
const jetLagSet = new Set(getTier1JetLagPairs().map((p) => pairKey(p.city1, p.city2)));
const meetingSet = new Set(getTier1MeetingPairs().map((p) => pairKey(p.city1, p.city2)));

export function isTier1TimeDiffPair(city1: string, city2: string): boolean {
  return timeDiffSet.has(pairKey(city1, city2));
}

export function isTier1JetLagPair(city1: string, city2: string): boolean {
  return jetLagSet.has(pairKey(city1, city2));
}

export function isTier1MeetingPair(city1: string, city2: string): boolean {
  return meetingSet.has(pairKey(city1, city2));
}
