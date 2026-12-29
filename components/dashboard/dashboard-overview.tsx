'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Copy, Check, Send } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { CORE_DASHBOARD_TOOLS } from '@/lib/dashboard-tools';
import { getTimezoneAbbreviation, getTimezoneOffset, getUTCOffsetString } from '@/lib/timezone-utils';
import { useDashboard } from './dashboard-provider';

function formatClock(date: Date, timezone: string, format: '12h' | '24h'): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: format === '12h',
  }).format(date);
}

function getLocalHour(date: Date, timezone: string): number {
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return parseInt(hourStr, 10) % 24;
}

export function DashboardOverview() {
  const {
    user,
    preferences,
    activeTeam,
    polls,
    schedules,
    activity,
    rotations,
    postActivity,
  } = useDashboard();

  const [now, setNow] = useState<Date | null>(null);
  const [note, setNote] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const clockCities = useMemo(() => {
    const slugs =
      activeTeam && activeTeam.members.length > 0
        ? activeTeam.members.map((m) => m.citySlug)
        : preferences.pinnedCitySlugs;
    const unique = Array.from(new Set(slugs)).slice(0, 6);
    return unique
      .map((slug) => cities.find((c) => c.citySlug === slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [activeTeam, preferences.pinnedCitySlugs]);

  const fairnessRecommendation = useMemo(() => {
    if (!activeTeam || activeTeam.members.length === 0) return null;
    const teamLogs = rotations.filter((r) => r.teamId === activeTeam.id);
    const counts = new Map<string, number>();
    activeTeam.members.forEach((m) => counts.set(m.name, 0));
    teamLogs.forEach((log) => {
      counts.set(log.burdensomeMemberName, (counts.get(log.burdensomeMemberName) || 0) + 1);
    });
    const sorted = Array.from(counts.entries()).sort((a, b) => a[1] - b[1]);
    return {
      totalLogged: teamLogs.length,
      nextUp: sorted[0]?.[0] ?? activeTeam.members[0].name,
      mostBurdened: sorted[sorted.length - 1]?.[0] ?? activeTeam.members[0].name,
      mostCount: sorted[sorted.length - 1]?.[1] ?? 0,
    };
  }, [activeTeam, rotations]);

  const recentActivity = useMemo(
    () =>
      activity
        .filter((a) => !activeTeam || a.teamId === activeTeam.id)
        .slice(0, 5),
    [activity, activeTeam]
  );

  const handleCopyTime = async (slug: string, label: string) => {
    try {
      await navigator.clipboard.writeText(label);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handlePostNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    await postActivity('handoff_note', note);
    setNote('');
  };

  const activePollCount = polls.filter((p) => p.status === 'open').length;

  return (
    <div className="space-y-8">
      {/* Cockpit Hero Banner */}
      <section className="relative overflow-hidden border border-white/10 bg-neutral-900">
        <img
          src="/images/dashboard/cockpit-banner.jpg"
          alt="Dark monochrome executive glass workspace overlooking twilight skyline"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/40"
        />
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs text-neutral-300">
              {activeTeam ? activeTeam.name : 'Workspace Overview'}
              <span className="mx-2" aria-hidden="true">·</span>
              {user?.mode === 'supabase' ? 'Cloud synced' : 'Local sandbox preview'}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Welcome back{user?.name && user.name !== 'Local Sandbox' ? `, ${user.name}` : ''}.
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-xl">
              Monitor live team timezones, post async handoff notes, keep meeting rotations fair, and jump straight into all 10 TimePilot tools.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/dashboard/team"
              className="inline-flex h-10 items-center gap-1.5 bg-white px-4 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 whitespace-nowrap"
            >
              <span>Open Team Planner</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/polls"
              className="inline-flex h-10 items-center gap-1.5 border border-white/25 bg-black/40 px-4 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10 whitespace-nowrap"
            >
              <span>Create Poll</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Pinned Team Clocks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Live team clocks</h2>
          <Link
            href="/dashboard/clocks"
            className="text-xs text-neutral-400 transition-colors hover:text-white"
          >
            Customize pinned cities
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {clockCities.slice(0, 4).map((city) => {
            const timeStr = now ? formatClock(now, city.timezone, preferences.clockFormat) : '--:--:--';
            const abbr = now ? getTimezoneAbbreviation(city.timezone) : '';
            const offset = now ? getUTCOffsetString(getTimezoneOffset(city.timezone, now)) : '';
            const hour = now ? getLocalHour(now, city.timezone) : 12;
            const status =
              hour >= 9 && hour < 17
                ? { label: 'Business hours', color: 'text-green-400' }
                : hour >= 7 && hour < 22
                  ? { label: 'Awake', color: 'text-amber-300' }
                  : { label: 'Rest hours', color: 'text-neutral-500' };

            return (
              <div
                key={city.citySlug}
                className="border border-white/10 bg-neutral-900/60 p-4 backdrop-blur-md flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{city.name}</p>
                    <p className="text-[11px] text-neutral-400">
                      {abbr} · {offset}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyTime(city.citySlug, `${city.name}: ${timeStr} ${abbr}`)}
                    aria-label={`Copy ${city.name} time`}
                    className="text-neutral-400 transition-colors hover:text-white"
                  >
                    {copiedSlug === city.citySlug ? (
                      <Check className="h-3.5 w-3.5 text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-white">
                    {timeStr}
                  </p>
                  <p className={`mt-1 text-[11px] ${status.color}`}>{status.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Metrics Strip (Single-level hairline dividers) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-white/10 bg-neutral-900/40 divide-x divide-y lg:divide-y-0 divide-white/10">
        <div className="p-5">
          <p className="text-xs text-neutral-400">Team members</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
            {activeTeam?.members.length ?? 0}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-400">Open meeting polls</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
            {activePollCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-400">Saved schedules</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
            {schedules.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-neutral-400">Rotations logged</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
            {fairnessRecommendation?.totalLogged ?? 0}
          </p>
        </div>
      </section>

      {/* 2-Column Collaboration + Fairness Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border border-white/10 bg-neutral-900/50 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Team handoff feed</h2>
              <p className="text-xs text-neutral-400">
                Leave quick updates for teammates waking up next.
              </p>
            </div>
            <Link
              href="/dashboard/team"
              className="text-xs text-neutral-300 hover:text-white whitespace-nowrap"
            >
              Manage team
            </Link>
          </div>

          <form onSubmit={handlePostNote} className="flex gap-2">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Post a handoff note (e.g. Deploy green, London team can review PR #142)..."
              className="h-10 min-w-0 flex-1 border border-white/15 bg-neutral-950 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-white px-4 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Post</span>
            </button>
          </form>

          <div className="divide-y divide-white/10">
            {recentActivity.length === 0 ? (
              <p className="py-6 text-sm text-neutral-400">
                No updates yet. Post your first handoff note above.
              </p>
            ) : (
              recentActivity.map((item) => (
                <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-white">{item.actorName}</span>
                    <span className="mx-2 text-neutral-600" aria-hidden="true">·</span>
                    <span className="text-sm text-neutral-300">{item.message}</span>
                  </div>
                  <time className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-500">
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </time>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Fairness Rotation Card */}
        <div className="border border-white/10 bg-neutral-900/50 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-white">Meeting fairness</h2>
            {fairnessRecommendation ? (
              <div className="space-y-3">
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Give <span className="font-semibold text-white">{fairnessRecommendation.nextUp}</span> the comfortable daytime slot next—they have taken the fewest off-hour calls in recent history.
                </p>
                <div className="border-t border-white/10 pt-3 text-xs text-neutral-400 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Most off-hour calls</span>
                    <span className="font-mono tabular-nums text-white">
                      {fairnessRecommendation.mostBurdened} ({fairnessRecommendation.mostCount})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next suggested host</span>
                    <span className="text-green-400 font-medium">{fairnessRecommendation.nextUp}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-neutral-400">
                Add team members to start tracking fair early/late call rotation.
              </p>
            )}
          </div>

          <Link
            href="/dashboard/team"
            className="inline-flex h-9 w-full items-center justify-center border border-white/20 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            Log or rotate a meeting
          </Link>
        </div>
      </section>

      {/* All 10 Core Tools Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white">All 10 core workspace tools</h2>
          <p className="text-xs text-neutral-400">
            Mirrored from public TimePilot pages so your team never has to leave the cockpit.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {CORE_DASHBOARD_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={tool.dashboardHref}
              className="group border border-white/10 bg-neutral-900/50 p-5 transition-colors hover:border-white/30 hover:bg-neutral-900"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[11px] text-neutral-400">{tool.category}</p>
                <span className="font-mono text-[11px] tabular-nums text-neutral-500">
                  {String(tool.order).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-2 flex items-center justify-between gap-2 text-base font-semibold text-white">
                <span>{tool.name}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
