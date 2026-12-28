'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import { calculateJetLag, getTimezoneAbbreviation, getTimezoneOffsetString, getTimeDifference } from '@/lib/timezone-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { JetLagAffiliates } from '@/components/affiliate-cards';
import { AdLeaderboard728x90, AdBanner320x100, ToolWithSkyscraperLayout } from '@/components/ad-units';
import {
  Plane,
  Clock,
  Moon,
  Sun,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';

export default function JetLagCalculatorPage() {
  const [departureCity, setDepartureCity] = useState<City | null>(null);
  const [arrivalCity, setArrivalCity] = useState<City | null>(null);
  const [flightHours, setFlightHours] = useState(8);
  const [result, setResult] = useState<ReturnType<typeof calculateJetLag> | null>(null);

  const handleCalculate = () => {
    if (!departureCity || !arrivalCity) return;
    const jetLagResult = calculateJetLag(departureCity, arrivalCity, flightHours);
    setResult(jetLagResult);
  };

  const swapCities = () => {
    const temp = departureCity;
    setDepartureCity(arrivalCity);
    setArrivalCity(temp);
  };

  const severityColors = {
    none: 'bg-green-500',
    mild: 'bg-yellow-500',
    moderate: 'bg-orange-500',
    severe: 'bg-red-500',
  };

  const severityLabels = {
    none: 'No Jet Lag',
    mild: 'Mild Jet Lag',
    moderate: 'Moderate Jet Lag',
    severe: 'Severe Jet Lag',
  };

  return (
    <ToolWithSkyscraperLayout startIndex={0}>
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Plane className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Jet Lag Calculator
        </h1>
        <p className="text-lg text-muted-foreground">
          Calculate your expected jet lag severity, estimated recovery time, and get
          personalized tips to minimize jet lag effects when traveling between time zones.
        </p>
      </div>

      <AdLeaderboard728x90 startIndex={0} className="mb-10" />

      {/* Calculator Card */}
      <Card className="max-w-3xl mx-auto mb-12">
        <CardHeader>
          <CardTitle>Calculate Jet Lag</CardTitle>
          <CardDescription>
            Enter your departure and arrival cities along with flight duration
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
            <Button variant="outline" size="icon" onClick={swapCities}>
              <ArrowRight className="h-4 w-4 rotate-90" />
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

          {/* Flight Duration */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Flight Duration</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max="20"
                value={flightHours}
                onChange={(e) => setFlightHours(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="w-20 text-right font-mono">{flightHours}h</span>
            </div>
          </div>

          {/* Calculate Button */}
          <Button
            onClick={handleCalculate}
            disabled={!departureCity || !arrivalCity}
            className="w-full"
          >
            <Moon className="mr-2 h-4 w-4" />
            Calculate Jet Lag
          </Button>
        </CardContent>
      </Card>

      {/* Result */}
      {result && departureCity && arrivalCity && (
        <div className="max-w-3xl mx-auto space-y-6 mb-12">
          {/* Severity Card */}
          <Card className="border-primary/50">
            <CardHeader>
              <CardTitle>Jet Lag Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4">
                  {result.severity === 'none' ? (
                    <CheckCircle className="h-12 w-12 text-green-500" />
                  ) : (
                    <AlertTriangle
                      className={`h-12 w-12 ${
                        result.severity === 'mild'
                          ? 'text-yellow-500'
                          : result.severity === 'moderate'
                          ? 'text-orange-500'
                          : 'text-red-500'
                      }`}
                    />
                  )}
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {severityLabels[result.severity]}
                </h3>
                <p className="text-muted-foreground">
                  Crossing {result.timezoneCrossed} time zones{' '}
                  {getTimeDifference(departureCity, arrivalCity) > 0 ? 'eastward' : 'westward'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold">{result.timezoneCrossed}</div>
                  <div className="text-sm text-muted-foreground">Time Zones Crossed</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold">{result.recoveryDays}</div>
                  <div className="text-sm text-muted-foreground">Days to Recover</div>
                </div>
              </div>

              {/* Severity Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>None</span>
                  <span>Mild</span>
                  <span>Moderate</span>
                  <span>Severe</span>
                </div>
                <div className="h-3 rounded-full bg-muted relative overflow-hidden">
                  <div
                    className={`absolute left-0 top-0 bottom-0 rounded-full transition-all ${
                      severityColors[result.severity]
                    }`}
                    style={{
                      width: `${
                        result.severity === 'none'
                          ? '10%'
                          : result.severity === 'mild'
                          ? '35%'
                          : result.severity === 'moderate'
                          ? '65%'
                          : '100%'
                      }`,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                Recovery Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/arrival-time-calculator">
              <Button variant="outline" className="w-full">
                <Clock className="mr-2 h-4 w-4" />
                Calculate Arrival Time
              </Button>
            </Link>
            <Link href={`/time-difference/${departureCity.citySlug}/${arrivalCity.citySlug}`}>
              <Button variant="outline" className="w-full">
                <Sun className="mr-2 h-4 w-4" />
                Time Difference Tool
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Popular Routes */}
      <div className="max-w-3xl mx-auto mb-12">
        <h2 className="text-xl font-bold mb-4">Popular Flight Routes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { from: 'london', to: 'new-york' },
            { from: 'dubai', to: 'sydney' },
            { from: 'tokyo', to: 'los-angeles' },
            { from: 'london', to: 'tokyo' },
          ].map((route) => {
            const fromCity = cities.find((c) => c.id === route.from);
            const toCity = cities.find((c) => c.id === route.to);
            if (!fromCity || !toCity) return null;
            return (
              <Link
                key={`${route.from}-${route.to}`}
                href={`/jet-lag/${fromCity.citySlug}/${toCity.citySlug}`}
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

      <AdBanner320x100 startIndex={3} className="my-10" />

      {/* Jet Lag Products */}
      <div className="max-w-3xl mx-auto">
        <JetLagAffiliates />
      </div>
    </ToolWithSkyscraperLayout>
  );
}
