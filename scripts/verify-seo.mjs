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

assert(!layout.includes("canonical: 'https://timepilots.netlify.app'"), 'Root layout must not canonicalize every route to the homepage.');
assert(!sitemap.includes('lastModified: new Date(),'), 'Sitemap must not claim every URL changed now.');
assert(!layout.includes('/og-image.png'), 'Root metadata references a missing OG image.');
assert(!layout.includes('/manifest.json'), 'Root metadata references a missing manifest.');
assert(!seo.includes("'@type': 'SearchAction'"), 'Structured data advertises a search route that does not exist.');
assert(timezone.includes("timeZoneName: 'longOffset'"), 'Timezone offsets must come from the IANA runtime database.');
assert(timezone.includes('zonedDateTimeToUtc'), 'Wall-clock conversion helper is missing.');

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

if (failures.length) {
  console.error(failures.map(item => `- ${item}`).join('\n'));
  process.exit(1);
}

console.log('SEO source verification passed. Expected sitemap total: 767 canonical URLs.');
