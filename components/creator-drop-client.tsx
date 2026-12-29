'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Download, Share2, X } from 'lucide-react';
import { toast } from 'sonner';
import { cities, type City } from '@/lib/timezone-data';
import { getTimezoneOffset, getUTCOffsetString, zonedDateTimeToUtc } from '@/lib/timezone-utils';
import {
  buildDiscordTag,
  classifyAudienceTimeBand,
  CREATOR_PLATFORMS,
  formatCountdownParts,
  TOP_AUDIENCE_CITY_SLUGS,
  type CreatorPlatform,
} from '@/lib/discord-utils';
import { getCityDayDelta } from '@/lib/scheduling-engine';
import { localStorageAdapter } from '@/lib/storage/local-adapter';
import type { ClockFormat } from '@/lib/storage/types';
import { CitySearch } from '@/components/city-search';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { SITE_URL } from '@/lib/seo-config';
import { trackEvent } from '@/lib/analytics';

type AudiencePresetKey = 'global' | 'americas' | 'eu' | 'apac' | 'producthunt';

const AUDIENCE_PRESETS: Record<
  AudiencePresetKey,
  { label: string; slugs: string[]; weights: Record<string, number> }
> = {
  global: {
    label: 'Global English',
    slugs: ['new-york', 'los-angeles', 'london', 'berlin', 'sydney', 'toronto', 'dubai', 'singapore'],
    weights: { 'new-york': 24, 'los-angeles': 18, london: 20, berlin: 10, sydney: 10, toronto: 8, dubai: 5, singapore: 5 },
  },
  americas: {
    label: 'Americas-Heavy',
    slugs: ['new-york', 'los-angeles', 'chicago', 'toronto', 'sao-paulo', 'mexico-city', 'london'],
    weights: { 'new-york': 28, 'los-angeles': 24, chicago: 14, toronto: 12, 'sao-paulo': 10, 'mexico-city': 7, london: 5 },
  },
  eu: {
    label: 'EU-Heavy',
    slugs: ['london', 'paris', 'berlin', 'amsterdam', 'madrid', 'new-york', 'dubai'],
    weights: { london: 24, paris: 18, berlin: 20, amsterdam: 12, madrid: 10, 'new-york': 10, dubai: 6 },
  },
  apac: {
    label: 'APAC / Anime',
    slugs: ['tokyo', 'seoul', 'manila', 'singapore', 'sydney', 'mumbai', 'los-angeles', 'london'],
    weights: { tokyo: 25, seoul: 14, manila: 14, singapore: 14, sydney: 11, mumbai: 10, 'los-angeles': 7, london: 5 },
  },
  producthunt: {
    label: 'Product Hunt (00:01 PT)',
    slugs: ['los-angeles', 'new-york', 'london', 'berlin', 'bengaluru', 'tokyo', 'sydney'],
    weights: { 'los-angeles': 30, 'new-york': 22, london: 16, berlin: 10, bengaluru: 10, tokyo: 6, sydney: 6 },
  },
};

function getZoneDateTimeInputs(unixSeconds: number, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(unixSeconds * 1000));
  const val = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value || '00';
  return {
    dateStr: `${val('year')}-${val('month')}-${val('day')}`,
    timeStr: `${val('hour')}:${val('minute')}`,
  };
}

