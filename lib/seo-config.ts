import { Metadata } from 'next';
import { City } from './timezone-data';
import {
  getTimeDifference,
  getTimezoneAbbreviation,
  getTimezoneOffset,
  getUTCOffsetString,
  formatHoursToClock,
} from './timezone-utils';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://timepilots.netlify.app').replace(/\/+$/, '');
export const SITE_NAME = 'TimePilot';
export const SITE_TAGLINE = 'The Smart Global Time & Travel Planning Platform';

export function canonicalUrl(path: string = '/'): string {
  const cleanPath = path.split('?')[0].split('#')[0];
  if (!cleanPath || cleanPath === '/') return SITE_URL;
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}

export const defaultMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'TimePilot - Global Time Zone & World Clock Platform',
    template: '%s | TimePilot',
  },
  description: 'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, jet lag tools, and travel intelligence for global travelers and remote teams.',
  keywords: [
    'world clock',
    'time zone converter',
    'time difference calculator',
    'meeting planner',
    'jet lag calculator',
    'arrival time calculator',
    'travel planning',
    'remote work tools',
    'global time',
    'timezone',
    'time zones',
    'current time',
    'time converter',
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description: 'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description: 'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export function generateCityMetadata(city: City): Metadata {
  const abbr = getTimezoneAbbreviation(city.timezone);
  const offset = getUTCOffsetString(getTimezoneOffset(city.timezone));
  const title = `Time in ${city.name} Now — ${abbr} (${offset})`;
  const description = `Current local time in ${city.name}, ${city.country} (${abbr}, ${offset}). Live clock, DST status, sunrise/sunset, holidays, weather, and business hours.`;
  const url = canonicalUrl(`/clock/${city.citySlug}`);

  return {
    title,
    description,
    keywords: [
      `time in ${city.name}`,
      `${city.name} time`,
      `${city.name} timezone`,
      `current time ${city.name}`,
      `${city.name} clock`,
      `${city.country} time`,
      city.timezone,
      `${city.name} local time`,
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      url,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

export function generateTimeDifferenceMetadata(
  city1: City,
  city2: City,
  options?: { indexable?: boolean }
): Metadata {
  const difference = getTimeDifference(city1, city2);
  const absDiff = Number(Math.abs(difference).toFixed(2));
  const directionWord = difference === 0 ? 'Same Time' : difference > 0 ? 'Ahead' : 'Behind';
  const title =
    absDiff === 0
      ? `${city1.name} to ${city2.name}: Same Time`
      : `${city1.name} to ${city2.name}: ${absDiff}h ${directionWord}`;
  const sample9Am = formatHoursToClock(9 + difference);
  const description =
    absDiff === 0
      ? `${city1.name} and ${city2.name} share the same UTC offset right now. When it's 09:00 in ${city1.name}, it's 09:00 in ${city2.name}. Compare DST & work hours.`
      : `${city2.name} is ${absDiff}h ${difference > 0 ? 'ahead of' : 'behind'} ${city1.name}. When it's 09:00 in ${city1.name}, it's ${sample9Am} in ${city2.name}. Date-aware DST & overlap.`;
  const url = canonicalUrl(`/time-difference/${city1.citySlug}/${city2.citySlug}`);
  const isIndexable = options?.indexable ?? true;

  return {
    title,
    description,
    robots: {
      index: isIndexable,
      follow: true,
    },
    keywords: [
      `time difference ${city1.name} ${city2.name}`,
      `${city1.name} vs ${city2.name} time`,
      `hours between ${city1.name} and ${city2.name}`,
      `${city1.name} ${city2.name} timezone`,
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      url,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

export function generateJetLagMetadata(
  city1: City,
  city2: City,
  options?: { indexable?: boolean; flightHours?: number; recoveryDays?: number }
): Metadata {
  const diff = getTimeDifference(city1, city2);
  const absDiff = Number(Math.abs(diff).toFixed(1));
  const dirLabel = diff === 0 ? '0h' : `${diff > 0 ? '+' : '-'}${absDiff}h ${diff > 0 ? 'East' : 'West'}`;
  const title = `Jet Lag: ${city1.name} to ${city2.name} (${dirLabel})`;
  const flightNote = options?.flightHours ? ` (~${options.flightHours}h flight)` : '';
  const recoveryNote =
    typeof options?.recoveryDays === 'number'
      ? ` Estimated recovery: ${options.recoveryDays} day${options.recoveryDays === 1 ? '' : 's'}.`
      : '';
  const description = `Jet lag plan from ${city1.name} to ${city2.name}${flightNote}.${recoveryNote} Day-by-day sleep, sunlight, and hydration steps by travel direction.`;
  const url = canonicalUrl(`/jet-lag/${city1.citySlug}/${city2.citySlug}`);
  const isIndexable = options?.indexable ?? true;

  return {
    title,
    description,
    robots: {
      index: isIndexable,
      follow: true,
    },
    keywords: [
      `jet lag ${city1.name} ${city2.name}`,
      `${city1.name} to ${city2.name} jet lag`,
      'jet lag calculator',
      'jet lag recovery',
      'travel fatigue',
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      url,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: url,
    },
  };
}

// JSON-LD Schema generators
export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    description: SITE_TAGLINE,
  };
}

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_TAGLINE,
  };
}

export function generateWebApplicationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_TAGLINE,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'World Clock',
      'Time Zone Converter',
      'Meeting Planner',
      'Jet Lag Calculator',
      'Arrival Time Calculator',
    ],
  };
}

export function generateCitySchema(city: City) {
  return {
    '@context': 'https://schema.org',
    '@type': 'City',
    name: city.name,
    containedInPlace: {
      '@type': 'Country',
      name: city.country,
    },
    population: city.population,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: city.latitude,
      longitude: city.longitude,
    },
  };
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function generateHowToSchema(
  name: string,
  description: string,
  steps: { name: string; text: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    step: steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateArticleSchema(
  title: string,
  description: string,
  datePublished: string,
  dateModified: string,
  url: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished,
    dateModified,
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}
