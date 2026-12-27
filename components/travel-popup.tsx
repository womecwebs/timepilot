'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { X, Plane, Hotel, Map, Car, Crown, Package, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { defaultTravelAffiliates, type AffiliateOffer } from '@/lib/affiliate-links';

const POPUP_DISMISSED_KEY = 'timepilot-popup-dismissed';
const POPUP_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days after dismissal
const POPUP_DELAY_MS = 10000; // 10 seconds

function PopupIcon({ category }: { category: AffiliateOffer['category'] }) {
  switch (category) {
    case 'flights':
      return <Plane className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />;
    case 'hotels':
      return <Hotel className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />;
    case 'tours':
      return <Map className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />;
    case 'transfers':
      return <Car className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />;
    case 'jets':
      return <Crown className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />;
    case 'gear':
    default:
      return <Package className="h-4 w-4 text-sky-600 dark:text-sky-300 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />;
  }
}

const shortLabels: Record<AffiliateOffer['id'], string> = {
  flights: 'Flights',
  hotels: 'Hotels',
  tours: 'Tours',
  transfers: 'Transfers',
  jets: 'Private Jets',
  gear: 'Travel Gear',
};

export function TravelPopup() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith('/embed')) {
      setIsVisible(false);
      return;
    }

    const dismissedAt = localStorage.getItem(POPUP_DISMISSED_KEY);
    if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) <= POPUP_INTERVAL_MS) {
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, POPUP_DELAY_MS);

    return () => clearTimeout(timer);
  }, [pathname]);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem(POPUP_DISMISSED_KEY, Date.now().toString());
  };

  if (!isVisible || pathname?.startsWith('/embed')) return null;

  const flightOffer = defaultTravelAffiliates[0];

  return (
    <aside
      className="affiliate-glass fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm p-4 sm:p-5 animate-in slide-in-from-bottom-4 fade-in duration-300"
      role="region"
      aria-label="Travel booking quick links"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full bg-sky-400/10 blur-2xl"
      />

      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-3 right-3 z-10 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
        aria-label="Dismiss travel card"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="relative pr-8 mb-3.5">
        <div className="text-[11px] font-medium text-sky-700 dark:text-sky-300 mb-1">
          Travel Quick Picks
        </div>
        <h2 className="text-base font-semibold leading-snug text-slate-900 dark:text-white">
          Planning a trip across time zones?
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Compare live flights, stays, tours, and airport transfers in seconds.
        </p>
      </div>

      <div className="relative grid grid-cols-3 gap-2 mb-3.5">
        {defaultTravelAffiliates.map((offer) => (
          <a
            key={offer.id}
            href={offer.link}
            target="_blank"
            rel="noopener sponsored nofollow"
            className="group flex flex-col items-center justify-center gap-1.5 rounded-lg border border-slate-900/10 bg-white/60 px-2 py-2.5 text-center transition-all hover:border-sky-500/40 hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-white/10 dark:bg-slate-800/60 dark:hover:border-sky-300/40 dark:hover:bg-slate-800/90"
          >
            <PopupIcon category={offer.category} />
            <span className="text-[11px] font-medium whitespace-nowrap text-slate-800 dark:text-slate-100">
              {shortLabels[offer.id]}
            </span>
          </a>
        ))}
      </div>

      <div className="relative flex flex-col gap-2.5">
        <a
          href={flightOffer.link}
          target="_blank"
          rel="noopener sponsored nofollow"
          className="affiliate-cta w-full text-xs py-2"
        >
          <span>Compare Flight Deals</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>

        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] leading-snug text-slate-600 dark:text-slate-400">
            Affiliate links may earn us a commission.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            Not now
          </Button>
        </div>
      </div>
    </aside>
  );
}
