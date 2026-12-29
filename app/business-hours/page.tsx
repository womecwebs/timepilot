'use client';

import { useState } from 'react';
import { CitySearch } from '@/components/city-search';
import { City, cities } from '@/lib/timezone-data';
import { isBusinessHours, formatShortTime, getTimezoneAbbreviation } from '@/lib/timezone-utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Briefcase,
  Clock,
  CheckCircle,
  XCircle,
  Globe,
} from 'lucide-react';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';

export default function BusinessHoursPage() {
  const [selectedCities, setSelectedCities] = useState<City[]>([]);

  const addCity = (city: City) => {
    if (!selectedCities.some((c) => c.id === city.id)) {
      setSelectedCities([...selectedCities, city]);
    }
  };

  const removeCity = (cityId: string) => {
    setSelectedCities(selectedCities.filter((c) => c.id !== cityId));
  };

  return (
    <main className="w-full">
      <section className="container mx-auto max-w-7xl px-4 pt-10 pb-2 text-center">
        <Briefcase className="h-10 w-10 text-foreground mx-auto mb-3" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
          Business Hours Checker
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto">
          Check if businesses are open in any city around the world. Perfect for
          calling international offices, clients, or partners.
        </p>
      </section>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={3} />}
        sidebar={<AdSkyscraper300x600 startIndex={3} />}
        belowFold={
          <div className="max-w-3xl space-y-8 pt-6">
            <AdBanner320x100 startIndex={0} />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Understanding Business Hours Worldwide
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  <strong>Standard Hours:</strong> Most businesses operate from 9 AM to 5 PM
                  local time, Monday through Friday. However, this varies significantly by region.
                </p>
                <p>
                  <strong>Middle East:</strong> In many Middle Eastern countries like Dubai and
                  Doha, business hours often start earlier (8 AM) and may include Sunday-Thursday
                  work weeks.
                </p>
                <p>
                  <strong>Asia:</strong> In cities like Tokyo and Seoul, business hours often
                  extend to 6 PM or later. Some countries have lunch breaks from 12-1 PM.
                </p>
                <p>
                  <strong>Europe:</strong> Many European countries observe longer lunch breaks,
                  with some businesses closing from 1-3 PM in countries like Italy and Spain.
                </p>
              </CardContent>
            </Card>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="business-hours" />}
      >

      {/* Search */}
      <div className="max-w-xl mx-auto mb-8">
        <CitySearch
          placeholder="Add a city to check business hours..."
          redirectOnClick={false}
          onSelect={addCity}
        />
      </div>

      {/* Quick Add */}
      <div className="max-w-xl mx-auto mb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {['london', 'new-york', 'tokyo', 'dubai', 'sydney', 'singapore', 'paris'].map((id) => {
            const city = cities.find((c) => c.id === id);
            if (!city || selectedCities.some((c) => c.id === id)) return null;
            return (
              <Badge
                key={id}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => addCity(city)}
              >
                {city.name}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {selectedCities.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedCities.map((city) => {
              const isOpen = isBusinessHours(city);
              const tzAbbr = getTimezoneAbbreviation(city.timezone);

              return (
                <Card
                  key={city.id}
                  className={`relative overflow-hidden ${
                    isOpen ? 'border-green-500/50' : 'border-muted'
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                      isOpen ? 'bg-green-500' : 'bg-muted-foreground/30'
                    }`}
                  />
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{city.name}</h3>
                        <p className="text-sm text-muted-foreground">{city.country}</p>
                      </div>
                      {isOpen ? (
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Open
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <XCircle className="mr-1 h-3 w-3" />
                          Closed
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Business Hours</span>
                        <span className="font-medium">
                          {city.businessHoursStart} - {city.businessHoursEnd}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Timezone</span>
                        <span className="font-medium">{tzAbbr}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <button
                        onClick={() => removeCity(city.id)}
                        className="text-xs text-muted-foreground hover:text-destructive"
                      >
                        Remove
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      </FocusToolShell>
    </main>
  );
}
