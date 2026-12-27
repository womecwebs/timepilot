import { Plane, Hotel, Map, Car, Crown, Package, ArrowUpRight } from 'lucide-react';
import {
  defaultTravelAffiliates,
  jetLagProductOffers,
  formatOfferForCity,
  type AffiliateOffer,
} from '@/lib/affiliate-links';
import { RotatingAffiliateCard } from '@/components/affiliate-rotating-banner';

function CategoryIcon({
  category,
  className = 'h-5 w-5',
}: {
  category: AffiliateOffer['category'];
  className?: string;
}) {
  switch (category) {
    case 'flights':
      return <Plane className={className} aria-hidden="true" />;
    case 'hotels':
      return <Hotel className={className} aria-hidden="true" />;
    case 'tours':
      return <Map className={className} aria-hidden="true" />;
    case 'transfers':
      return <Car className={className} aria-hidden="true" />;
    case 'jets':
      return <Crown className={className} aria-hidden="true" />;
    case 'gear':
    default:
      return <Package className={className} aria-hidden="true" />;
  }
}

interface AffiliateCardProps {
  title: string;
  description: string;
  link: string;
  icon?: React.ReactNode;
  eyebrow?: string;
  partnerName?: string;
  ctaLabel?: string;
  variant?: 'default' | 'featured';
  compact?: boolean;
}

export function AffiliateCard({
  title,
  description,
  link,
  icon,
  eyebrow,
  partnerName,
  ctaLabel = 'Explore offer',
  variant = 'default',
  compact = false,
}: AffiliateCardProps) {
  const isFeatured = variant === 'featured';

  return (
    <div
      className={`affiliate-glass group flex h-full flex-col justify-between ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      {isFeatured && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-32 w-32 rounded-full bg-sky-400/10 blur-2xl dark:bg-sky-400/10"
        />
      )}

      <div className="relative">
        <div className="flex items-start gap-3 mb-3">
          {icon && (
            <div
              className={`affiliate-icon-shell ${
                compact ? 'h-9 w-9' : 'h-10 w-10'
              } group-hover:scale-105`}
            >
              {icon}
            </div>
          )}
          <div className="min-w-0 flex-1 pt-0.5">
            {(eyebrow || partnerName) && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mb-0.5">
                {eyebrow && (
                  <span className="font-medium text-sky-700 dark:text-sky-300">
                    {eyebrow}
                  </span>
                )}
                {eyebrow && partnerName && <span aria-hidden="true">·</span>}
                {partnerName && <span>{partnerName}</span>}
              </div>
            )}
            <h3
              className={`font-semibold leading-snug text-slate-900 dark:text-white ${
                compact ? 'text-sm' : isFeatured ? 'text-base sm:text-lg' : 'text-base'
              }`}
            >
              {title}
            </h3>
          </div>
        </div>

        <p
          className={`leading-relaxed text-slate-600 dark:text-slate-300 ${
            compact ? 'text-xs mb-3.5' : 'text-sm mb-4'
          }`}
        >
          {description}
        </p>
      </div>

      <div className="relative mt-auto">
        <a
          href={link}
          target="_blank"
          rel="noopener sponsored nofollow"
          className={`affiliate-cta w-full ${compact ? 'text-xs py-2' : ''}`}
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function TravelAffiliates({
  layout = 'grid',
  cityName,
}: {
  layout?: 'grid' | 'sidebar';
  cityName?: string;
} = {}) {
  const isSidebar = layout === 'sidebar';

  return (
    <div className="space-y-3">
      <div className="text-[11px] text-slate-600 dark:text-slate-400">
        Partner links — we may earn a commission at no extra cost to you.
      </div>
      <div
        className={
          isSidebar
            ? 'flex flex-col gap-3'
            : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
        }
      >
        {defaultTravelAffiliates.map((offer) => {
          const copy = formatOfferForCity(offer, cityName);
          return (
            <AffiliateCard
              key={offer.id}
              title={copy.title}
              description={copy.description}
              link={offer.link}
              eyebrow={offer.eyebrow}
              partnerName={offer.partnerName}
              ctaLabel={offer.ctaLabel}
              variant={offer.featured ? 'featured' : 'default'}
              compact={isSidebar}
              icon={<CategoryIcon category={offer.category} className={isSidebar ? 'h-4 w-4' : 'h-5 w-5'} />}
            />
          );
        })}
      </div>
    </div>
  );
}

export function CityTravelAffiliates({ cityName }: { cityName: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          Travel to {cityName}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Compare live travel options for your trip to {cityName}.
        </p>
      </div>
      <RotatingAffiliateCard cityName={cityName} />
      <TravelAffiliates layout="sidebar" cityName={cityName} />
    </div>
  );
}

export function JetLagAffiliates() {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          Jet Lag Recovery Essentials
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Helpful sleep and comfort gear for faster adjustment across time zones.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {jetLagProductOffers.map((offer) => (
          <AffiliateCard
            key={offer.title}
            title={offer.title}
            description={offer.description}
            link={offer.link}
            eyebrow={offer.eyebrow}
            partnerName={offer.partnerName}
            ctaLabel={offer.ctaLabel}
            icon={<CategoryIcon category={offer.category} className="h-5 w-5" />}
          />
        ))}
      </div>
    </div>
  );
}

export function FlightsHotelsRow() {
  const flightOffer = defaultTravelAffiliates.find((item) => item.id === 'flights')!;
  const hotelOffer = defaultTravelAffiliates.find((item) => item.id === 'hotels')!;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <AffiliateCard
        title={flightOffer.title}
        description={flightOffer.description}
        link={flightOffer.link}
        eyebrow={flightOffer.eyebrow}
        partnerName={flightOffer.partnerName}
        ctaLabel={flightOffer.ctaLabel}
        icon={<Plane className="h-5 w-5 animate-tp-glide" aria-hidden="true" />}
        variant="featured"
      />
      <AffiliateCard
        title={hotelOffer.title}
        description={hotelOffer.description}
        link={hotelOffer.link}
        eyebrow={hotelOffer.eyebrow}
        partnerName={hotelOffer.partnerName}
        ctaLabel={hotelOffer.ctaLabel}
        icon={<Hotel className="h-5 w-5 animate-tp-float" aria-hidden="true" />}
        variant="featured"
      />
    </div>
  );
}
