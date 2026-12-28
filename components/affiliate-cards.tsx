import { ArrowUpRight } from 'lucide-react';
import {
  defaultTravelAffiliates,
  jetLagProductOffers,
} from '@/lib/affiliate-links';
import {
  AdBanner728x150,
  AdRectangle300x250,
  AdSkyscraper300x600,
  AdSquareCard,
} from '@/components/ad-units';

export function CityTravelAffiliates({ cityName }: { cityName: string }) {
  return (
    <div className="space-y-3">
      <AdSkyscraper300x600 startIndex={0} cityName={cityName} />
    </div>
  );
}

export function FlightsHotelsRow() {
  const flights = defaultTravelAffiliates.find((item) => item.id === 'flights')!;
  const hotels = defaultTravelAffiliates.find((item) => item.id === 'hotels')!;

  return (
    <div className="mx-auto grid max-w-[752px] grid-cols-1 sm:grid-cols-2 gap-6">
      <AdSquareCard offer={flights} />
      <AdSquareCard offer={hotels} />
    </div>
  );
}

export function JetLagAffiliates() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-foreground">
          Jet Lag Recovery Essentials
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Practical gear and travel essentials for smoother time-zone transitions.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {jetLagProductOffers.map((offer) => (
          <a
            key={offer.title}
            href={offer.link}
            target="_blank"
            rel="noopener sponsored nofollow"
            className="tp-ad-glass-borderless group flex aspect-square w-full flex-col justify-between p-5"
          >
            <img
              src={offer.image}
              alt={offer.imageAlt}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover grayscale transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black/90"
            />
            <div className="relative text-[10px] uppercase tracking-[0.2em] text-neutral-300">
              {offer.eyebrow} · {offer.partnerName}
            </div>
            <div className="relative">
              <h4 className="text-lg font-bold uppercase leading-tight text-white">
                {offer.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-200">
                {offer.description}
              </p>
              <span className="tp-ad-cta mt-4">
                <span>{offer.ctaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </a>
        ))}
      </div>
      <AdBanner728x150 startIndex={0} />
    </div>
  );
}

export function PairRectangleOffer({
  cityName,
  startIndex = 0,
}: {
  cityName?: string;
  startIndex?: number;
}) {
  return <AdRectangle300x250 cityName={cityName} startIndex={startIndex} />;
}
