'use client';

import { useEffect, useState } from 'react';
import { City } from '@/lib/timezone-data';
import { formatTime, getTimezoneAbbreviation, formatDate } from '@/lib/timezone-utils';

interface LiveClockProps {
  city: City;
  showDate?: boolean;
  showSeconds?: boolean;
  showCity?: boolean;
  showTimezone?: boolean;
  showCountry?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LiveClock({
  city,
  showDate = false,
  showSeconds = true,
  showCity = true,
  showTimezone = true,
  showCountry = false,
  size = 'md',
  className = '',
}: LiveClockProps) {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const sizeClasses = {
    sm: {
      time: 'text-xl font-mono',
      city: 'text-xs',
      tz: 'text-xs',
    },
    md: {
      time: 'text-3xl font-mono',
      city: 'text-sm',
      tz: 'text-xs',
    },
    lg: {
      time: 'text-5xl font-mono',
      city: 'text-lg',
      tz: 'text-sm',
    },
  };

  const timezoneAbbr = getTimezoneAbbreviation(city.timezone);

  if (!mounted) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-8 bg-muted rounded w-24"></div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${className}`}>
      {showCity && (
        <span className={`font-semibold text-foreground ${sizeClasses[size].city}`}>
          {city.name}
          {showCountry && <span className="text-muted-foreground ml-1">({city.country})</span>}
        </span>
      )}
      <div className="flex items-baseline gap-2">
        <span className={`font-bold tracking-tight ${sizeClasses[size].time}`}>
          {formatTime(time, city.timezone, !showSeconds)}
        </span>
        {showTimezone && (
          <span className={`text-muted-foreground font-medium ${sizeClasses[size].tz}`}>
            {timezoneAbbr}
          </span>
        )}
      </div>
      {showDate && (
        <span className="text-sm text-muted-foreground mt-1">
          {formatDate(time, city.timezone)}
        </span>
      )}
    </div>
  );
}

interface ClockGridProps {
  cities: City[];
  showDate?: boolean;
  columns?: 2 | 3 | 4;
}

export function ClockGrid({ cities, showDate = false, columns = 4 }: ClockGridProps) {
  const colClasses = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
  };

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${colClasses[columns]} gap-4`}>
      {cities.map((city) => (
        <div
          key={city.id}
          className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
        >
          <LiveClock city={city} showDate={showDate} size="md" />
        </div>
      ))}
    </div>
  );
}
