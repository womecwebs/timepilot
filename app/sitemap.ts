import { MetadataRoute } from 'next';
import { cities, countries } from '@/lib/timezone-data';

const BASE_URL = 'https://timepilots.netlify.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Homepage
  sitemapEntries.push({
    url: BASE_URL,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 1,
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
  ];

  tools.forEach((path) => {
    sitemapEntries.push({
      url: `${BASE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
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
  ];

  staticPages.forEach((path) => {
    sitemapEntries.push({
      url: `${BASE_URL}${path}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });

  // City pages
  cities.forEach((city) => {
    sitemapEntries.push({
      url: `${BASE_URL}/clock/${city.citySlug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  });

  // Time difference city pairs (major combinations)
  const majorCities = cities.slice(0, 20);
  majorCities.forEach((city1) => {
    majorCities.forEach((city2) => {
      if (city1.id !== city2.id) {
        sitemapEntries.push({
          url: `${BASE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    });
  });

  // Jet lag pages (major combinations)
  majorCities.slice(0, 15).forEach((city1) => {
    majorCities.slice(0, 15).forEach((city2) => {
      if (city1.id !== city2.id) {
        sitemapEntries.push({
          url: `${BASE_URL}/jet-lag/${city1.citySlug}/${city2.citySlug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.6,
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
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
    });
  });

  return sitemapEntries;
}
