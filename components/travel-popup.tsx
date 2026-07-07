'use client';

import { useState, useEffect } from 'react';
import { X, Plane, Hotel, Map, Car, Crown, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  affiliateLinks,
  defaultTravelAffiliates,
} from '@/lib/affiliate-links';

const POPUP_DISMISSED_KEY = 'timepilot-popup-dismissed';
const POPUP_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function TravelPopup() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const dismissedAt = localStorage.getItem(POPUP_DISMISSED_KEY);
    const now = Date.now();

    if (!dismissedAt || now - parseInt(dismissedAt) > POPUP_INTERVAL_MS) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10000); // Show after 10 seconds

      return () => clearTimeout(timer);
    }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className="relative w-full max-w-lg bg-background border rounded-xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
      >
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1 rounded-md hover:bg-muted transition-colors"
          aria-label="Close popup"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 id="popup-title" className="text-2xl font-bold mb-2">
            Planning a Trip?
          </h2>
          <p className="text-muted-foreground">
            Compare flights, hotels, tours, airport transfers, and private jet options before you travel.
          </p>
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {quickLinks.map((item) => (
            <a
              key={item.name}
              href={item.link}
              target="_blank"
              rel="noopener sponsored nofollow"
              className="flex flex-col items-center gap-2 p-4 rounded-lg border hover:bg-muted hover:border-primary/30 transition-all group"
            >
              <item.icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="font-medium text-sm">{item.name}</span>
            </a>
          ))}
        </div>

        {/* Affiliate Notice */}
        <p className="text-xs text-center text-muted-foreground mb-4">
          * We may earn a commission from bookings at no extra cost to you.
        </p>

        {/* Dismiss Button */}
        <Button
          variant="outline"
          onClick={handleDismiss}
          className="w-full"
        >
          No thanks, maybe later
        </Button>
      </div>
    </div>
  );
}
