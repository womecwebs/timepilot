import { mkdir, writeFile } from 'node:fs/promises';

const base = (process.env.SEO_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const outputDir = process.env.SEO_REPORT_DIR || 'reports/seo';
const xml = await fetch(`${base}/sitemap.xml`).then(response => {
  if (!response.ok) throw new Error(`Sitemap returned ${response.status}`);
  return response.text();
});
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1].replace('https://timepilots.netlify.app', base));
const origin = new URL(base).origin;
const rows = [];
const discovered = new Set();

function value(html, pattern) { return (html.match(pattern)?.[1] || '').replace(/\s+/g, ' ').trim(); }
function textMain(html) { return value(html, /<main[^>]*>([\s\S]*?)<\/main>/i).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim(); }

let cursor = 0;
async function worker() {
  while (cursor < urls.length) {
    const url = urls[cursor++];
    try {
      const response = await fetch(url, { redirect: 'manual' });
      const html = await response.text();
      const canonical = value(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i) || value(html, /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical/i);
      const links = [...html.matchAll(/<a[^>]+href=["']([^"'#?]+)/gi)].map(match => match[1]).filter(href => href.startsWith('/') || href.startsWith(origin));
      links.forEach(href => discovered.add(new URL(href, base).pathname));
      const main = textMain(html);
      rows.push({ url: new URL(url).pathname, status: response.status, canonical: canonical ? new URL(canonical, base).pathname : '', title: value(html, /<title>(.*?)<\/title>/i), description: value(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i), h1: value(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i).replace(/<[^>]+>/g, ''), robots: value(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)/i), lang: value(html, /<html[^>]+lang=["']([^"']+)/i), words: main ? main.split(/\s+/).length : 0, contentHash: main.toLowerCase().replace(/\d+/g, '#').slice(0, 4000), links: links.length, structuredData: (html.match(/application\/ld\+json/gi) || []).length });
    } catch (error) { rows.push({ url: new URL(url).pathname, status: 0, error: String(error) }); }
  }
}
await Promise.all(Array.from({ length: 10 }, worker));
rows.sort((a,b) => a.url.localeCompare(b.url));

const duplicates = {};
for (const field of ['title','description','h1','canonical','contentHash']) {
  const groups = new Map();
  for (const row of rows) { if (!row[field]) continue; const list = groups.get(row[field]) || []; list.push(row.url); groups.set(row[field], list); }
  duplicates[field] = [...groups.entries()].filter(([,list]) => list.length > 1).map(([value,list]) => ({ value: field === 'contentHash' ? '[normalized content]' : value, urls: list }));
}
const sitemapPaths = new Set(rows.map(row => row.url));
const failures = rows.filter(row => row.status !== 200 || !row.canonical || row.canonical !== row.url || !row.title || !row.description || !row.h1 || row.lang !== 'en');
const orphans = rows.filter(row => row.url !== '/' && !discovered.has(row.url)).map(row => row.url);
const indexableOutsideSitemap = [...discovered].filter(path => !sitemapPaths.has(path) && !path.startsWith('/api/'));
const report = { generatedAt: new Date().toISOString(), base, totals: { sitemap: rows.length, failures: failures.length, orphans: orphans.length, discoveredOutsideSitemap: indexableOutsideSitemap.length }, failures, orphans, indexableOutsideSitemap, duplicates, pages: rows };
await mkdir(outputDir, { recursive: true });
await writeFile(`${outputDir}/report.json`, JSON.stringify(report, null, 2));
const headers = ['url','status','canonical','title','description','h1','robots','lang','words','links','structuredData'];
const escape = value => `"${String(value ?? '').replaceAll('"','""')}"`;
await writeFile(`${outputDir}/pages.csv`, [headers.join(','), ...rows.map(row => headers.map(header => escape(row[header])).join(','))].join('\n'));
console.log(JSON.stringify(report.totals));
if (failures.length || orphans.length) process.exit(1);
