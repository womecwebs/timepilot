'use client';

import { useState, useEffect } from 'react';
import { X, Plane, Hotel, Map, Car, Crown, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { affiliateLinks } from '@/lib/affiliate-links';

const POPUP_DISMISSED_KEY = 'timepilot-popup-dismissed';
const POPUP_INTERVAL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const FALLBACK_DELAY_MS = 45000; // 45 seconds

export function TravelPopup() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissedAt = localStorage.getItem(POPUP_DISMISSED_KEY);
    if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) <= POPUP_INTERVAL_MS) {
      return;
    }

    let triggered = false;
    const show = () => {
      if (triggered) return;
      triggered = true;
      setIsVisible(true);
    };

    const timer = setTimeout(show, FALLBACK_DELAY_MS);
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 200 && window.scrollY / scrollable >= 0.5) {
        show();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem(POPUP_DISMISSED_KEY, Date.now().toString());
  };

  if (!isVisible) return null;

  const quickLinks = [
    { name: 'Flights', link: affiliateLinks.kiwi.flights, icon: Plane },
    { name: 'Hotels', link: affiliateLinks.expedia.hotels, icon: Hotel },
    { name: 'Tours', link: affiliateLinks.viator.tours, icon: Map },
    { name: 'Transfers', link: affiliateLinks.kiwi.transfers, icon: Car },
    { name: 'Private Jets', link: affiliateLinks.villiers.privateJets, icon: Crown },
    { name: 'Gear', link: affiliateLinks.amazon.travelProducts, icon: Package },
  ];

  return (
    <aside
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm bg-background/95 backdrop-blur border rounded-xl shadow-lg p-4 animate-in slide-in-from-bottom-4 fade-in duration-300"
      role="region"
      aria-label="Travel booking options"
    >
      <button
        onClick={handleDismiss}
        className="absolute top-3 right-3 p-1 rounded-md hover:bg-muted transition-colors"
        aria-label="Dismiss travel card"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="pr-6 mb-3">
        <h2 className="text-sm font-semibold">Planning a trip?</h2>
        <p className="text-xs text-muted-foreground">
          Compare flights, stays, and travel essentials.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {quickLinks.map((item) => (
          <a
            key={item.name}
            href={item.link}
            target="_blank"
            rel="noopener sponsored nofollow"
            className="flex flex-col items-center gap-1 p-2 rounded-lg border hover:bg-muted hover:border-primary/40 transition-colors"
          >
            <item.icon className="h-4 w-4 text-primary" />
            <span className="font-medium text-[11px]">{item.name}</span>
          </a>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] text-muted-foreground">
          Affiliate links may earn us a commission.
        </p>
        <Button variant="ghost" size="sm" onClick={handleDismiss} className="h-7 px-2 text-xs">
          Dismiss
        </Button>
      </div>
    </aside>
  );
}
