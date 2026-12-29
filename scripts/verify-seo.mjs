import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const read = path => readFile(join(root, path), 'utf8');
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };

const layout = await read('app/layout.tsx');
const sitemap = await read('app/sitemap.ts');
const seo = await read('lib/seo-config.ts');
const timezone = await read('lib/timezone-utils.ts');
const nextConfig = await read('next.config.js');
const timeDiffPage = await read('app/time-difference/[city1]/[city2]/page.tsx');
const jetLagPage = await read('app/jet-lag/[city1]/[city2]/page.tsx');
const meetingPage = await read('app/meeting-planner/[city1]/[city2]/page.tsx');

assert(!layout.includes("canonical: 'https://timepilots.netlify.app'"), 'Root layout must not canonicalize every route to the homepage.');
assert(!sitemap.includes('lastModified: new Date(),'), 'Sitemap must not claim every URL changed now.');
assert(!layout.includes('/og-image.png'), 'Root metadata references a missing OG image.');
assert(!layout.includes('/manifest.json'), 'Root metadata references a missing manifest.');
assert(!seo.includes("'@type': 'SearchAction'"), 'Structured data advertises a search route that does not exist.');
assert(timezone.includes("timeZoneName: 'longOffset'"), 'Timezone offsets must come from the IANA runtime database.');
assert(timezone.includes('zonedDateTimeToUtc'), 'Wall-clock conversion helper is missing.');
assert(nextConfig.includes('trailingSlash: false'), 'next.config.js must enforce trailingSlash: false for canonical consistency.');
assert(sitemap.includes('getTier1TimeDiffPairs') && sitemap.includes('getTier1JetLagPairs') && sitemap.includes('getTier1MeetingPairs'), 'Sitemap must use centralized Tier 1 helpers from lib/indexing-config.');
assert(timeDiffPage.includes('isTier1TimeDiffPair'), 'time-difference pair route must gate indexing with isTier1TimeDiffPair.');
assert(jetLagPage.includes('isTier1JetLagPair'), 'jet-lag pair route must gate indexing with isTier1JetLagPair.');
assert(meetingPage.includes('isTier1MeetingPair'), 'meeting-planner pair route must gate indexing with isTier1MeetingPair.');

const canonicalRoutes = [
  'about', 'affiliate-disclosure', 'arrival-time-calculator', 'blog',
  'business-hours', 'clock', 'contact', 'daylight-saving-time', 'disclaimer',
  'jet-lag-calculator', 'meeting-planner', 'privacy-policy',
  'team-timezone-planner', 'terms', 'time-converter', 'time-difference',
  'weather', 'methodology', 'editorial-policy', 'corrections',
  'guides', 'widgets',
];
for (const route of canonicalRoutes) {
  const routeLayout = await read(`app/${route}/layout.tsx`);
  assert(routeLayout.includes(`canonical: '/${route}'`), `${route} is missing its route canonical.`);
}

for (const asset of ['public/icon.svg', 'public/robots.txt']) {
  try { await access(join(root, asset)); } catch { failures.push(`Required asset missing: ${asset}`); }
}

assert(
  sitemap.includes("'/tools'") &&
    sitemap.includes("'/tools/discord-timestamp-generator'") &&
    sitemap.includes("'/tools/creator-drop-planner'") &&
    sitemap.includes("'/tools/dst-mismatch-radar'") &&
    sitemap.includes("'/tools/business-days-calculator'"),
  'Sitemap must include Phase 3 and Phase 4 Tier 1 tool routes.'
);

const indexingConfig = await read('lib/indexing-config.ts');
assert(
  indexingConfig.includes('export const ENABLE_INDEX_AIRPORT_HUBS = false;') &&
    indexingConfig.includes('export const ENABLE_INDEX_COUNTRY_HUBS = false;'),
  'Staged /airport and /country hub indexing flags must remain false during Phase 4.'
);
assert(
  !sitemap.includes('/airport/') && !sitemap.includes('/country/') && !sitemap.includes("'/poll"),
  'Staged /airport, /country hubs and private /poll routes must not be submitted in sitemap.ts.'
);

const pollPage = await read('app/poll/page.tsx');
const pollSlugPage = await read('app/poll/[slug]/page.tsx');
const dashboardLayout = await read('app/dashboard/layout.tsx');
assert(
  pollPage.includes('index: false') && pollSlugPage.includes('index: false'),
  'Private /poll routes must keep robots noindex, nofollow.'
);
assert(
  dashboardLayout.includes('index: false') && !sitemap.includes('/dashboard'),
  'Private /dashboard workspace must keep robots noindex and stay excluded from sitemap.ts.'
);
try {
  await access(join(root, 'public/sw.js'));
} catch {
  failures.push('Required PWA service worker missing: public/sw.js');
}

if (failures.length) {
  console.error(failures.map(item => `- ${item}`).join('\n'));
  process.exit(1);
}

console.log('SEO source verification passed. Expected Phase 6 sitemap total: 287 canonical URLs.');
