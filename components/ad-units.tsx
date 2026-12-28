'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plane,
  Hotel,
  Map,
  Car,
  Crown,
  Package,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  defaultTravelAffiliates,
  formatOfferForCity,
  type AffiliateOffer,
} from '@/lib/affiliate-links';

const ROTATE_INTERVAL_MS = 7000;

function useOfferRotator(startIndex = 0, total = defaultTravelAffiliates.length) {
  const [activeIndex, setActiveIndex] = useState(startIndex % total);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(goNext, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, goNext, activeIndex]);

  const pauseHandlers = {
    onMouseEnter: () => setIsPaused(true),
    onMouseLeave: () => setIsPaused(false),
    onFocus: () => setIsPaused(true),
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setIsPaused(false);
      }
    },
  };

  return { activeIndex, setActiveIndex, isPaused, goNext, goPrev, pauseHandlers };
}

function OfferIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: AffiliateOffer['category'];
  className?: string;
}) {
  const anim = category === 'flights' || category === 'transfers' ? 'animate-tp-glide' : 'animate-tp-float';
  const cls = `${className} ${anim}`.trim();

  switch (category) {
    case 'flights':
      return <Plane className={cls} aria-hidden="true" />;
    case 'hotels':
      return <Hotel className={cls} aria-hidden="true" />;
    case 'tours':
      return <Map className={cls} aria-hidden="true" />;
    case 'transfers':
      return <Car className={cls} aria-hidden="true" />;
    case 'jets':
      return <Crown className={cls} aria-hidden="true" />;
    case 'gear':
    default:
      return <Package className={cls} aria-hidden="true" />;
  }
}

function ProgressBar({ resetKey, isPaused }: { resetKey: string; isPaused: boolean }) {
  return (
    <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10">
      <div
        key={resetKey}
        className="h-full w-full bg-white/80 animate-tp-progress"
        style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
      />
    </div>
  );
}

