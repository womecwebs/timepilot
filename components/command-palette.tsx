'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Clock, Copy, LayoutDashboard, Search, Users, X } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { schedulingTools } from '@/lib/tool-content';
import { guides } from '@/lib/guide-content';
import { CORE_DASHBOARD_TOOLS } from '@/lib/dashboard-tools';
import { parseOmniboxQuery } from '@/lib/query-parser';
import { localStorageAdapter } from '@/lib/storage';
import { toast } from 'sonner';

interface PaletteItem {
  label: string;
  subtitle: string;
  href: string;
  group: string;
}

export function openCommandPalette() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tp:open-command-palette'));
  }
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [savedTeamNames, setSavedTeamNames] = useState<Array<{ id: string; name: string }>>([]);
  const [copiedMode, setCopiedMode] = useState<'sentence' | 'discord' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('tp:open-command-palette', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('tp:open-command-palette', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const teams = localStorageAdapter.listTeams().map((t) => ({ id: t.id, name: t.name }));
      setSavedTeamNames(teams);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setCopiedMode(null);
    }
  }, [open]);

  const parsedAnswer = useMemo(() => {
    if (query.trim().length < 4) return null;
    return parseOmniboxQuery(query);
  }, [query]);

  const items = useMemo<PaletteItem[]>(() => {
    const base: PaletteItem[] = [
      {
        label: 'Open Team Dashboard',
        subtitle: 'Signed-in team workspace & scheduling cockpit',
        href: '/dashboard',
        group: 'Workspace',
      },
      ...savedTeamNames.map((t) => ({
        label: `Team: ${t.name}`,
        subtitle: 'Open saved roster inside Team Dashboard',
        href: '/dashboard/team',
        group: 'Saved Teams',
      })),
      ...CORE_DASHBOARD_TOOLS.map((t) => ({
        label: t.name,
        subtitle: t.description,
        href: t.publicHref,
        group: 'Main Tools',
      })),
      ...cities.map((c) => ({
        label: `${c.name}, ${c.country}`,
        subtitle: c.timezone,
        href: `/clock/${c.citySlug}`,
        group: 'Cities',
      })),
      ...schedulingTools.map((t) => ({
        label: t.title,
        subtitle: t.description,
        href: `/tools/${t.slug}`,
        group: 'Scheduling',
      })),
      ...guides.map((g) => ({
        label: g.title,
        subtitle: 'Editorial guide',
        href: `/guides/${g.slug}`,
        group: 'Guides',
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) {
      return base.slice(0, 10);
    }
    return base
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [query, savedTeamNames]);

  const navigate = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const copyInline = async (mode: 'sentence' | 'discord') => {
    if (!parsedAnswer) return;
    const nowUnix = Math.floor(Date.now() / 1000);
    const text =
      mode === 'sentence'
        ? `${parsedAnswer.headline} (${parsedAnswer.subtext})`
        : `<t:${nowUnix}:F>`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      toast.success(mode === 'sentence' ? 'Copied time sentence' : 'Copied Discord timestamp');
      setTimeout(() => setCopiedMode(null), 1500);
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="TimePilot Command Palette"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden border border-white/20 bg-neutral-950/95 text-white shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (parsedAnswer) navigate(parsedAnswer.href);
                else if (items[0]) navigate(items[0].href);
              }
            }}
            placeholder="Convert 3pm EST to Tokyo, search JFK to SIN, jump to a tool or team..."
            className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/10 text-neutral-400 transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 tp-scrollbar">
          {parsedAnswer && (
            <div className="mb-2 border border-white/20 bg-white/10 px-3.5 py-3 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate(parsedAnswer.href)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-neutral-300">
                    {parsedAnswer.kind === 'flight' ? 'Instant flight match' : 'Instant conversion'}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
                    {parsedAnswer.headline}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-300">{parsedAnswer.subtext}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-white" />
              </button>
              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-2">
                <button
                  type="button"
                  onClick={() => copyInline('sentence')}
                  className="inline-flex items-center gap-1 border border-white/20 bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20"
                >
                  {copiedMode === 'sentence' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  Copy sentence
                </button>
                <button
                  type="button"
                  onClick={() => copyInline('discord')}
                  className="inline-flex items-center gap-1 border border-white/20 bg-neutral-900 px-2.5 py-1 font-mono text-[11px] text-white hover:bg-white/20"
                >
                  {copiedMode === 'discord' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  Copy &lt;t:UNIX:F&gt;
                </button>
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-neutral-400">
              No matches found. Try &ldquo;3pm EST to Tokyo&rdquo;, &ldquo;DST&rdquo;, or a city name.
            </p>
          ) : (
            <div className="space-y-0.5">
              {items.map((item) => (
                <button
                  key={`${item.group}-${item.href}-${item.label}`}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-white/10"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.group === 'Workspace' ? (
                      <LayoutDashboard className="h-4 w-4 shrink-0 text-neutral-400" />
                    ) : item.group === 'Saved Teams' ? (
                      <Users className="h-4 w-4 shrink-0 text-neutral-400" />
                    ) : (
                      <Clock className="h-4 w-4 shrink-0 text-neutral-400" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">{item.label}</p>
                      <p className="truncate text-xs text-neutral-400">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-neutral-500">{item.group}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-neutral-400">
          <span>Enter to jump · Esc to close</span>
          <span className="font-mono tabular-nums">Ctrl / Cmd + K</span>
        </div>
      </div>
    </div>
  );
}
