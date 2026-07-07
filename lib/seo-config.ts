import { Metadata } from 'next';
import { City } from './timezone-data';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://timepilots.netlify.app';
export const SITE_NAME = 'TimePilot';
export const SITE_TAGLINE = 'The Smart Global Time & Travel Planning Platform';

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
    'currency converter',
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
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'TimePilot - Global Time Zone Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description: 'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
    images: [`${SITE_URL}/og-image.png`],
    creator: '@timepilot',
  },
  alternates: {
    canonical: SITE_URL,
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export function generateCityMetadata(city: City): Metadata {
  const title = `Current Time in ${city.name}, ${city.country} - ${city.name} Time Zone`;
  const description = `What time is it in ${city.name}? Get the current local time, timezone, UTC offset, daylight saving info, sunrise/sunset, and travel information for ${city.name}, ${city.country}.`;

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
      url: `${SITE_URL}/clock/${city.citySlug}`,
      images: [
        {
          url: `${SITE_URL}/og/clock/${city.citySlug}.png`,
          width: 1200,
          height: 630,
          alt: `Current Time in ${city.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/og/clock/${city.citySlug}.png`],
    },
    alternates: {
      canonical: `${SITE_URL}/clock/${city.citySlug}`,
    },
  };
}

export function generateTimeDifferenceMetadata(city1: City, city2: City): Metadata {
  const title = `Time Difference between ${city1.name} and ${city2.name} - TimePilot`;
  const description = `The time difference between ${city1.name} and ${city2.name} is ${Math.abs(city2.utcOffset - city1.utcOffset)} hours. ${city2.name} is ${city2.utcOffset > city1.utcOffset ? 'ahead of' : 'behind'} ${city1.name}. Compare time zones and plan meetings.`;

  return {
    title,
    description,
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
      url: `${SITE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}`,
      images: [
        {
          url: `${SITE_URL}/og/time-difference/${city1.citySlug}-${city2.citySlug}.png`,
          width: 1200,
          height: 630,
          alt: `Time Difference ${city1.name} and ${city2.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/og/time-difference/${city1.citySlug}-${city2.citySlug}.png`],
    },
    alternates: {
      canonical: `${SITE_URL}/time-difference/${city1.citySlug}/${city2.citySlug}`,
    },
  };
}

export function generateJetLagMetadata(city1: City, city2: City): Metadata {
  const title = `Jet Lag Calculator: ${city1.name} to ${city2.name} - TimePilot`;
  const description = `Calculate jet lag recovery time for flights from ${city1.name} to ${city2.name}. Get personalized tips to minimize jet lag and adjust to the new time zone.`;

  return {
    title,
    description,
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
      url: `${SITE_URL}/jet-lag/${city1.citySlug}/${city2.citySlug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: `${SITE_URL}/jet-lag/${city1.citySlug}/${city2.citySlug}`,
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
    logo: `${SITE_URL}/logo.png`,
    description: SITE_TAGLINE,
    sameAs: [
      'https://twitter.com/timepilot',
    ],
  };
}

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_TAGLINE,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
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
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}
