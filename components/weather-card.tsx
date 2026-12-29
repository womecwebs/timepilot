'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CloudSun, Droplets, Wind, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WeatherSnapshot, weatherLabel } from '@/lib/weather';

interface Props {
  city: string;
  citySlug: string;
  latitude: number;
  longitude: number;
  timezone: string;
  detailed?: boolean;
  variant?: 'default' | 'cockpit';
}

export function WeatherCard({
  city,
  citySlug,
  latitude,
  longitude,
  timezone,
  detailed = false,
  variant = 'default',
}: Props) {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ lat: String(latitude), lon: String(longitude), timezone });
    fetch(`/api/weather?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setWeather)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(true);
      });
    return () => controller.abort();
  }, [latitude, longitude, timezone]);

  if (variant === 'cockpit') {
    return (
      <div className="border border-white/10 bg-neutral-900/40 p-4 space-y-3 text-white">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <CloudSun className="h-4 w-4 text-neutral-300" />
            <span>{city}</span>
          </div>
          {weather && (
            <span className="font-mono text-[10px] text-neutral-500">
              {weather.observedAt.replace('T', ' ')}
            </span>
          )}
        </div>
        {!weather && !error && (
          <p className="text-xs text-neutral-400">Loading current model conditions…</p>
        )}
        {error && (
          <p className="text-xs text-neutral-400">
            Weather is temporarily unavailable. Time information remains available.
          </p>
        )}
        {weather && (
          <>
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-mono text-3xl font-bold tabular-nums text-white">
                  {Math.round(weather.temperature)}°C
                </div>
                <div className="mt-0.5 text-xs text-neutral-400">
                  Feels {Math.round(weather.apparentTemperature)}°C · {weatherLabel(weather.weatherCode)}
                </div>
              </div>
              <div className="space-y-1 text-right font-mono text-xs text-neutral-300 tabular-nums">
                <div className="flex items-center justify-end gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-neutral-500" />
                  {weather.humidity}%
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <Wind className="h-3.5 w-3.5 text-neutral-500" />
                  {Math.round(weather.windSpeed)} km/h
                </div>
              </div>
            </div>
            {detailed && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pt-2 border-t border-white/10">
                {weather.daily.map((day) => (
                  <div
                    key={day.date}
                    className="border border-white/10 bg-neutral-950 p-2 text-center space-y-0.5"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                      {new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
                        weekday: 'short',
                      })}
                    </div>
                    <div className="truncate text-[10px] text-neutral-500">
                      {weatherLabel(day.weatherCode)}
                    </div>
                    <div className="font-mono text-xs font-semibold tabular-nums text-white">
                      {Math.round(day.max)}°
                    </div>
                    <div className="font-mono text-[10px] tabular-nums text-neutral-500">
                      {Math.round(day.min)}° · {day.precipitationChance}%
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-neutral-500">
              <span>Coordinate model · Open-Meteo</span>
              <div className="flex items-center gap-3">
                {!detailed && (
                  <Link
                    href={`/weather?city=${citySlug}`}
                    className="text-neutral-300 hover:text-white underline underline-offset-2"
                  >
                    7-day forecast
                  </Link>
                )}
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-neutral-300"
                >
                  Source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CloudSun className="h-5 w-5" />
          Weather in {city}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!weather && !error && (
          <p className="text-sm text-muted-foreground">Loading current model conditions…</p>
        )}
        {error && (
          <p className="text-sm text-muted-foreground">
            Weather is temporarily unavailable. Time information remains available.
          </p>
        )}
        {weather && (
          <>
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="text-4xl font-bold">{Math.round(weather.temperature)}°C</div>
                <div className="text-sm text-muted-foreground">
                  Feels like {Math.round(weather.apparentTemperature)}°C · {weatherLabel(weather.weatherCode)}
                </div>
              </div>
              <div className="text-sm space-y-1 text-right">
                <div className="flex items-center justify-end gap-1">
                  <Droplets className="h-4 w-4" />
                  {weather.humidity}%
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Wind className="h-4 w-4" />
                  {Math.round(weather.windSpeed)} km/h
                </div>
              </div>
            </div>
            {detailed && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-6">
                {weather.daily.map((day) => (
                  <div key={day.date} className="rounded-lg bg-muted/50 p-2 text-center">
                    <div className="text-xs font-medium">
                      {new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
                        weekday: 'short',
                      })}
                    </div>
                    <div className="text-xs text-muted-foreground my-1">
                      {weatherLabel(day.weatherCode)}
                    </div>
                    <div className="text-sm font-semibold">{Math.round(day.max)}°</div>
                    <div className="text-xs text-muted-foreground">
                      {Math.round(day.min)}° · {day.precipitationChance}%
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Model conditions · updated {weather.observedAt.replace('T', ' ')}</span>
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-foreground"
              >
                Weather by Open-Meteo <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            {!detailed && (
              <Link
                href={`/weather?city=${citySlug}`}
                className="mt-4 inline-block text-sm text-primary hover:underline"
              >
                View 7-day weather forecast
              </Link>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
