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
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
  COCKPIT_CHIP_ACTIVE_CLS,
  COCKPIT_CHIP_CLS,
  COCKPIT_INPUT_CLS,
  COCKPIT_SELECT_CLS,
  CockpitFieldLabel,
  CockpitFooterBar,
  CockpitFormatToggle,
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
} from '@/components/tool-cockpit';

type AudiencePresetKey = 'global' | 'americas' | 'eu' | 'apac' | 'producthunt';
type DropTab = 'markets' | 'snippets' | 'card';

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
    label: 'Americas',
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
    label: 'Product Hunt PT',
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
  const [activeTab, setActiveTab] = useState<DropTab>('markets');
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
      embed: `<iframe src="${origin}/widgets?theme=dark&city=${encodeURIComponent(hostCity.citySlug)}&mode=compact" width="100%" height="120" style="border:1px solid #262626;overflow:hidden;" loading="lazy" title="${(title || 'Global Premiere').replace(/"/g, '')} Countdown"></iframe>`,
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

  const downloadPngCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, 1200, 675);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1128, 603);

    ctx.fillStyle = '#a3a3a3';
    ctx.font = '600 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${platformLabel.toUpperCase()}  ·  REACH SCORE ${reachScore}/100`, 76, 102);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 54px system-ui, -apple-system, sans-serif';
    ctx.fillText((title.trim() || 'Global Premiere Live').slice(0, 40), 76, 178);

    ctx.fillStyle = '#d4d4d4';
    ctx.font = '500 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `UTC: ${eventInstant.toISOString().slice(0, 16).replace('T', ' ')}  |  Host: ${hostCity.name}`,
      76,
      228
    );

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(76, 268);
    ctx.lineTo(1124, 268);
    ctx.stroke();

    audienceRows.slice(0, 6).forEach((row, idx) => {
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
    toast.success('Saved drop preset locally.');
  };

  const addAudienceCity = (city: City) => {
    setAudienceSlugs((prev) =>
      prev.includes(city.citySlug) || prev.length >= 12 ? prev : [...prev, city.citySlug]
    );
  };

  const removeAudienceCity = (slug: string) => {
    setAudienceSlugs((prev) => (prev.length > 2 ? prev.filter((item) => item !== slug) : prev));
  };

  const scoreClass =
    reachScore >= 75 ? 'text-emerald-400' : reachScore >= 50 ? 'text-amber-400' : 'text-neutral-300';

  return (
    <CockpitFrame>
      <CockpitHeader
        title="Creator Drop Planner"
        meta={
          <span className="font-mono tabular-nums">
            {platformLabel} · Reach <strong className={scoreClass}>{reachScore}/100</strong>
          </span>
        }
        actions={
          <>
            <CockpitFormatToggle
              value={clockFormat}
              onChange={(mode) => {
                setClockFormat(mode);
                localStorageAdapter.savePreferences({ clockFormat: mode });
              }}
            />
            <button type="button" onClick={downloadPngCard} className={COCKPIT_BTN_GHOST}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              PNG Card
            </button>
            <button
              type="button"
              onClick={() => copyText(shareUrl, 'share', 'countdown share link')}
              className={COCKPIT_BTN_PRIMARY}
            >
              {copiedKey === 'share' ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              Share URL
            </button>
            <SaveToDashboardLink href="/dashboard/drops" label="Dashboard" />
          </>
        }
      />

      <CockpitSubBar>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(AUDIENCE_PRESETS) as AudiencePresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={preset === key ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS}
            >
              {AUDIENCE_PRESETS[key].label}
            </button>
          ))}
        </div>

        <CockpitTabs<DropTab>
          items={[
            { id: 'markets', label: 'Markets', count: audienceRows.length },
            { id: 'snippets', label: 'Copy & Embed' },
            { id: 'card', label: 'Launch Card' },
          ]}
          active={activeTab}
          onChange={setActiveTab}
          ariaLabel="Creator drop view"
        />
      </CockpitSubBar>

      {/* Compact Countdown + Inputs Row */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] border-b border-white/10">
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_140px_150px_140px_110px] gap-3 items-end">
          <div>
            <CockpitFieldLabel htmlFor="cd-title">Drop title</CockpitFieldLabel>
            <input
              id="cd-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={COCKPIT_INPUT_CLS}
            />
          </div>
          <div>
            <CockpitFieldLabel htmlFor="cd-platform">Platform</CockpitFieldLabel>
            <select
              id="cd-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as CreatorPlatform)}
              className={COCKPIT_SELECT_CLS}
            >
              {CREATOR_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <CockpitFieldLabel htmlFor="cd-host">Host city</CockpitFieldLabel>
            <select
              id="cd-host"
              value={hostCitySlug}
              onChange={(e) => setHostCitySlug(e.target.value)}
              className={COCKPIT_SELECT_CLS}
            >
              {cities.map((city) => (
                <option key={city.citySlug} value={city.citySlug}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <CockpitFieldLabel htmlFor="cd-date">Date</CockpitFieldLabel>
            <input
              id="cd-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <CockpitFieldLabel htmlFor="cd-time">Time</CockpitFieldLabel>
            <input
              id="cd-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
        </div>

        {/* Inline Live Countdown Readout */}
        <div className="border-t xl:border-t-0 xl:border-l border-white/10 bg-neutral-900/40 px-4 py-3 flex items-center justify-between gap-2">
          {[
            { v: countdown.days, l: 'D' },
            { v: countdown.hours, l: 'H' },
            { v: countdown.minutes, l: 'M' },
            { v: countdown.seconds, l: 'S' },
          ].map((u) => (
            <div key={u.l} className="flex-1 text-center border border-white/10 bg-neutral-950 py-2">
              <div className="font-mono text-xl font-bold tabular-nums text-white leading-none">
                {String(u.v).padStart(2, '0')}
              </div>
              <div className="mt-1 text-[10px] font-mono text-neutral-500">{u.l}</div>
            </div>
          ))}
        </div>
      </div>

      {countdown.isPast && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          This scheduled time has already passed. Pick a future date above for a live countdown.
        </div>
      )}

      {/* Active Tab Content */}
      {activeTab === 'markets' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
            <span className="text-[11px] text-neutral-400">
              Prime = 5–10 PM local · Daytime = 8 AM–5 PM · Weighted score updates live.
            </span>
            <div className="w-52">
              <CitySearch
                placeholder="Add audience city..."
                redirectOnClick={false}
                onSelect={addAudienceCity}
              />
            </div>
          </div>

          <div className="overflow-x-auto tp-scrollbar">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs tabular-nums">
              <thead className="border-b border-white/10 bg-neutral-900/50 text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Market</th>
                  <th className="px-4 py-2 font-medium">Local time</th>
                  <th className="px-4 py-2 font-medium">Offset</th>
                  <th className="px-4 py-2 font-medium">Reach</th>
                  <th className="px-4 py-2 font-medium text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {audienceRows.map((row) => {
                  const bandClass =
                    row.band === 'Prime'
                      ? 'text-emerald-400 font-semibold'
                      : row.band === 'Daytime'
                      ? 'text-amber-400'
                      : 'text-neutral-500';
                  return (
                    <tr key={row.city.citySlug} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-2 font-medium text-white">
                        {row.city.name}
                        <span className="ml-2 text-[11px] text-neutral-500">{row.city.country}</span>
                      </td>
                      <td className="px-4 py-2 font-mono text-white whitespace-nowrap">
                        {row.timeLabel}
                        {row.dayDelta === 1 ? ' (+1d)' : row.dayDelta === -1 ? ' (-1d)' : ''}
                      </td>
                      <td className="px-4 py-2 font-mono text-neutral-400">{row.offsetStr}</td>
                      <td className={`px-4 py-2 ${bandClass}`}>{row.band}</td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeAudienceCity(row.city.citySlug)}
                          disabled={audienceSlugs.length <= 2}
                          className="p-1 text-neutral-500 hover:text-white disabled:opacity-30"
                          aria-label={`Remove ${row.city.name}`}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'snippets' && (
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CockpitTabs
              items={[
                { id: 'youtube', label: 'YouTube' },
                { id: 'pinned', label: 'Pinned Comment' },
                { id: 'discord', label: 'Discord' },
                { id: 'social', label: 'X / TikTok' },
                { id: 'embed', label: 'Embed HTML' },
              ]}
              active={copyTab}
              onChange={setCopyTab}
              ariaLabel="Snippet channel"
            />
            <button
              type="button"
              onClick={() => copyText(copyBlocks[copyTab], copyTab, `${copyTab} snippet`)}
              className={COCKPIT_BTN_PRIMARY}
            >
              {copiedKey === copyTab ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Snippet
            </button>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words border border-white/10 bg-neutral-900 p-3.5 font-mono text-xs leading-relaxed text-neutral-200 tp-scrollbar">
            {copyBlocks[copyTab]}
          </pre>
        </div>
      )}

      {activeTab === 'card' && (
        <div className="p-4 space-y-4">
          <div className="border border-white/15 bg-neutral-950 p-5 space-y-4">
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span>{platformLabel.toUpperCase()} · REACH {reachScore}/100</span>
              <span>1200×675 PNG</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {title.trim() || 'Global Premiere Live'}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-neutral-400 tabular-nums">
                UTC {eventInstant.toISOString().slice(0, 16).replace('T', ' ')} · Host {hostCity.name}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-white/10 border border-white/10">
              {audienceRows.slice(0, 6).map((row) => (
                <div key={row.city.citySlug} className="bg-neutral-950 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-500">
                    {row.city.name} · {row.band}
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-white tabular-nums">
                    {row.timeLabel}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={downloadPngCard} className={COCKPIT_BTN_PRIMARY}>
              <Download className="h-3.5 w-3.5" />
              Download 1200×675 PNG
            </button>
            <button type="button" onClick={handleSaveLocal} className={COCKPIT_BTN_GHOST}>
              <Bookmark className="h-3.5 w-3.5" />
              Save Local Preset
            </button>
          </div>
        </div>
      )}

      <CockpitFooterBar
        left={
          <span className="font-mono tabular-nums text-[11px]">
            UTC {eventInstant.toISOString().slice(0, 16).replace('T', ' ')} · Host {hostCity.name}
          </span>
        }
        right={
          <button type="button" onClick={handleSaveLocal} className={COCKPIT_BTN_GHOST}>
            <Bookmark className="h-3.5 w-3.5" />
            Save Preset
          </button>
        }
      />
    </CockpitFrame>
  );
}
