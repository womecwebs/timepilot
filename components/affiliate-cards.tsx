import { Plane, Hotel, Map, Car, Crown, Package } from 'lucide-react';
import { affiliateLinks } from '@/lib/affiliate-links';

interface AffiliateCardProps {
  title: string;
  description: string;
  link: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'featured';
}

export function AffiliateCard({
  title,
  description,
  link,
  icon,
  variant = 'default',
}: AffiliateCardProps) {
  const isFeatured = variant === 'featured';

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener sponsored nofollow"
      className={`block p-4 rounded-lg border transition-all hover:shadow-lg ${
        isFeatured
          ? 'bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 hover:border-primary/40'
          : 'bg-card hover:border-primary/30'
      }`}
    >
      {icon && (
        <div className={`mb-3 ${isFeatured ? 'text-primary' : 'text-muted-foreground'}`}>
          {icon}
        </div>
      )}
      <h3 className={`font-semibold mb-1 ${isFeatured ? 'text-lg' : ''}`}>{title}</h3>
      <p className="text-sm text-muted-foreground mb-3">{description}</p>
      <span
        className={`text-sm font-medium ${
          isFeatured ? 'text-primary' : 'text-foreground'
        } hover:underline`}
      >
        Learn more →
      </span>
    </a>
  );
}

export function TravelAffiliates() {
  const affiliates = [
    {
      title: 'Book Flights',
      description: 'Compare prices from hundreds of airlines and find the best deals.',
      link: affiliateLinks.kiwi.flights,
      icon: <Plane className="h-6 w-6" />,
    },
    {
      title: 'Find Hotels',
      description: 'Discover great accommodations at competitive prices worldwide.',
      link: affiliateLinks.expedia.hotels,
      icon: <Hotel className="h-6 w-6" />,
    },
    {
      title: 'Explore Tours',
      description: 'Book unforgettable experiences and activities at your destination.',
      link: affiliateLinks.viator.tours,
      icon: <Map className="h-6 w-6" />,
    },
    {
      title: 'Airport Transfers',
      description: 'Reliable pickup and drop-off services from airports worldwide.',
      link: affiliateLinks.kiwi.transfers,
      icon: <Car className="h-6 w-6" />,
    },
    {
      title: 'Private Jets',
      description: 'Luxury private jet charter for discerning travelers.',
      link: affiliateLinks.villiers.privateJets,
      icon: <Crown className="h-6 w-6" />,
      variant: 'featured' as const,
    },
    {
      title: 'Travel Gear',
      description: 'Essential travel accessories, gadgets, and packing essentials.',
      link: affiliateLinks.amazon.travelProducts,
      icon: <Package className="h-6 w-6" />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="text-xs text-muted-foreground">
        * Affiliate links - we may earn a commission at no extra cost to you.
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {affiliates.map((item, index) => (
          <AffiliateCard
            key={index}
            title={item.title}
            description={item.description}
            link={item.link}
            icon={item.icon}
            variant={item.variant}
          />
        ))}
      </div>
    </div>
  );
}

export function CityTravelAffiliates({ cityName }: { cityName: string }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Travel to {cityName}</h3>
      <p className="text-sm text-muted-foreground">
        Planning a trip to {cityName}? Check out these deals:
      </p>
      <TravelAffiliates />
    </div>
  );
}

export function JetLagAffiliates() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Jet Lag Recovery Products</h3>
      <p className="text-sm text-muted-foreground">
        Essential products to help you recover from jet lag faster:
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AffiliateCard
          title="Sleep Accessories"
          description="Eye masks, earplugs, and sleep aids for better rest."
          link={affiliateLinks.amazon.travelProducts}
          icon={<Package className="h-6 w-6" />}
        />
        <AffiliateCard
          title="Travel Pillows"
          description="Comfortable neck support for long flights."
          link={affiliateLinks.amazon.travelProducts}
          icon={<Package className="h-6 w-6" />}
        />
        <AffiliateCard
          title="Jet Lag Aids"
          description="Supplements and remedies to adjust faster."
          link={affiliateLinks.amazon.travelProducts}
          icon={<Package className="h-6 w-6" />}
        />
      </div>
    </div>
  );
}

export function FlightsHotelsRow() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <AffiliateCard
        title="Compare Flights"
        description="Find the best flight deals for your journey"
        link={affiliateLinks.kiwi.flights}
        icon={<Plane className="h-5 w-5" />}
        variant="featured"
      />
      <AffiliateCard
        title="Book Hotels"
        description="Discover perfect accommodations at great prices"
        link={affiliateLinks.expedia.hotels}
        icon={<Hotel className="h-5 w-5" />}
        variant="featured"
      />
    </div>
  );
}
