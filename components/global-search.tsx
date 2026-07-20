'use client';
import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { schedulingTools } from '@/lib/tool-content';
import { guides } from '@/lib/guide-content';
import { remoteWorkPages } from '@/lib/remote-work-content';

const entries = [
  ...cities.map(city => ({ label: `Time and scheduling in ${city.name}`, href: `/clock/${city.citySlug}`, type: 'City' })),
  ...schedulingTools.map(tool => ({ label: tool.title, href: `/tools/${tool.slug}`, type: 'Tool' })),
  ...guides.map(guide => ({ label: guide.title, href: `/guides/${guide.slug}`, type: 'Guide' })),
  ...remoteWorkPages.map(page => ({ label: page.title, href: `/remote-work/${page.slug}`, type: 'Remote work' })),
];

export function GlobalSearch({ className = '' }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const results = useMemo(() => query.trim().length < 2 ? [] : entries.filter(item => item.label.toLowerCase().includes(query.toLowerCase())).slice(0, 8), [query]);
  const submit = (event: FormEvent) => { event.preventDefault(); if (results[0]) { router.push(results[0].href); setQuery(''); } };
  return <div className={`relative ${className}`}>
    <form onSubmit={submit} role="search" className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <label htmlFor="global-search" className="sr-only">Search cities, scheduling tools, and guides</label>
      <input id="global-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search cities or tools…" autoComplete="off" className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm" />
    </form>
    {results.length > 0 && <div className="absolute z-50 mt-1 w-full min-w-[280px] overflow-hidden rounded-md border bg-popover shadow-lg" role="listbox">
      {results.map(item => <button key={item.href} type="button" onClick={() => { router.push(item.href); setQuery(''); }} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-accent" role="option" aria-selected="false"><span>{item.label}</span><span className="text-xs text-muted-foreground">{item.type}</span></button>)}
    </div>}
  </div>;
}