export function CreatorDropClient() {
  const [title, setTitle] = useState('Global Premiere Live');
  const [platform, setPlatform] = useState<CreatorPlatform>('youtube');
  const [hostCitySlug, setHostCitySlug] = useState('new-york');
  const [dateStr, setDateStr] = useState('2026-12-30');
  const [timeStr, setTimeStr] = useState('14:00');
  const [audienceSlugs, setAudienceSlugs] = useState<string[]>([...TOP_AUDIENCE_CITY_SLUGS]);
  const [preset, setPreset] = useState<AudiencePresetKey>('global');
  const [clockFormat, setClockFormat] = useState<ClockFormat>('12h');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [origin, setOrigin] = useState<string>(SITE_URL);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyTab, setCopyTab] = useState<'youtube' | 'pinned' | 'discord' | 'social' | 'embed'>('youtube');

  useEffect(() => {
    setNowMs(Date.now());
    setOrigin(window.location.origin);
    const prefs = localStorageAdapter.getPreferences();
    setClockFormat(prefs.clockFormat);

    const params = new URLSearchParams(window.location.search);
    const qTitle = params.get('title');
    const qAt = Number(params.get('at'));
    const qHost = params.get('host');
    const qPlatform = params.get('platform') as CreatorPlatform | null;

    const hostCity =
      (qHost && cities.find((c) => c.citySlug === qHost)) ||
      cities.find((c) => c.citySlug === 'new-york') ||
      cities[0];

    setHostCitySlug(hostCity.citySlug);
    if (qTitle) setTitle(qTitle.slice(0, 120));
    if (qPlatform && CREATOR_PLATFORMS.some((p) => p.id === qPlatform)) {
      setPlatform(qPlatform);
    }

    if (Number.isFinite(qAt) && qAt > 1_000_000_000) {
      const inputs = getZoneDateTimeInputs(qAt, hostCity.timezone);
      setDateStr(inputs.dateStr);
      setTimeStr(inputs.timeStr);
    } else {
      const upcoming = Math.floor((Date.now() + 24 * 3_600_000) / 1000);
      const inputs = getZoneDateTimeInputs(upcoming, hostCity.timezone);
      setDateStr(inputs.dateStr);
      setTimeStr(inputs.timeStr);
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hostCity: City = useMemo(
    () => cities.find((c) => c.citySlug === hostCitySlug) || cities[0],
    [hostCitySlug]
  );

  const eventUnix = useMemo(() => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = timeStr.split(':').map(Number);
    if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
      return Math.floor(Date.now() / 1000);
    }
    return Math.floor(
      zonedDateTimeToUtc({ year, month, day, hour, minute }, hostCity.timezone).getTime() / 1000
    );
  }, [dateStr, timeStr, hostCity]);

  const eventInstant = useMemo(() => new Date(eventUnix * 1000), [eventUnix]);
  const countdown = useMemo(
    () =>
      nowMs !== null
        ? formatCountdownParts(eventUnix, nowMs)
        : { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false },
    [eventUnix, nowMs]
  );

  const audienceCities = useMemo(
    () =>
      audienceSlugs
        .map((slug) => cities.find((c) => c.citySlug === slug))
        .filter((c): c is City => Boolean(c)),
    [audienceSlugs]
  );

  const audienceRows = useMemo(() => {
    return audienceCities.map((city) => {
      const timeLabel = new Intl.DateTimeFormat('en-US', {
        timeZone: city.timezone,
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: clockFormat === '12h',
      }).format(eventInstant);
      const hour24 = Number(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: city.timezone,
          hour: 'numeric',
          hourCycle: 'h23',
        }).format(eventInstant)
      );
      const offsetStr = getUTCOffsetString(getTimezoneOffset(city.timezone, eventInstant));
      const dayDelta = getCityDayDelta(eventInstant, hostCity.timezone, city.timezone);
      const band = classifyAudienceTimeBand(hour24);
      return { city, timeLabel, offsetStr, dayDelta, band };
    });
  }, [audienceCities, eventInstant, hostCity, clockFormat]);

  // Audience Reach Score (0-100) weighted by selected preset
  const reachScore = useMemo(() => {
    const weights = AUDIENCE_PRESETS[preset].weights;
    let totalW = 0;
    let earned = 0;
    audienceRows.forEach((row) => {
      const w = weights[row.city.citySlug] ?? 6;
      totalW += w;
      const mult = row.band === 'Prime' ? 1.0 : row.band === 'Daytime' ? 0.68 : 0.18;
      earned += w * mult;
    });
    if (totalW === 0) return 50;
    return Math.round((earned / totalW) * 100);
  }, [audienceRows, preset]);

  const applyPreset = (key: AudiencePresetKey) => {
    setPreset(key);
    setAudienceSlugs(AUDIENCE_PRESETS[key].slugs.slice());
    if (key === 'producthunt') {
      setHostCitySlug('los-angeles');
      setTimeStr('00:01');
      toast.success('Configured for Product Hunt 00:01 PT launch');
    }
  };

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams({
      title: title.trim() || 'Global Premiere Live',
      at: String(eventUnix),
      host: hostCity.citySlug,
      platform,
    });
    return `${origin}/tools/creator-drop-planner?${params}`;
  }, [origin, title, eventUnix, hostCity.citySlug, platform]);

  const platformLabel =
    CREATOR_PLATFORMS.find((p) => p.id === platform)?.label || 'Community Event';

  const copyBlocks = useMemo(() => {
    const shortLines = audienceRows
      .slice(0, 8)
      .map(
        (r) =>
          `${r.city.name}: ${r.timeLabel}${r.dayDelta === 1 ? ' (+1d)' : r.dayDelta === -1 ? ' (-1d)' : ''}`
      );

    return {
      youtube: [
        `${title.trim() || 'Global Premiere'} — ${platformLabel}`,
        '',
        'Global start times:',
        ...shortLines,
        '',
        `Live countdown in your timezone: ${shareUrl}`,
      ].join('\n'),
      pinned: [
        `Don't miss "${title.trim() || 'Global Premiere'}"!`,
        `Check your exact local time & countdown here: ${shareUrl}`,
        shortLines.slice(0, 5).join(' | '),
      ].join('\n'),
      discord: [
        `**${title.trim() || 'Global Premiere'}** (${platformLabel})`,
        `Going live ${buildDiscordTag(eventUnix, 'F')} (${buildDiscordTag(eventUnix, 'R')})`,
        `Countdown: ${shareUrl}`,
      ].join('\n'),
      social: [
        `${title.trim() || 'Global Premiere'} goes live soon (${platformLabel}).`,
        shortLines.slice(0, 4).join(' · '),
        `Check your local time: ${shareUrl}`,
      ].join('\n'),
      embed: `<iframe src="${origin}/widgets?theme=dark&city=${encodeURIComponent(hostCity.citySlug)}&mode=compact" width="100%" height="120" style="border:1px solid #262626;border-radius:8px;overflow:hidden;" loading="lazy" title="${(title || 'Global Premiere').replace(/"/g, '')} Countdown"></iframe>`,
    };
  }, [title, platformLabel, audienceRows, eventUnix, shareUrl, origin, hostCity.citySlug]);

  const copyText = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`Copied ${label}`);
      trackEvent('snippet_copy', { format: `creator_${key}`, platform });
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  // Client-side 1200x675 monochrome PNG Launch Card export
  const downloadPngCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, 1200, 675);

    // Subtle hairline grid frame
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1128, 603);

    // Header label
    ctx.fillStyle = '#a3a3a3';
    ctx.font = '600 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${platformLabel.toUpperCase()}  ·  REACH SCORE ${reachScore}/100`, 76, 102);

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px system-ui, -apple-system, sans-serif';
    const safeTitle = (title.trim() || 'Global Premiere Live').slice(0, 40);
    ctx.fillText(safeTitle, 76, 178);

    // Subtitle date
    ctx.fillStyle = '#d4d4d4';
    ctx.font = '500 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `UTC: ${eventInstant.toISOString().slice(0, 16).replace('T', ' ')}  |  Host: ${hostCity.name}`,
      76,
      228
    );

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(76, 268);
    ctx.lineTo(1124, 268);
    ctx.stroke();

    // Top 6 Audience Times (3x2 grid)
    const top6 = audienceRows.slice(0, 6);
    top6.forEach((row, idx) => {
      const col = idx % 3;
      const r = Math.floor(idx / 3);
      const x = 76 + col * 356;
      const y = 330 + r * 128;

      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, y, 332, 104);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.strokeRect(x, y, 332, 104);

      ctx.fillStyle = '#a3a3a3';
      ctx.font = '500 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${row.city.name.toUpperCase()} (${row.band})`, x + 22, y + 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 28px ui-monospace, SFMono-Regular, Menlo, monospace';
      const label = `${row.timeLabel}${row.dayDelta === 1 ? ' +1d' : row.dayDelta === -1 ? ' -1d' : ''}`;
      ctx.fillText(label, x + 22, y + 76);
    });

    // Subtle footer wordmark
    ctx.fillStyle = '#737373';
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('timepilots.netlify.app', 76, 610);
    ctx.fillStyle = '#e5e5e5';
    ctx.textAlign = 'right';
    ctx.fillText('TimePilot', 1124, 610);

    const link = document.createElement('a');
    link.download = `timepilot-drop-${dateStr}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Downloaded 1200×675 PNG Launch Card');
  };

  const handleSaveLocal = () => {
    localStorageAdapter.saveCreatorDrop({
      title: title.trim() || 'Global Premiere',
      platform,
      eventUnix,
      hostCitySlug: hostCity.citySlug,
      audienceCitySlugs: audienceSlugs,
    });
    toast.success('Saved drop preset locally in your browser.');
  };

  const addAudienceCity = (city: City) => {
    setAudienceSlugs((prev) =>
      prev.includes(city.citySlug) || prev.length >= 12 ? prev : [...prev, city.citySlug]
    );
  };

  const removeAudienceCity = (slug: string) => {
    setAudienceSlugs((prev) => (prev.length > 2 ? prev.filter((item) => item !== slug) : prev));
  };

  const scoreTone =
    reachScore >= 75
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : reachScore >= 50
        ? 'text-amber-300 border-amber-500/40 bg-amber-500/10'
        : 'text-neutral-300 border-white/20 bg-white/5';

  return (
    <div className="space-y-6">
      {/* Live Countdown Display + Audience Reach Score */}
      <section className="rounded-xl border border-border bg-neutral-950 p-6 sm:p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
          <span>{platformLabel}</span>
          <span className={`border px-2.5 py-1 font-mono font-semibold ${scoreTone}`}>
            Reach Score: {reachScore}/100
          </span>
        </div>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
          {title.trim() || 'Global Premiere Live'}
        </h2>
        <p className="mt-1 font-mono text-xs tabular-nums text-neutral-400">
          Host: {hostCity.name} · {eventInstant.toISOString().slice(0, 16).replace('T', ' ')} UTC
        </p>

        <div className="mt-6 grid grid-cols-4 gap-3 sm:gap-5 max-w-xl">
          {[
            { value: countdown.days, label: 'Days' },
            { value: countdown.hours, label: 'Hours' },
            { value: countdown.minutes, label: 'Minutes' },
            { value: countdown.seconds, label: 'Seconds' },
          ].map((unit) => (
            <div
              key={unit.label}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-4 text-center"
            >
              <div className="font-mono text-2xl sm:text-4xl font-bold tabular-nums text-white">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="mt-1 text-[11px] text-neutral-400">{unit.label}</div>
            </div>
          ))}
        </div>

        {/* Audience Presets */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <span className="text-[11px] uppercase tracking-wider text-neutral-500">Audience preset:</span>
          {(Object.keys(AUDIENCE_PRESETS) as AudiencePresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`border px-2.5 py-1 text-xs transition-colors ${
                preset === key
                  ? 'border-white bg-white text-neutral-950 font-semibold'
                  : 'border-white/20 text-neutral-300 hover:border-white/50 hover:text-white'
              }`}
            >
              {AUDIENCE_PRESETS[key].label}
            </button>
          ))}
        </div>

        {countdown.isPast && (
          <p className="mt-4 text-xs text-amber-400">
            This scheduled time has already passed. Pick a future date above for a live countdown.
          </p>
        )}
      </section>

      {/* Event Configuration */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cd-title" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Drop / premiere title
            </label>
            <input
              id="cd-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
            />
          </div>
          <div>
            <label htmlFor="cd-platform" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Platform
            </label>
            <select
              id="cd-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as CreatorPlatform)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
            >
              {CREATOR_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cd-host" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Host city
            </label>
            <select
              id="cd-host"
              value={hostCitySlug}
              onChange={(e) => setHostCitySlug(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
            >
              {cities.map((city) => (
                <option key={city.citySlug} value={city.citySlug}>
                  {city.name}, {city.country}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cd-date" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Date
            </label>
            <input
              id="cd-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground"
            />
          </div>
          <div>
            <label htmlFor="cd-time" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Time
            </label>
            <input
              id="cd-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
          <div
            role="group"
            aria-label="Clock format"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background p-1"
          >
            {(['12h', '24h'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setClockFormat(mode);
                  localStorageAdapter.savePreferences({ clockFormat: mode });
                }}
                aria-pressed={clockFormat === mode}
                className={`rounded px-2.5 py-1 font-mono text-xs font-medium tabular-nums ${
                  clockFormat === mode
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadPngCard}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              PNG Card (1200×675)
            </button>
            <button
              type="button"
              onClick={handleSaveLocal}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-accent"
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Save preset
            </button>
            <button
              type="button"
              onClick={() => copyText(shareUrl, 'share', 'countdown share link')}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-2 text-xs font-semibold text-background hover:bg-foreground/90"
            >
              {copiedKey === 'share' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Copy countdown URL
            </button>
            <SaveToDashboardLink href="/dashboard/drops" />
          </div>
        </div>
      </section>

      {/* Global Audience Markets Table */}
      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Global audience launch times
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Prime marks 5 PM–10 PM local viewing hours; Daytime marks 8 AM–5 PM.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <CitySearch
              placeholder="Add audience city..."
              redirectOnClick={false}
              onSelect={addAudienceCity}
            />
          </div>
        </div>

        <div className="overflow-x-auto tp-scrollbar">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm tabular-nums">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Market</th>
                <th className="px-5 py-3 font-semibold">Local time</th>
                <th className="px-5 py-3 font-semibold">Offset</th>
                <th className="px-5 py-3 font-semibold">Reach quality</th>
                <th className="px-5 py-3 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {audienceRows.map((row) => {
                const bandClass =
                  row.band === 'Prime'
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : row.band === 'Daytime'
                      ? 'text-amber-700 dark:text-amber-400 font-medium'
                      : 'text-muted-foreground';

                return (
                  <tr key={row.city.citySlug} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground">
                      {row.city.name}
                      <span className="ml-2 text-xs text-muted-foreground">{row.city.country}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-foreground whitespace-nowrap">
                      {row.timeLabel}
                      {row.dayDelta === 1 ? ' (+1 day)' : row.dayDelta === -1 ? ' (-1 day)' : ''}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {row.offsetStr}
                    </td>
                    <td className={`px-5 py-3 text-xs ${bandClass}`}>{row.band}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeAudienceCity(row.city.citySlug)}
                        disabled={audienceSlugs.length <= 2}
                        className="rounded p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                        aria-label={`Remove ${row.city.name}`}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Platform Copy Blocks (incl. YouTube Pinned Comment + Embed Countdown Snippet) */}
      <section className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['youtube', 'YouTube Description'],
                ['pinned', 'Pinned Comment'],
                ['discord', 'Discord'],
                ['social', 'X / TikTok'],
                ['embed', 'Embed HTML'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCopyTab(key)}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                  copyTab === key
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => copyText(copyBlocks[copyTab], copyTab, `${copyTab} snippet`)}
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:bg-foreground/90"
          >
            {copiedKey === copyTab ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy snippet
              </>
            )}
          </button>
        </div>

        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground tp-scrollbar">
          {copyBlocks[copyTab]}
        </pre>
      </section>
    </div>
  );
}
