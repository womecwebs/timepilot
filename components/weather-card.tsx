'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CloudSun, Droplets, Wind, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WeatherSnapshot, weatherLabel } from '@/lib/weather';

interface Props { city: string; citySlug: string; latitude: number; longitude: number; timezone: string; detailed?: boolean }

export function WeatherCard({ city, citySlug, latitude, longitude, timezone, detailed = false }: Props) {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ lat: String(latitude), lon: String(longitude), timezone });
    fetch(`/api/weather?${params}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(setWeather).catch(err => { if (err.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, [latitude, longitude, timezone]);

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><CloudSun className="h-5 w-5" />Weather in {city}</CardTitle></CardHeader>
      <CardContent>
        {!weather && !error && <p className="text-sm text-muted-foreground">Loading current model conditions…</p>}
        {error && <p className="text-sm text-muted-foreground">Weather is temporarily unavailable. Time information remains available.</p>}
        {weather && <>
          <div className="flex items-end justify-between gap-4">
            <div><div className="text-4xl font-bold">{Math.round(weather.temperature)}°C</div><div className="text-sm text-muted-foreground">Feels like {Math.round(weather.apparentTemperature)}°C · {weatherLabel(weather.weatherCode)}</div></div>
            <div className="text-sm space-y-1 text-right"><div className="flex items-center justify-end gap-1"><Droplets className="h-4 w-4" />{weather.humidity}%</div><div className="flex items-center justify-end gap-1"><Wind className="h-4 w-4" />{Math.round(weather.windSpeed)} km/h</div></div>
          </div>
          {detailed && <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-6">{weather.daily.map(day => <div key={day.date} className="rounded-lg bg-muted/50 p-2 text-center"><div className="text-xs font-medium">{new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US',{weekday:'short'})}</div><div className="text-xs text-muted-foreground my-1">{weatherLabel(day.weatherCode)}</div><div className="text-sm font-semibold">{Math.round(day.max)}°</div><div className="text-xs text-muted-foreground">{Math.round(day.min)}° · {day.precipitationChance}%</div></div>)}</div>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"><span>Model conditions · updated {weather.observedAt.replace('T',' ')}</span><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">Weather by Open-Meteo <ExternalLink className="h-3 w-3" /></a></div>
          {!detailed && <Link href={`/weather?city=${citySlug}`} className="mt-4 inline-block text-sm text-primary hover:underline">View 7-day weather forecast</Link>}
        </>}
      </CardContent>
    </Card>
  );
}
