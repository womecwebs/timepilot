'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { X, Plane, Hotel, Map, Car, Crown, Package, ArrowUpRight } from 'lucide-react';
import { defaultTravelAffiliates, type AffiliateOffer } from '@/lib/affiliate-links';

const POPUP_SESSION_KEY = 'timepilot-popup-session-dismissed';
const POPUP_DELAY_MS = 10000; // 10 seconds after page load, once per browser session

function PopupIcon({ category }: { category: AffiliateOffer['category'] }) {
  const cls = 'h-4 w-4 text-white transition-transform group-hover:-translate-y-0.5';
  switch (category) {
    case 'flights':
      return <Plane className="h-4 w-4 text-white transition-transform group-hover:translate-x-0.5" aria-hidden="true" />;
    case 'hotels':
      return <Hotel className={cls} aria-hidden="true" />;
    case 'tours':
      return <Map className={cls} aria-hidden="true" />;
    case 'transfers':
      return <Car className="h-4 w-4 text-white transition-transform group-hover:translate-x-0.5" aria-hidden="true" />;
    case 'jets':
      return <Crown className={cls} aria-hidden="true" />;
    case 'gear':
    default:
      return <Package className={cls} aria-hidden="true" />;
  }
}

const shortLabels: Record<AffiliateOffer['id'], string> = {
  flights: 'Flights',
  hotels: 'Hotels',
  tours: 'Tours',
  transfers: 'Transfers',
  jets: 'Private Jets',
  gear: 'Gear',
};

export function TravelPopup() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const [isVisible, setIsVisible] = useState(false);

  // Single root-mounted 10s timer that does NOT reset on client-side route navigation.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(POPUP_SESSION_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }

    const timer = window.setTimeout(() => {
      if (!pathnameRef.current?.startsWith('/embed')) {
        setIsVisible(true);
      }
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      sessionStorage.setItem(POPUP_SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors.
    }
  };

  if (!isVisible || pathname?.startsWith('/embed')) return null;

  const flightOffer = defaultTravelAffiliates[0];

  return (
    <aside
      className="tp-ad-glass fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-[340px] animate-in slide-in-from-bottom-4 fade-in duration-300"
      role="region"
      aria-label="Travel booking quick picks"
    >
      {/* Monochrome Photo Top Strip */}
      <div className="relative h-24 w-full overflow-hidden bg-neutral-900">
        <img
          src={flightOffer.image}
          alt={flightOffer.imageAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover grayscale"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/50 to-black/30"
        />

        <button
          type="button"
          onClick={handleDismiss}
          className="tp-ad-ctrl absolute top-2.5 right-2.5 h-7 w-7"
          aria-label="Close travel card"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="absolute bottom-2.5 left-4 right-10">
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-300">
            Travel Quick Picks · Partner Links
          </p>
          <h2 className="text-base font-bold leading-tight text-white">
            Planning a trip soon?
          </h2>
        </div>
      </div>

      {/* Frosted Dark-Glass Body */}
      <div className="bg-neutral-950/90 p-4 backdrop-blur-md">
        <p className="mb-3 text-xs leading-relaxed text-neutral-300">
          Compare live flights, hotels, tours, and airport transfers in seconds.
        </p>

        <div className="mb-3.5 grid grid-cols-3 gap-1.5">
          {defaultTravelAffiliates.map((offer) => (
            <a
              key={offer.id}
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="group flex flex-col items-center justify-center gap-1 rounded-none border border-white/10 bg-white/5 px-2 py-2.5 text-center transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <PopupIcon category={offer.category} />
              <span className="text-[11px] font-medium whitespace-nowrap text-neutral-100">
                {shortLabels[offer.id]}
              </span>
            </a>
          ))}
        </div>

        <a
          href={flightOffer.link}
          target="_blank"
          rel="noopener sponsored nofollow"
          className="tp-ad-cta w-full py-2.5"
        >
          <span>Compare Flights</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-[10px] leading-snug text-neutral-400">
            Affiliate links may earn us a commission.
          </p>
          <button
            type="button"
            onClick={handleDismiss}
            className="text-[11px] font-medium text-neutral-300 underline underline-offset-2 hover:text-white whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      </div>
    </aside>
  );
}
