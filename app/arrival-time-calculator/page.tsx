'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import {
  calculateArrivalTime,
  formatDuration,
  getTimezoneAbbreviation,
  getTimezoneOffsetString,
  formatShortTime,
} from '@/lib/timezone-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FlightsHotelsRow } from '@/components/affiliate-cards';
import { AdLeaderboard728x90, AdBanner320x100, ToolWithSkyscraperLayout } from '@/components/ad-units';
import {
  Plane,
  Clock,
  Calendar,
  ArrowRightLeft,
  Globe,
  ChevronRight,
} from 'lucide-react';

export default function ArrivalTimeCalculatorPage() {
  const [departureCity, setDepartureCity] = useState<City | null>(null);
  const [arrivalCity, setArrivalCity] = useState<City | null>(null);
  const [departureHours, setDepartureHours] = useState(9);
  const [departureMinutes, setDepartureMinutes] = useState(0);
  const [flightHours, setFlightHours] = useState(8);
  const [flightMinutes, setFlightMinutes] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof calculateArrivalTime> | null>(null);
  const [swapAnimation, setSwapAnimation] = useState(false);

  const handleCalculate = () => {
    if (!departureCity || !arrivalCity) return;

    const departureTime = new Date();
    departureTime.setHours(departureHours, departureMinutes, 0, 0);

    const totalFlightHours = flightHours + flightMinutes / 60;
    const arrivalResult = calculateArrivalTime(departureCity, arrivalCity, departureTime, totalFlightHours);
    setResult(arrivalResult);
  };

  const swapCities = () => {
    setSwapAnimation(true);
    const temp = departureCity;
    setDepartureCity(arrivalCity);
    setArrivalCity(temp);
    setResult(null);
    setTimeout(() => setSwapAnimation(false), 300);
  };

  const formatLocalTime = (date: Date, use24h: boolean = false) => {
    return formatShortTime(date, undefined, use24h);
  };

  return (
    <ToolWithSkyscraperLayout startIndex={1}>
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Plane className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Arrival Time Calculator
        </h1>
        <p className="text-lg text-muted-foreground">
          Calculate your exact arrival time accounting for time zone changes,
          flight duration, and day changes.
        </p>
      </div>

      <AdLeaderboard728x90 startIndex={1} className="mb-10" />

      {/* Calculator Card */}
      <Card className="max-w-3xl mx-auto mb-12">
        <CardHeader>
          <CardTitle>Calculate Arrival Time</CardTitle>
          <CardDescription>
            Enter your flight details to find out when you&apos;ll arrive
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Departure City */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Departure City</label>
            <CitySearch
              placeholder="Where are you flying from?"
              redirectOnClick={false}
              onSelect={setDepartureCity}
              className="w-full"
            />
            {departureCity && (
              <div className="text-sm text-muted-foreground">
                {departureCity.name}, {departureCity.country} -{' '}
                {getTimezoneAbbreviation(departureCity.timezone)} ({getTimezoneOffsetString(departureCity.timezone)})
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={swapCities}
              className={`transition-transform ${swapAnimation ? 'rotate-180' : ''}`}
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* Arrival City */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Arrival City</label>
            <CitySearch
              placeholder="Where are you flying to?"
              redirectOnClick={false}
              onSelect={setArrivalCity}
              className="w-full"
            />
            {arrivalCity && (
              <div className="text-sm text-muted-foreground">
                {arrivalCity.name}, {arrivalCity.country} -{' '}
                {getTimezoneAbbreviation(arrivalCity.timezone)} ({getTimezoneOffsetString(arrivalCity.timezone)})
              </div>
            )}
          </div>

          {/* Departure Time */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Departure Time</label>
            <div className="flex gap-2">
              <select
                value={departureHours}
                onChange={(e) => setDepartureHours(parseInt(e.target.value))}
                className="flex-1 h-10 rounded-md border bg-background px-3"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, '0')}:00
                  </option>
                ))}
              </select>
              <select
                value={departureMinutes}
                onChange={(e) => setDepartureMinutes(parseInt(e.target.value))}
                className="w-24 h-10 rounded-md border bg-background px-3"
              >
                {[0, 15, 30, 45].map((m) => (
                  <option key={m} value={m}>
                    :{m.toString().padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Flight Duration */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Flight Duration</label>
            <div className="flex gap-2">
              <select
                value={flightHours}
                onChange={(e) => setFlightHours(parseInt(e.target.value))}
                className="flex-1 h-10 rounded-md border bg-background px-3"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>
                    {h} hours
                  </option>
                ))}
              </select>
              <select
                value={flightMinutes}
                onChange={(e) => setFlightMinutes(parseInt(e.target.value))}
                className="w-24 h-10 rounded-md border bg-background px-3"
              >
                {[0, 15, 30, 45].map((m) => (
                  <option key={m} value={m}>
                    {m} min
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Calculate Button */}
          <Button
            onClick={handleCalculate}
            disabled={!departureCity || !arrivalCity}
            className="w-full"
          >
            <Clock className="mr-2 h-4 w-4" />
            Calculate Arrival Time
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      {result && departureCity && arrivalCity && (
        <div className="max-w-3xl mx-auto mb-12">
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle>Arrival Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center mb-8">
                {/* Departure */}
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Departure</div>
                  <div className="text-3xl font-bold mb-1">
                    {departureHours.toString().padStart(2, '0')}:{departureMinutes.toString().padStart(2, '0')}
                  </div>
                  <div className="text-sm">{departureCity.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {getTimezoneAbbreviation(departureCity.timezone)}
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex flex-col items-center gap-2">
                  <Plane className="h-8 w-8 text-primary" />
                  <div className="text-sm text-muted-foreground">
                    {formatDuration(flightHours + flightMinutes / 60)}
                  </div>
                </div>

                {/* Arrival */}
                <div className="bg-primary/10 rounded-lg p-4">
                  <div className="text-sm text-muted-foreground mb-2">Arrival</div>
                  <div className="text-3xl font-bold text-primary mb-1">
                    {formatLocalTime(result.arrivalTime, true)}
                  </div>
                  <div className="text-sm">{arrivalCity.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {getTimezoneAbbreviation(arrivalCity.timezone)}
                  </div>
                </div>
              </div>

              {/* Time Changes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50 text-center">
                  <div className="text-sm text-muted-foreground">Time Zone Change</div>
                  <div className="font-semibold">{result.timeDifference}</div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 text-center">
                  <div className="text-sm text-muted-foreground">Day Change</div>
                  <div className="font-semibold">
                    {result.dayChange === 0
                      ? 'Same day'
                      : result.dayChange > 0
                      ? `+${result.dayChange} day`
                      : `${result.dayChange} day`}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Popular Routes */}
      <div className="max-w-3xl mx-auto mb-12">
        <h2 className="text-xl font-bold mb-4">Popular Flight Routes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { from: 'london', to: 'new-york' },
            { from: 'london', to: 'dubai' },
            { from: 'new-york', to: 'los-angeles' },
            { from: 'london', to: 'tokyo' },
            { from: 'paris', to: 'singapore' },
            { from: 'sydney', to: 'london' },
          ].map((route) => {
            const fromCity = cities.find((c) => c.id === route.from);
            const toCity = cities.find((c) => c.id === route.to);
            if (!fromCity || !toCity) return null;
            return (
              <Link
                key={`${route.from}-${route.to}`}
                href="/arrival-time-calculator"
                className="flex items-center justify-between p-4 rounded-lg border hover:border-primary transition-colors"
              >
                <span>
                  <span className="font-medium">{fromCity.name}</span>
                  <span className="mx-2 text-muted-foreground">→</span>
                  <span className="font-medium">{toCity.name}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </div>

      <AdBanner320x100 startIndex={4} className="my-10" />

      {/* Travel Links */}
      <div className="max-w-3xl mx-auto">
        <FlightsHotelsRow />
      </div>
    </ToolWithSkyscraperLayout>
  );
}
