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

export interface AffiliateCard {
  title: string;
  description: string;
  link: string;
  category: 'flights' | 'hotels' | 'tours' | 'transfers' | 'jets' | 'gear';
}

export const defaultTravelAffiliates: AffiliateCard[] = [
  {
    title: 'Book Flights',
    description: 'Compare prices from hundreds of airlines',
    link: affiliateLinks.kiwi.flights,
    category: 'flights',
  },
  {
    title: 'Find Hotels',
    description: 'Discover accommodations at great prices',
    link: affiliateLinks.expedia.hotels,
    category: 'hotels',
  },
  {
    title: 'Explore Tours',
    description: 'Book unforgettable experiences worldwide',
    link: affiliateLinks.viator.tours,
    category: 'tours',
  },
  {
    title: 'Airport Transfers',
    description: 'Reliable airport pickup and drop-off',
    link: affiliateLinks.kiwi.transfers,
    category: 'transfers',
  },
  {
    title: 'Private Jets',
    description: 'Luxury private jet charter services',
    link: affiliateLinks.villiers.privateJets,
    category: 'jets',
  },
  {
    title: 'Travel Gear',
    description: 'Essential travel accessories and gadgets',
    link: affiliateLinks.amazon.travelProducts,
    category: 'gear',
  },
];
