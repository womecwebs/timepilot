'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

function OfferIcon({
  category,
  className = 'h-5 w-5',
  animated = true,
}: {
  category: AffiliateOffer['category'];
  className?: string;
  animated?: boolean;
}) {
  const animClass = animated
    ? category === 'flights' || category === 'transfers'
      ? 'animate-tp-glide'
      : 'animate-tp-float'
    : '';
  const combined = `${className} ${animClass}`.trim();

  switch (category) {
    case 'flights':
      return <Plane className={combined} aria-hidden="true" />;
    case 'hotels':
      return <Hotel className={combined} aria-hidden="true" />;
    case 'tours':
      return <Map className={combined} aria-hidden="true" />;
    case 'transfers':
      return <Car className={combined} aria-hidden="true" />;
    case 'jets':
      return <Crown className={combined} aria-hidden="true" />;
    case 'gear':
    default:
      return <Package className={combined} aria-hidden="true" />;
  }
}

export function GlobalAffiliateBanner() {
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = defaultTravelAffiliates.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (isPaused || pathname?.startsWith('/embed')) return;
    const timer = setInterval(goNext, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, goNext, activeIndex, pathname]);

  if (pathname?.startsWith('/embed')) return null;

  const offer = defaultTravelAffiliates[activeIndex];

  return (
    <section
      className="container mx-auto px-4 pt-6 pb-8"
      aria-label="Featured travel partner offers"
    >
      <div
        className="affiliate-glass group p-5 sm:p-6"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/10"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div
            key={offer.id}
            className="flex items-start gap-4 min-w-0 animate-tp-offer-in"
          >
            <div className="affiliate-icon-shell h-12 w-12">
              <OfferIcon category={offer.category} className="h-6 w-6" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-medium text-sky-700 dark:text-sky-300">
                  {offer.eyebrow}
                </span>
                <span aria-hidden="true">·</span>
                <span>{offer.partnerName}</span>
                <span aria-hidden="true">·</span>
                <span>Partner link</span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {offer.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                {offer.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-end lg:shrink-0">
            <a
              href={offer.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="affiliate-cta"
            >
              <span>{offer.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous partner offer"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-900/10 bg-slate-100/80 text-slate-700 transition-colors hover:border-sky-500/40 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-sky-300/40 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose partner offer">
                {defaultTravelAffiliates.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Show ${item.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      idx === activeIndex
                        ? 'w-6 bg-sky-600 dark:bg-sky-300'
                        : 'w-2 bg-slate-400/50 hover:bg-slate-500 dark:bg-slate-600 dark:hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next partner offer"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-900/10 bg-slate-100/80 text-slate-700 transition-colors hover:border-sky-500/40 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-sky-300/40 dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900/5 dark:bg-white/5"
        >
          <div
            key={`${offer.id}-${activeIndex}`}
            className="h-full w-full bg-gradient-to-r from-sky-500/70 via-sky-300/80 to-slate-200/70 animate-tp-progress"
            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
          />
        </div>
      </div>
    </section>
  );
}

export function RotatingAffiliateCard({ cityName }: { cityName?: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = defaultTravelAffiliates.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, count, activeIndex]);

  const offer = defaultTravelAffiliates[activeIndex];
  const copy = formatOfferForCity(offer, cityName);

  return (
    <div
      className="affiliate-glass p-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full bg-sky-400/10 blur-2xl dark:bg-sky-400/10"
      />

      <div key={`${offer.id}-${cityName ?? 'global'}`} className="relative animate-tp-offer-in">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="affiliate-icon-shell h-10 w-10">
            <OfferIcon category={offer.category} className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-1 pt-1" aria-label="Featured offer progress">
            {defaultTravelAffiliates.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show ${item.eyebrow} offer`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === activeIndex
                    ? 'w-4 bg-sky-600 dark:bg-sky-300'
                    : 'w-1.5 bg-slate-400/50 hover:bg-slate-500 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="text-[11px] text-slate-600 dark:text-slate-400 mb-1">
          <span className="font-medium text-sky-700 dark:text-sky-300">{offer.eyebrow}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{offer.partnerName}</span>
        </div>

        <h4 className="font-semibold text-base text-slate-900 dark:text-white leading-snug mb-1.5">
          {copy.title}
        </h4>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-4">
          {copy.description}
        </p>

        <a
          href={offer.link}
          target="_blank"
          rel="noopener sponsored nofollow"
          className="affiliate-cta w-full text-xs py-2"
        >
          <span>{offer.ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900/5 dark:bg-white/5"
      >
        <div
          key={`card-bar-${activeIndex}`}
          className="h-full w-full bg-gradient-to-r from-sky-500/70 to-sky-300/70 animate-tp-progress"
          style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
        />
      </div>
    </div>
  );
}

export function AffiliateDisclaimerBar() {
  const pathname = usePathname();
  if (pathname?.startsWith('/embed')) return null;

  return (
    <div className="border-t border-slate-900/10 bg-slate-100/70 dark:border-white/10 dark:bg-slate-950/80">
      <div className="container mx-auto px-4 py-3 text-center">
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Affiliate disclaimer: Some travel booking and gear links on TimePilot are affiliate links. If you book or buy through them, we may earn a small commission at no extra cost to you, helping keep our time zone and scheduling tools free.{' '}
          <Link
            href="/affiliate-disclosure"
            className="font-medium text-sky-700 underline underline-offset-2 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200 whitespace-nowrap"
          >
            Read full disclosure
          </Link>
        </p>
      </div>
    </div>
  );
}
