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
    description: 'Search hundreds of airlines and multi-city routes to catch lower fares before prices jump.',
    ctaLabel: 'Compare Flights',
    partnerName: 'Kiwi.com',
    link: affiliateLinks.kiwi.flights,
    cityTitleTemplate: 'Compare Flights to {city}',
    cityDescriptionTemplate: 'Scan airline routes and flexible dates into {city} in one search.',
    featured: true,
  },
  {
    id: 'hotels',
    category: 'hotels',
    eyebrow: 'Stays',
    title: 'Book Top-Rated Hotels',
    description: 'Unlock member rates, flexible cancellations, and stays near transit or business hubs worldwide.',
    ctaLabel: 'Check Hotel Rates',
    partnerName: 'Expedia',
    link: affiliateLinks.expedia.hotels,
    cityTitleTemplate: 'Find Hotels in {city}',
    cityDescriptionTemplate: 'Compare central neighborhoods, reviews, and flexible rates in {city}.',
    featured: true,
  },
  {
    id: 'tours',
    category: 'tours',
    eyebrow: 'Experiences',
    title: 'Book Tours & Local Passes',
    description: 'Skip ticket lines with curated day trips, guided city walks, and free cancellation options.',
    ctaLabel: 'Browse Tours',
    partnerName: 'Viator',
    link: affiliateLinks.viator.tours,
    cityTitleTemplate: 'Explore Tours in {city}',
    cityDescriptionTemplate: 'Reserve top-rated guided tours and local experiences around {city}.',
  },
  {
    id: 'transfers',
    category: 'transfers',
    eyebrow: 'Airport Transit',
    title: 'Pre-Book Airport Transfers',
    description: 'Land stress-free with reliable pickups lined up around your local arrival time.',
    ctaLabel: 'View Transfers',
    partnerName: 'Kiwi.com',
    link: affiliateLinks.kiwi.transfers,
    cityTitleTemplate: '{city} Airport Transfers',
    cityDescriptionTemplate: 'Line up dependable pickup and drop-off from {city} airports.',
  },
  {
    id: 'jets',
    category: 'jets',
    eyebrow: 'Private Charter',
    title: 'Fly Private on Your Schedule',
    description: 'Compare real-time charter quotes from verified global operators with direct route flexibility.',
    ctaLabel: 'Request Quotes',
    partnerName: 'Villiers Jets',
    link: affiliateLinks.villiers.privateJets,
    cityTitleTemplate: 'Private Charter to {city}',
    cityDescriptionTemplate: 'Compare bespoke charter aircraft and flexible departure slots to {city}.',
    featured: true,
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Travel Essentials',
    title: 'Pack Smarter for Long Flights',
    description: 'Shop universal adapters, sleep masks, neck pillows, and carry-on gear trusted by frequent flyers.',
    ctaLabel: 'Shop Travel Gear',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
  },
];

export const jetLagProductOffers: AffiliateOffer[] = [
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Deep Rest',
    title: 'Blackout Sleep Accessories',
    description: 'Contoured eye masks and noise-reducing earplugs designed to block cabin light and chatter.',
    ctaLabel: 'View Sleep Gear',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Neck Support',
    title: 'Ergonomic Travel Pillows',
    description: 'Supportive memory-foam neck pillows that help you arrive without stiffness after long-haul flights.',
    ctaLabel: 'Browse Pillows',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
  },
  {
    id: 'gear',
    category: 'gear',
    eyebrow: 'Fast Reset',
    title: 'Long-Haul Recovery Essentials',
    description: 'Hydration kits, compression socks, and organizer pouches for smoother circadian adjustment.',
    ctaLabel: 'Shop Essentials',
    partnerName: 'Amazon',
    link: affiliateLinks.amazon.travelProducts,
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
