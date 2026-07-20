import { MetadataRoute } from 'next';
import { cities } from '@/lib/timezone-data';
import { guides } from '@/lib/guide-content';
import { remoteWorkPages } from '@/lib/remote-work-content';
import { schedulingTools } from '@/lib/tool-content';

const BASE_URL = 'https://timepilots.netlify.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Homepage
  sitemapEntries.push({
    url: BASE_URL,
  });

  // Main tools
  const tools = [
    '/clock',
    '/time-converter',
    '/time-difference',
    '/meeting-planner',
    '/jet-lag-calculator',
    '/arrival-time-calculator',
    '/team-timezone-planner',
    '/business-hours',
    '/daylight-saving-time',
    '/weather',
  ];

  tools.forEach((path) => {
    sitemapEntries.push({
      url: `${BASE_URL}${path}`,
    });
  });

  // Static pages
  const staticPages = [
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/affiliate-disclosure',
    '/disclaimer',
    '/blog',
    '/methodology',
    '/editorial-policy',
    '/corrections',
    '/guides',
    '/widgets',
    '/time-difference/city-pairs',
    '/jet-lag/city-pairs',
    '/meeting-planner/city-pairs',
  ];

  staticPages.forEach((path) => {
    sitemapEntries.push({
      url: `${BASE_URL}${path}`,
    });
  });

  const blogPosts = [
    ['how-to-beat-jet-lag-guide', '2024-01-15'],
    ['best-tools-for-remote-teams', '2024-01-10'],
  ] as const;

  blogPosts.forEach(([slug, modified]) => {
    sitemapEntries.push({
      url: `${BASE_URL}/blog/${slug}`,
      lastModified: new Date(`${modified}T00:00:00Z`),
    });
  });

  // City pages
  cities.forEach((city) => {
    sitemapEntries.push({
      url: `${BASE_URL}/clock/${city.citySlug}`,
    });
  });

  // Time difference city pairs (major combinations)
  const majorCities = cities.slice(0, 20);
  majorCities.forEach((city1) => {
    majorCities.forEach((city2) => {
      if (city1.id !== city2.id) {
        sitemapEntries.push({
          url: `${BASE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}`,
        });
      }
    });
  });

  guides.forEach((guide) => sitemapEntries.push({ url: `${BASE_URL}/guides/${guide.slug}`, lastModified: new Date('2026-07-20T00:00:00Z') }));
  remoteWorkPages.forEach((page) => sitemapEntries.push({ url: `${BASE_URL}/remote-work/${page.slug}`, lastModified: new Date('2026-07-20T00:00:00Z') }));
  schedulingTools.forEach((tool) => sitemapEntries.push({ url: `${BASE_URL}/tools/${tool.slug}`, lastModified: new Date('2026-07-20T00:00:00Z') }));

  sitemapEntries.push({
    url: `${BASE_URL}/time-difference/berlin/san-francisco`,
  });

  // Jet lag pages (major combinations)
  majorCities.slice(0, 15).forEach((city1) => {
    majorCities.slice(0, 15).forEach((city2) => {
      if (city1.id !== city2.id) {
        sitemapEntries.push({
          url: `${BASE_URL}/jet-lag/${city1.citySlug}/${city2.citySlug}`,
        });
      }
    });
  });

  // Meeting planner pages
  majorCities.slice(0, 10).forEach((city1) => {
    majorCities.slice(0, 10).forEach((city2) => {
      if (city1.id !== city2.id) {
        sitemapEntries.push({
          url: `${BASE_URL}/meeting-planner/${city1.citySlug}/${city2.citySlug}`,
        });
      }
    });
  });

  return sitemapEntries;
}
