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
}

export function CitySearch({
  placeholder = 'Search for a city...',
  className = '',
  redirectOnClick = true,
  onSelect,
}: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 1 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full h-12 pl-10 pr-4 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          aria-label="Search for a city"
          aria-expanded={isOpen}
          aria-controls="city-search-results"
          aria-haspopup="listbox"
          role="combobox"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <ul
          id="city-search-results"
          className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg max-h-80 overflow-auto"
          role="listbox"
        >
          {results.map((city) => (
            <li
              key={city.id}
              onClick={() => handleSelect(city)}
              className="flex items-center gap-3 p-3 hover:bg-accent cursor-pointer transition-colors"
              role="option"
              aria-selected={false}
            >
              <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{city.name}</div>
                <div className="text-sm text-muted-foreground truncate">
                  {city.country} - {city.timezone}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isOpen && query.length >= 1 && results.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg p-4 text-center text-muted-foreground">
          No cities found for &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
