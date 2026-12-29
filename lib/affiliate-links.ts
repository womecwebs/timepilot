// Affiliate link configuration

export const affiliateLinks = {
  amazon: {
    travelProducts: 'https://amzn.to/4yeygfA',
    name: 'Amazon Travel Products',
  },
  expedia: {
    flights: 'https://expedia.com/affiliates/expedia-home.A97s3oM',
    hotels: 'https://expedia.com/affiliates/expedia-home.A97s3oM',
    name: 'Expedia',
  },
  viator: {
    tours: 'https://www.viator.com/?pid=P00218939&mcid=42383&medium=link',
    name: 'Viator Tours',
  },
  villiers: {
    privateJets: 'https://villiers.ai/?id=9474',
    name: 'Villiers Private Jets',
  },
  kiwi: {
    flights: 'https://kiwi.tpk.mx/OrNdEQIw',
    transfers: 'https://kiwi.tpk.mx/OrNdEQIw',
    name: 'Kiwi',
  },
};

export const affiliateDisclosure = `
TimePilot may earn a commission from purchases made through links on this page.
This helps support our mission to provide free, accurate time zone and travel information.
Learn more in our Affiliate Disclosure.
`;

export interface AffiliateOffer {
  id: 'flights' | 'hotels' | 'tours' | 'transfers' | 'jets' | 'gear';
  category: 'flights' | 'hotels' | 'tours' | 'transfers' | 'jets' | 'gear';
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  partnerName: string;
  link: string;
  image: string;
  imageAlt: string;
  cityTitleTemplate?: string;
  cityDescriptionTemplate?: string;
  featured?: boolean;
}

/** @deprecated Use AffiliateOffer */
export type AffiliateCard = AffiliateOffer;

export const defaultTravelAffiliates: AffiliateOffer[] = [
  {
    id: 'flights',
    category: 'flights',
    eyebrow: 'Flights',
    title: 'Compare Live Flight Deals',
    description: 'Search hundreds of airlines and flexible multi-city routes in one click.',
    ctaLabel: 'Compare Flights',
    partnerName: 'Kiwi.com',
    link: affiliateLinks.kiwi.flights,
    image: '/images/ads/flights.jpg',
    imageAlt: 'View from an airplane window over twilight clouds',
    cityTitleTemplate: 'Flights to {city}',
    cityDescriptionTemplate: 'Compare routes and flexible fares into {city}.',
    featured: true,
  },
  {
    id: 'hotels',
    category: 'hotels',
    eyebrow: 'Stays',
    title: 'Book Top-Rated Hotels',
    description: 'Member rates, flexible cancellations, and stays near central transit hubs.',
    ctaLabel: 'Check Rates',
    partnerName: 'Expedia',
    link: affiliateLinks.expedia.hotels,
    image: '/images/ads/hotels.jpg',
    imageAlt: 'Minimalist dark hotel suite overlooking a city skyline at night',
    cityTitleTemplate: 'Hotels in {city}',
    cityDescriptionTemplate: 'Compare central neighborhoods and flexible stays in {city}.',
    featured: true,
  },
  {
    id: 'tours',
    category: 'tours',
    eyebrow: 'Experiences',
    title: 'Book Tours & City Passes',
    description: 'Skip ticket lines with curated day trips, guided walks, and free cancellation.',
    ctaLabel: 'Browse Tours',
    partnerName: 'Viator',
    link: affiliateLinks.viator.tours,
    image: '/images/ads/tours.jpg',
    imageAlt: 'Aerial monochrome view of a city skyline at dusk',
    cityTitleTemplate: 'Tours in {city}',
    cityDescriptionTemplate: 'Reserve top-rated guided experiences around {city}.',
  },
  {
    id: 'transfers',
    category: 'transfers',
    eyebrow: 'Airport Transit',
    title: 'Pre-Book Airport Transfers',
    description: 'Schedule reliable pickups matched cleanly to your local arrival time.',
    ctaLabel: 'View Transfers',
    partnerName: 'Kiwi.com',
    link: affiliateLinks.kiwi.transfers,
    image: '/images/ads/transfers.jpg',
    imageAlt: 'Luxury black executive sedan next to a private jet at night',
    cityTitleTemplate: '{city} Transfers',
    cityDescriptionTemplate: 'Line up dependable pickup and drop-off from {city} airports.',
  },
  {
    id: 'jets',
    category: 'jets',
    eyebrow: 'Private Charter',
    title: 'Fly Private on Your Schedule',
    description: 'Compare real-time charter quotes from verified operators worldwide.',
    ctaLabel: 'Request Quotes',
    partnerName: 'Villiers Jets',
    link: affiliateLinks.villiers.privateJets,
    image: '/images/ads/transfers.jpg',
    imageAlt: 'Private jet and executive sedan on a night tarmac',
    cityTitleTemplate: 'Private Charter to {city}',
    cityDescriptionTemplate: 'Compare bespoke charter aircraft and departure slots to {city}.',
    featured: true,
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Travel Gear',
    title: 'Pack Smarter for Long Flights',
    description: 'Universal adapters, blackout masks, headphones, and carry-on essentials.',
    ctaLabel: 'Shop Gear',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
    image: '/images/ads/gear.jpg',
    imageAlt: 'Minimalist black carry-on travel gear flat-lay on dark stone',
  },
];

