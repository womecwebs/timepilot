'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { schedulingTools } from '@/lib/tool-content';
import { guides } from '@/lib/guide-content';
import { remoteWorkPages } from '@/lib/remote-work-content';
import { parseOmniboxQuery } from '@/lib/query-parser';

const entries = [
  { label: 'All Scheduling Tools Hub', href: '/tools', type: 'Tools' },
  { label: 'Discord Timestamp Generator', href: '/tools/discord-timestamp-generator', type: 'Tool' },
  { label: 'Creator Drop Planner', href: '/tools/creator-drop-planner', type: 'Tool' },
  { label: 'DST Mismatch Radar', href: '/tools/dst-mismatch-radar', type: 'Tool' },
  { label: 'International Business Days Calculator', href: '/tools/business-days-calculator', type: 'Tool' },
  { label: 'Async Meeting Polls (No Login)', href: '/poll', type: 'Tool' },
  { label: 'Free Embeddable Widgets', href: '/widgets', type: 'Widget' },
  ...cities.map((city) => ({
    label: `Time and scheduling in ${city.name}`,
    href: `/clock/${city.citySlug}`,
    type: 'City',
  })),
  ...schedulingTools.map((tool) => ({
    label: tool.title,
    href: `/tools/${tool.slug}`,
    type: 'Tool',
  })),
  ...guides.map((guide) => ({
    label: guide.title,
    href: `/guides/${guide.slug}`,
    type: 'Guide',
  })),
  ...remoteWorkPages.map((page) => ({
    label: page.title,
    href: `/remote-work/${page.slug}`,
    type: 'Remote work',
  })),
];

export function GlobalSearch({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const parsedAnswer = useMemo(() => {
    if (query.trim().length < 4) return null;
    return parseOmniboxQuery(query);
  }, [query]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) return [];
    return entries
      .filter((item) => item.label.toLowerCase().includes(trimmed))
      .slice(0, parsedAnswer ? 6 : 8);
  }, [query, parsedAnswer]);

  const showDropdown = Boolean(parsedAnswer || results.length > 0);

  const navigate = (href: string) => {
    router.push(href);
    setQuery('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (parsedAnswer) {
      navigate(parsedAnswer.href);
    } else if (results[0]) {
      navigate(results[0].href);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <label htmlFor="global-search" className="sr-only">
          Search cities, natural time queries, tools, and guides
        </label>
        <input
          id="global-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setQuery('');
          }}
          placeholder="3pm EST to Tokyo, JFK to SIN..."
          autoComplete="off"
          className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40"
        />
      </form>

      {showDropdown && (
        <div
          className="absolute right-0 z-50 mt-1.5 w-full min-w-[300px] sm:min-w-[340px] overflow-hidden rounded-lg border border-border bg-popover shadow-xl"
          role="listbox"
        >
          {parsedAnswer && (
            <button
              type="button"
              role="option"
              aria-selected="true"
              onClick={() => navigate(parsedAnswer.href)}
              className="w-full border-b border-border bg-muted/60 px-3.5 py-3 text-left transition-colors hover:bg-muted"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    {parsedAnswer.kind === 'flight' ? 'Flight route match' : 'Instant conversion'}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
                    {parsedAnswer.headline}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{parsedAnswer.subtext}</p>
                  {parsedAnswer.warning && (
                    <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                      {parsedAnswer.warning}
                    </p>
                  )}
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
              </div>
            </button>
          )}

          {results.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => navigate(item.href)}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm text-foreground hover:bg-accent transition-colors"
              role="option"
              aria-selected="false"
            >
              <span className="truncate">{item.label}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{item.type}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
