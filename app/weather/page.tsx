'use client';

import { useEffect, useState } from 'react';
import { CloudSun } from 'lucide-react';
import { CitySearch } from '@/components/city-search';
import { WeatherCard } from '@/components/weather-card';
import { AdLeaderboard728x90, AdBanner320x100, ToolWithSkyscraperLayout } from '@/components/ad-units';
import { City, cities } from '@/lib/timezone-data';

export default function WeatherPage() {
  const [city, setCity] = useState<City>(cities[0]);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('city');
    const selected = cities.find(item => item.citySlug === slug);
    if (selected) setCity(selected);
  }, []);
  return (
    <ToolWithSkyscraperLayout startIndex={5}>
      <div className="max-w-3xl mx-auto text-center mb-10">
        <CloudSun className="h-12 w-12 text-primary mx-auto mb-4" />
        <h1 className="text-3xl sm:text-4xl font-bold">World Weather Forecast</h1>
        <p className="text-muted-foreground mt-3">Current model conditions and a seven-day forecast alongside each city’s local timezone.</p>
      </div>
      <AdLeaderboard728x90 startIndex={5} className="mb-8" />
      <div className="max-w-xl mx-auto mb-8">
        <CitySearch placeholder="Choose a city…" redirectOnClick={false} onSelect={setCity} />
      </div>
      <WeatherCard city={city.name} citySlug={city.citySlug} latitude={city.latitude} longitude={city.longitude} timezone={city.timezone} detailed />
      <AdBanner320x100 startIndex={2} className="my-8" />
      <section className="max-w-3xl mx-auto mt-10 prose prose-neutral dark:prose-invert">
        <h2>About this forecast</h2>
        <p>Forecasts are coordinate-based model estimates supplied by Open-Meteo, not observations from a specific airport station. Conditions can change quickly; use official local warnings for safety-critical decisions.</p>
      </section>
    </ToolWithSkyscraperLayout>
  );
}

