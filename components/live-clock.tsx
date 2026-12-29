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
  variant?: 'default' | 'cockpit';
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
  variant = 'default',
}: LiveClockProps) {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const isCockpit = variant === 'cockpit';

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const sizeClasses = {
    sm: {
      time: 'text-xl font-mono tabular-nums',
      city: 'text-xs',
      tz: 'text-[11px]',
    },
    md: {
      time: 'text-2xl font-mono tabular-nums',
      city: 'text-xs',
      tz: 'text-[11px]',
    },
    lg: {
      time: 'text-5xl font-mono tabular-nums',
      city: 'text-lg',
      tz: 'text-sm',
    },
  };

  const timezoneAbbr = getTimezoneAbbreviation(city.timezone);

  if (!mounted) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className={`h-7 w-24 ${isCockpit ? 'bg-neutral-800' : 'bg-muted rounded'}`}></div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${className}`}>
      {showCity && (
        <span
          className={`font-semibold ${isCockpit ? 'text-neutral-200' : 'text-foreground'} ${sizeClasses[size].city}`}
        >
          {city.name}
          {showCountry && (
            <span className={`ml-1 ${isCockpit ? 'text-neutral-500' : 'text-muted-foreground'}`}>
              ({city.country})
            </span>
          )}
        </span>
      )}
      <div className="flex items-baseline gap-2">
        <span
          className={`font-bold tracking-tight ${isCockpit ? 'text-white' : ''} ${sizeClasses[size].time}`}
        >
          {formatTime(time, city.timezone, !showSeconds)}
        </span>
        {showTimezone && (
          <span
            className={`font-mono font-medium ${
              isCockpit ? 'text-neutral-400' : 'text-muted-foreground'
            } ${sizeClasses[size].tz}`}
          >
            {timezoneAbbr}
          </span>
        )}
      </div>
      {showDate && (
        <span
          className={`text-xs mt-1 ${isCockpit ? 'text-neutral-500' : 'text-muted-foreground'}`}
        >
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
  variant?: 'default' | 'cockpit';
}

export function ClockGrid({
  cities,
  showDate = false,
  columns = 4,
  variant = 'default',
}: ClockGridProps) {
  const isCockpit = variant === 'cockpit';
  const colClasses = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
  };

  if (isCockpit) {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${colClasses[columns]} gap-px bg-white/10`}>
        {cities.map((city) => (
          <div
            key={city.id}
            className="bg-neutral-950 px-4 py-3 hover:bg-neutral-900/80 transition-colors"
          >
            <LiveClock city={city} showDate={showDate} size="md" variant="cockpit" />
          </div>
        ))}
      </div>
    );
  }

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
