import { MetadataRoute } from 'next';
import { cities } from '@/lib/timezone-data';
import { guides } from '@/lib/guide-content';
import { remoteWorkPages } from '@/lib/remote-work-content';
import { schedulingTools } from '@/lib/tool-content';
import { blogPosts } from '@/lib/blog-content';
import { SITE_URL } from '@/lib/seo-config';
import {
  getTier1TimeDiffPairs,
  getTier1JetLagPairs,
  getTier1MeetingPairs,
} from '@/lib/indexing-config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Homepage (1)
  sitemapEntries.push({
    url: SITE_URL,
  });

  // Main tools (10)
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
      url: `${SITE_URL}${path}`,
      ...(path === '/clock' ? { lastModified: new Date('2027-01-01T00:00:00Z') } : {}),
    });
  });

  // Static pages & curated directories (15)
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
      url: `${SITE_URL}${path}`,
      ...(path === '/affiliate-disclosure'
        ? { lastModified: new Date('2027-01-01T00:00:00Z') }
        : {}),
    });
  });

  // Blog posts (6)
  blogPosts.forEach((post) => {
    sitemapEntries.push({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(`${post.dateModified}T00:00:00Z`),
    });
  });

  // City clock pages (58)
  cities.forEach((city) => {
    sitemapEntries.push({
      url: `${SITE_URL}/clock/${city.citySlug}`,
    });
  });

  // Guides (10), Remote Work (8), Scheduling Tools Hub + Phase 3 Tools (3) + Dynamic Tools (12)
  guides.forEach((guide) =>
    sitemapEntries.push({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: new Date(`${guide.dateModified}T00:00:00Z`),
    })
  );
  remoteWorkPages.forEach((page) =>
    sitemapEntries.push({
      url: `${SITE_URL}/remote-work/${page.slug}`,
      lastModified: new Date('2026-07-20T00:00:00Z'),
    })
  );
  [
    '/tools',
    '/tools/discord-timestamp-generator',
    '/tools/creator-drop-planner',
    '/tools/dst-mismatch-radar',
    '/tools/business-days-calculator',
  ].forEach((path) =>
    sitemapEntries.push({
      url: `${SITE_URL}${path}`,
      lastModified: new Date('2026-12-29T00:00:00Z'),
    })
  );
  schedulingTools.forEach((tool) =>
    sitemapEntries.push({
      url: `${SITE_URL}/tools/${tool.slug}`,
      lastModified: new Date('2026-12-28T00:00:00Z'),
    })
  );

  // Tier 1 Time Difference pairs (91)
  getTier1TimeDiffPairs().forEach(({ city1, city2 }) => {
    sitemapEntries.push({
      url: `${SITE_URL}/time-difference/${city1}/${city2}`,
    });
  });

  // Tier 1 Jet Lag pairs (40)
  getTier1JetLagPairs().forEach(({ city1, city2 }) => {
    sitemapEntries.push({
      url: `${SITE_URL}/jet-lag/${city1}/${city2}`,
    });
  });

  // Tier 1 Meeting Planner pairs (30)
  getTier1MeetingPairs().forEach(({ city1, city2 }) => {
    sitemapEntries.push({
      url: `${SITE_URL}/meeting-planner/${city1}/${city2}`,
    });
  });

  return sitemapEntries;
}