export const jetLagProductOffers: AffiliateOffer[] = [
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Deep Rest',
    title: 'Blackout Sleep Gear',
    description: 'Contoured eye masks and earplugs built to block cabin light and noise.',
    ctaLabel: 'Shop Sleep Gear',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
    image: '/images/ads/gear.jpg',
    imageAlt: 'Dark minimalist travel sleep accessories and headphones',
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Neck Support',
    title: 'Ergonomic Travel Pillows',
    description: 'Supportive memory-foam neck pillows for smoother long-haul rest.',
    ctaLabel: 'Browse Pillows',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
    image: '/images/ads/flights.jpg',
    imageAlt: 'Long-haul flight view above clouds',
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Fast Reset',
    title: 'Recovery Essentials',
    description: 'Hydration kits, compression socks, and organizers for faster adjustment.',
    ctaLabel: 'Shop Essentials',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
    image: '/images/ads/hotels.jpg',
    imageAlt: 'Calm dark hotel bedroom suite for travel recovery',
  },
];

export function formatOfferForCity(offer: AffiliateOffer, cityName?: string): {
  title: string;
  description: string;
} {
  if (!cityName) {
    return { title: offer.title, description: offer.description };
  }
  return {
    title: offer.cityTitleTemplate
      ? offer.cityTitleTemplate.replace('{city}', cityName)
      : offer.title,
    description: offer.cityDescriptionTemplate
      ? offer.cityDescriptionTemplate.replace('{city}', cityName)
      : offer.description,
  };
}

export type AffiliateIntent = 'travel' | 'team' | 'creator' | 'general';

/**
 * Orders offers by page intent so travel pages surface flights/hotels/sleep gear,
 * while team/creator pages surface gear/transfers/flexible work stays first.
 */
export function getContextualOffers(intent: AffiliateIntent = 'general'): AffiliateOffer[] {
  const byId = (ids: AffiliateOffer['id'][]) =>
    ids
      .map((id) => defaultTravelAffiliates.find((o) => o.id === id))
      .filter((o): o is AffiliateOffer => Boolean(o));

  switch (intent) {
    case 'travel':
      return byId(['flights', 'hotels', 'transfers', 'gear', 'tours', 'jets']);
    case 'team':
      return byId(['gear', 'hotels', 'flights', 'transfers', 'tours', 'jets']);
    case 'creator':
      return byId(['gear', 'tours', 'hotels', 'flights', 'transfers', 'jets']);
    default:
      return defaultTravelAffiliates;
  }
}
