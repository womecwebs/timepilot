'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { City, searchCities } from '@/lib/timezone-data';
import { Search, MapPin, X } from 'lucide-react';

interface CitySearchProps {
  placeholder?: string;
  className?: string;
  redirectOnClick?: boolean;
  onSelect?: (city: City) => void;
  variant?: 'default' | 'cockpit';
}

export function CitySearch({
  placeholder = 'Search for a city...',
  className = '',
  redirectOnClick = true,
  onSelect,
  variant = 'default',
}: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const isCockpit = variant === 'cockpit';

  useEffect(() => {
    if (query.length >= 1) {
      const searched = searchCities(query);
      setResults(searched.slice(0, 8));
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city: City) => {
    setQuery('');
    setIsOpen(false);
    if (redirectOnClick) {
      router.push(`/clock/${city.citySlug}`);
    }
    if (onSelect) {
      onSelect(city);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search
          className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${
            isCockpit ? 'text-neutral-500' : 'text-muted-foreground'
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 1 && setIsOpen(true)}
          placeholder={placeholder}
          className={
            isCockpit
              ? 'w-full h-9 pl-9 pr-8 rounded-none border border-white/15 bg-neutral-900 text-sm text-white placeholder:text-neutral-500 focus:border-white/50 focus:outline-none transition-colors'
              : 'w-full h-12 pl-10 pr-4 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
          }
          aria-label="Search for a city"
          aria-expanded={isOpen}
          aria-controls="city-search-results"
          aria-haspopup="listbox"
          role="combobox"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${
              isCockpit ? 'text-neutral-500 hover:text-white' : 'text-muted-foreground hover:text-foreground'
            }`}
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <ul
          id="city-search-results"
          className={
            isCockpit
              ? 'absolute z-50 w-full mt-1 rounded-none border border-white/20 bg-neutral-950 text-white shadow-2xl max-h-72 overflow-auto tp-scrollbar divide-y divide-white/5'
              : 'absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg max-h-80 overflow-auto'
          }
          role="listbox"
        >
          {results.map((city) => (
            <li
              key={city.id}
              onClick={() => handleSelect(city)}
              className={
                isCockpit
                  ? 'flex items-center gap-2.5 px-3 py-2 hover:bg-white/10 cursor-pointer transition-colors'
                  : 'flex items-center gap-3 p-3 hover:bg-accent cursor-pointer transition-colors'
              }
              role="option"
              aria-selected={false}
            >
              <MapPin
                className={`h-3.5 w-3.5 flex-shrink-0 ${
                  isCockpit ? 'text-neutral-500' : 'text-muted-foreground'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className={`font-medium truncate ${isCockpit ? 'text-xs text-white' : ''}`}>
                  {city.name}
                </div>
                <div
                  className={`truncate ${
                    isCockpit ? 'text-[11px] text-neutral-400 font-mono' : 'text-sm text-muted-foreground'
                  }`}
                >
                  {city.country} · {city.timezone}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isOpen && query.length >= 1 && results.length === 0 && (
        <div
          className={
            isCockpit
              ? 'absolute z-50 w-full mt-1 rounded-none border border-white/20 bg-neutral-950 p-3 text-center text-xs text-neutral-400 shadow-2xl'
              : 'absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg p-4 text-center text-muted-foreground'
          }
        >
          No cities found for &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
