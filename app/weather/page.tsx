'use client';

import { useEffect, useState } from 'react';
import { CloudSun } from 'lucide-react';
import { CitySearch } from '@/components/city-search';
import { WeatherCard } from '@/components/weather-card';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import {
  AdLeaderboard728x90,
  AdBanner320x100,
  AdSkyscraper300x600,
} from '@/components/ad-units';
import { City, cities } from '@/lib/timezone-data';

export default function WeatherPage() {
  const [city, setCity] = useState<City>(cities[0]);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('city');
    const selected = cities.find((item) => item.citySlug === slug);
    if (selected) setCity(selected);
  }, []);

  return (
    <main className="w-full">
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <CloudSun className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          World Weather Forecast
        </h1>
        <p className="text-muted-foreground mt-2.5 max-w-2xl mx-auto">
          Current model conditions and a seven-day forecast alongside each city&rsquo;s local timezone.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={5} />}
        sidebar={<AdSkyscraper300x600 startIndex={5} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={2} />
            <section className="border-t border-border pt-6 space-y-2">
              <h2 className="text-xl font-bold">About this forecast</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Forecasts are coordinate-based model estimates supplied by Open-Meteo, not observations from a specific airport station. Conditions can change quickly; use official local warnings for safety-critical decisions.
              </p>
            </section>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="weather" />}
      >
        <div className="space-y-5">
          <div className="max-w-xl">
            <CitySearch
              placeholder="Choose a city..."
              redirectOnClick={false}
              onSelect={setCity}
            />
          </div>
          <WeatherCard
            city={city.name}
            citySlug={city.citySlug}
            latitude={city.latitude}
            longitude={city.longitude}
            timezone={city.timezone}
            detailed
          />
        </div>
      </FocusToolShell>
    </main>
  );
}