/** Authentic 728x90 Leaderboard Banner (sharp dark-glass monochrome + photo panel) */
export function AdLeaderboard728x90({
  startIndex = 0,
  cityName,
  className = '',
}: {
  startIndex?: number;
  cityName?: string;
  className?: string;
}) {
  const { activeIndex, setActiveIndex, isPaused, goNext, goPrev, pauseHandlers } =
    useOfferRotator(startIndex);
  const offer = defaultTravelAffiliates[activeIndex];
  const copy = formatOfferForCity(offer, cityName);

  return (
    <div
      className={`mx-auto w-full max-w-[728px] ${className}`}
      aria-label="Partner travel offer"
    >
      <div
        className="tp-ad-glass group flex h-[90px] w-full items-stretch"
        {...pauseHandlers}
      >
        <div className="relative hidden sm:block w-[138px] shrink-0 overflow-hidden bg-neutral-900">
          <img
            key={`img-728x90-${offer.id}`}
            src={offer.image}
            alt={offer.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/10 to-neutral-950/60" />
        </div>

        <div
          key={`body-728x90-${offer.id}`}
          className="flex flex-1 items-center justify-between gap-3 px-4 py-2 min-w-0 animate-tp-offer-in"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-neutral-400">
              <OfferIcon category={offer.category} className="h-3 w-3 text-white" />
              <span>{offer.eyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>{offer.partnerName}</span>
              <span aria-hidden="true">·</span>
              <span>Ad</span>
            </div>
            <p className="truncate text-sm sm:text-base font-bold tracking-tight text-white mt-0.5">
              {copy.title}
            </p>
            <p className="hidden md:block truncate text-xs text-neutral-300">
              {copy.description}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="tp-ad-cta px-3 py-2 text-[11px]"
            >
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            <div className="hidden sm:flex flex-col gap-1">
              <button
                type="button"
                onClick={goNext}
                aria-label="Next offer"
                className="tp-ad-ctrl h-5 w-5"
              >
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous offer"
                className="tp-ad-ctrl h-5 w-5"
              >
                <ChevronLeft className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <ProgressBar resetKey={`728x90-${activeIndex}`} isPaused={isPaused} />
      </div>
      <div className="mt-1 flex items-center justify-end gap-1.5">
        {defaultTravelAffiliates.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show ${item.title}`}
            className={`h-[3px] transition-all ${
              idx === activeIndex ? 'w-5 bg-neutral-200' : 'w-2 bg-neutral-600 hover:bg-neutral-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/** Taller 728x150 Feature Banner for homepage showcase slots */
export function AdBanner728x150({
  startIndex = 1,
  className = '',
}: {
  startIndex?: number;
  className?: string;
}) {
  const { activeIndex, setActiveIndex, isPaused, goNext, goPrev, pauseHandlers } =
    useOfferRotator(startIndex);
  const offer = defaultTravelAffiliates[activeIndex];

  return (
    <div
      className={`mx-auto w-full max-w-[728px] ${className}`}
      aria-label="Featured partner banner"
    >
      <div
        className="tp-ad-glass group relative flex min-h-[150px] w-full flex-col sm:flex-row items-stretch"
        {...pauseHandlers}
      >
        <div className="relative h-28 sm:h-auto sm:w-[240px] shrink-0 overflow-hidden bg-neutral-900">
          <img
            key={`img-728x150-${offer.id}`}
            src={offer.image}
            alt={offer.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/20 to-neutral-950/75" />
        </div>

        <div
          key={`body-728x150-${offer.id}`}
          className="relative flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5 min-w-0 animate-tp-offer-in"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-neutral-400">
                <OfferIcon category={offer.category} className="h-3.5 w-3.5 text-white" />
                <span>{offer.eyebrow}</span>
                <span aria-hidden="true">·</span>
                <span>{offer.partnerName}</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                Partner link
              </span>
            </div>
            <h3 className="mt-1.5 text-lg sm:text-xl font-bold tracking-tight text-white leading-tight">
              {offer.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {offer.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="tp-ad-cta"
            >
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous offer"
                className="tp-ad-ctrl"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-1 px-1">
                {defaultTravelAffiliates.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${item.title}`}
                    className={`h-[3px] transition-all ${
                      idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-neutral-600 hover:bg-neutral-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next offer"
                className="tp-ad-ctrl"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <ProgressBar resetKey={`728x150-${activeIndex}`} isPaused={isPaused} />
      </div>
    </div>
  );
}

/** Compact 320x100 horizontal banner for mobile and between tool sections */
export function AdBanner320x100({
  startIndex = 2,
  className = '',
}: {
  startIndex?: number;
  className?: string;
}) {
  const { activeIndex, isPaused, pauseHandlers } = useOfferRotator(startIndex);
  const offer = defaultTravelAffiliates[activeIndex];

  return (
    <div
      className={`mx-auto w-full max-w-[320px] ${className}`}
      aria-label="Compact partner banner"
    >
      <div
        className="tp-ad-glass group relative flex h-[100px] w-full items-stretch"
        {...pauseHandlers}
      >
        <img
          src={offer.image}
          alt={offer.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover grayscale opacity-40 transition-transform duration-500 group-hover:scale-105"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/90 via-neutral-950/75 to-neutral-950/60" />

        <div
          key={`body-320x100-${offer.id}`}
          className="relative flex w-full items-center justify-between gap-2.5 px-3.5 py-2.5 animate-tp-offer-in"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-neutral-400">
              <span>{offer.eyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>Ad</span>
            </div>
            <p className="text-sm font-bold leading-tight text-white line-clamp-2 mt-0.5">
              {offer.title}
            </p>
          </div>

          <a
            href={offer.link}
            target="_blank"
            rel="noopener sponsored nofollow"
            className="tp-ad-cta px-2.5 py-1.5 text-[10px]"
          >
            <span>Open</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <ProgressBar resetKey={`320x100-${activeIndex}`} isPaused={isPaused} />
      </div>
    </div>
  );
}

/** Responsive 728x90 (desktop) / 320x100 (mobile) inline banner for guides & blog */
export function AdResponsiveBanner({
  startIndex = 0,
  className = '',
}: {
  startIndex?: number;
  className?: string;
}) {
  return (
    <div className={`w-full ${className}`}>
      <div className="hidden sm:block">
        <AdLeaderboard728x90 startIndex={startIndex} />
      </div>
      <div className="sm:hidden">
        <AdBanner320x100 startIndex={startIndex} />
      </div>
    </div>
  );
}

/** Authentic 300x250 Medium Rectangle card for city-pair pages & mid-page slots */
export function AdRectangle300x250({
  startIndex = 0,
  cityName,
  className = '',
}: {
  startIndex?: number;
  cityName?: string;
  className?: string;
}) {
  const { activeIndex, setActiveIndex, isPaused, pauseHandlers } =
    useOfferRotator(startIndex);
  const offer = defaultTravelAffiliates[activeIndex];
  const copy = formatOfferForCity(offer, cityName);

  return (
    <div
      className={`mx-auto w-full max-w-[300px] ${className}`}
      aria-label="Partner offer card"
    >
      <div
        className="tp-ad-glass group relative flex h-[250px] w-full flex-col justify-between p-5"
        {...pauseHandlers}
      >
        <img
          key={`img-300x250-${offer.id}`}
          src={offer.image}
          alt={offer.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover grayscale opacity-50 transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/90 via-neutral-950/70 to-black/90"
        />

        <div key={`body-300x250-${offer.id}`} className="relative flex h-full flex-col justify-between animate-tp-offer-in">
          <div>
            <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-neutral-300">
              <span className="flex items-center gap-1.5">
                <OfferIcon category={offer.category} className="h-3.5 w-3.5 text-white" />
                {offer.eyebrow}
              </span>
              <span className="text-neutral-400">Partner</span>
            </div>
            <h3 className="mt-3 text-xl font-bold leading-tight tracking-tight text-white">
              {copy.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-200 line-clamp-3">
              {copy.description}
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="tp-ad-cta w-full"
            >
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>

            <div className="flex items-center justify-between text-[10px] text-neutral-400">
              <span>{offer.partnerName}</span>
              <div className="flex items-center gap-1">
                {defaultTravelAffiliates.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${item.eyebrow}`}
                    className={`h-[3px] transition-all ${
                      idx === activeIndex ? 'w-4 bg-white' : 'w-1.5 bg-neutral-500'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ProgressBar resetKey={`300x250-${activeIndex}`} isPaused={isPaused} />
      </div>
    </div>
  );
}

/** Authentic 300x600 Half-Page Tall Skyscraper Banner (inspired by Screenshot 1) */
export function AdSkyscraper300x600({
  startIndex = 0,
  cityName,
  className = '',
}: {
  startIndex?: number;
  cityName?: string;
  className?: string;
}) {
  const { activeIndex, setActiveIndex, isPaused, goNext, goPrev, pauseHandlers } =
    useOfferRotator(startIndex);
  const offer = defaultTravelAffiliates[activeIndex];
  const copy = formatOfferForCity(offer, cityName);

  return (
    <aside
      className={`mx-auto w-full max-w-[300px] ${className}`}
      aria-label={cityName ? `Travel deals for ${cityName}` : 'Partner travel spotlight'}
    >
      <div
        className="tp-ad-glass group relative flex h-[600px] w-full flex-col"
        {...pauseHandlers}
      >
        {/* Top Glass Brand/Copy Panel */}
        <div
          key={`top-300x600-${offer.id}`}
          className="relative flex flex-1 flex-col justify-between bg-neutral-950/90 p-6 backdrop-blur-md animate-tp-offer-in"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-neutral-300">
                <OfferIcon category={offer.category} className="h-4 w-4 text-white" />
                <span>{offer.partnerName}</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                Ad
              </span>
            </div>

            <div className="mt-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">
                {offer.eyebrow}
              </p>
              <h3 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-white">
                {copy.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                {copy.description}
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <a
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="tp-ad-cta w-full py-3"
            >
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {defaultTravelAffiliates.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show ${item.title}`}
                    className={`h-[3px] transition-all ${
                      idx === activeIndex ? 'w-5 bg-white' : 'w-2 bg-neutral-700 hover:bg-neutral-500'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous offer"
                  className="tp-ad-ctrl"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next offer"
                  className="tp-ad-ctrl"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom High-Contrast Monochrome Photo Panel */}
        <div className="relative h-[250px] w-full shrink-0 overflow-hidden bg-neutral-900">
          <img
            key={`img-300x600-${offer.id}`}
            src={offer.image}
            alt={offer.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full w-full object-cover grayscale transition-transform duration-700 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-neutral-950/60 via-transparent to-black/70"
          />
          <p className="absolute bottom-3 left-4 right-4 text-[10px] text-neutral-300">
            Affiliate link — no extra cost to you.
          </p>
        </div>

        <ProgressBar resetKey={`300x600-${activeIndex}`} isPaused={isPaused} />
      </div>
    </aside>
  );
}

/** Borderless Sharp Square Photo Card (inspired by Screenshot 3) */
export function AdSquareCard({
  offer,
  cityName,
  className = '',
}: {
  offer: AffiliateOffer;
  cityName?: string;
  className?: string;
}) {
  const copy = formatOfferForCity(offer, cityName);

  return (
    <a
      href={offer.link}
      target="_blank"
      rel="noopener sponsored nofollow"
      className={`tp-ad-glass-borderless group block aspect-square w-full max-w-[360px] mx-auto ${className}`}
    >
      <img
        src={offer.image}
        alt={offer.imageAlt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="h-full w-full object-cover grayscale transition-transform duration-700 group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90"
      />

      <div className="absolute inset-0 flex flex-col justify-between p-6">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-neutral-300">
          <span>{offer.eyebrow}</span>
          <span className="text-neutral-400">Partner</span>
        </div>

        <div>
          <h3 className="text-2xl sm:text-3xl font-bold uppercase leading-[1.05] tracking-tight text-white">
            {copy.title}
          </h3>
          <p className="mt-2.5 text-xs sm:text-sm text-neutral-200 max-w-[26ch] leading-relaxed">
            {copy.description}
          </p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="tp-ad-cta">
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </span>
            <span className="text-[11px] text-neutral-300">{offer.partnerName}</span>
          </div>
        </div>
      </div>
    </a>
  );
}

/** Responsive layout pairing calculator pages with a sticky 300x600 skyscraper on xl+ */
export function ToolWithSkyscraperLayout({
  children,
  startIndex = 0,
}: {
  children: React.ReactNode;
  startIndex?: number;
}) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col xl:flex-row xl:items-start gap-8">
        <div className="min-w-0 flex-1">{children}</div>
        <div className="w-full xl:w-[300px] xl:shrink-0 xl:sticky xl:top-24 pt-2 xl:pt-12">
          <AdSkyscraper300x600 startIndex={startIndex} />
        </div>
      </div>
    </div>
  );
}
