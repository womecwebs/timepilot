'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { cities } from '@/lib/timezone-data';
import { zonedDateTimeToUtc } from '@/lib/timezone-utils';
import {
  buildDiscordAnnouncement,
  buildDiscordTag,
  DISCORD_FORMATS,
  parseUnixInput,
  previewDiscordFormat,
  type DiscordStyleCode,
} from '@/lib/discord-utils';
import { localStorageAdapter } from '@/lib/storage/local-adapter';
import type { ClockFormat } from '@/lib/storage/types';
import {
  deleteTemplate,
  getSavedTemplates,
  saveTemplate,
  type SavedTemplate,
} from '@/lib/user-pins';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { trackEvent } from '@/lib/analytics';

function getDatePartsInZone(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const val = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value || '00';
  return {
    dateStr: `${val('year')}-${val('month')}-${val('day')}`,
    timeStr: `${val('hour')}:${val('minute')}`,
  };
}

type SeriesInterval = 'daily' | 'weekly' | 'biweekly';

export function DiscordTimestampClient() {
  const [timezone, setTimezone] = useState('UTC');
  const [dateStr, setDateStr] = useState('2026-12-28');
  const [timeStr, setTimeStr] = useState('18:00');
  const [unixRaw, setUnixRaw] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('Live Stream Starts Soon');
  const [includeLiveLink, setIncludeLiveLink] = useState(true);
  const [mentionEveryone, setMentionEveryone] = useState(false);
  const [clockFormat, setClockFormat] = useState<ClockFormat>('24h');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Bulk series generator
  const [seriesInterval, setSeriesInterval] = useState<SeriesInterval>('weekly');
  const [seriesCount, setSeriesCount] = useState<number>(4);

  // Local templates (up to 5)
  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [templateName, setTemplateName] = useState('');

  useEffect(() => {
    setNowMs(Date.now());
    const prefs = localStorageAdapter.getPreferences();
    setClockFormat(prefs.clockFormat);
    setTemplates(getSavedTemplates('discord'));

    let detectedTz = 'UTC';
    try {
      detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      detectedTz = 'UTC';
    }
    const defaultDate = new Date(Date.now() + 2 * 3_600_000);
    const { dateStr: d, timeStr: t } = getDatePartsInZone(defaultDate, detectedTz);
    setTimezone(detectedTz);
    setDateStr(d);
    setTimeStr(t);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const unixSeconds = useMemo(() => {
    if (unixRaw.trim()) {
      const parsed = parseUnixInput(unixRaw);
      if (parsed !== null) return parsed;
    }
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = timeStr.split(':').map(Number);
    if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
      return Math.floor(Date.now() / 1000);
    }
    try {
      return Math.floor(
        zonedDateTimeToUtc({ year, month, day, hour, minute }, timezone).getTime() / 1000
      );
    } catch {
      return Math.floor(Date.now() / 1000);
    }
  }, [unixRaw, dateStr, timeStr, timezone]);

  const unixInvalid = unixRaw.trim().length > 0 && parseUnixInput(unixRaw) === null;

  const timezoneOptions = useMemo(() => {
    const set = new Set<string>(['UTC', timezone, ...cities.map((c) => c.timezone)]);
    return Array.from(set).sort();
  }, [timezone]);

  const rawAnnouncement = useMemo(
    () => buildDiscordAnnouncement(announcementTitle, unixSeconds, includeLiveLink),
    [announcementTitle, unixSeconds, includeLiveLink]
  );

  const announcement = useMemo(
    () => (mentionEveryone ? `@everyone\n${rawAnnouncement}` : rawAnnouncement),
    [mentionEveryone, rawAnnouncement]
  );

  const previewFull = useMemo(
    () =>
      previewDiscordFormat(
        unixSeconds,
        'F',
        timezone,
        nowMs ?? unixSeconds * 1000,
        clockFormat === '12h'
      ),
    [unixSeconds, timezone, nowMs, clockFormat]
  );
  const previewRelative = useMemo(
    () =>
      previewDiscordFormat(
        unixSeconds,
        'R',
        timezone,
        nowMs ?? unixSeconds * 1000,
        clockFormat === '12h'
      ),
    [unixSeconds, timezone, nowMs, clockFormat]
  );

  const bulkSeries = useMemo(() => {
    const stepDays = seriesInterval === 'daily' ? 1 : seriesInterval === 'biweekly' ? 14 : 7;
    const count = Math.max(2, Math.min(8, seriesCount));
    const items: Array<{ idx: number; unix: number; preview: string; line: string }> = [];
    for (let i = 0; i < count; i++) {
      const u = unixSeconds + i * stepDays * 86_400;
      const preview = previewDiscordFormat(
        u,
        'F',
        timezone,
        nowMs ?? unixSeconds * 1000,
        clockFormat === '12h'
      );
      items.push({
        idx: i + 1,
        unix: u,
        preview,
        line: `${i + 1}. ${announcementTitle.trim() || 'Session'} — ${buildDiscordTag(u, 'F')} (${buildDiscordTag(u, 'R')})`,
      });
    }
    return items;
  }, [seriesInterval, seriesCount, unixSeconds, timezone, nowMs, clockFormat, announcementTitle]);

  const bulkMarkdown = useMemo(
    () =>
      [
        mentionEveryone ? '@everyone' : null,
        `**${announcementTitle.trim() || 'Event Series'} (${seriesCount} ${seriesInterval})**`,
        ...bulkSeries.map((item) => item.line),
      ]
        .filter(Boolean)
        .join('\n'),
    [mentionEveryone, announcementTitle, seriesCount, seriesInterval, bulkSeries]
  );

  const applyQuickChip = (chip: string) => {
    const base = new Date();
    let target = new Date(base.getTime());
    if (chip === '+15m') target = new Date(base.getTime() + 15 * 60_000);
    else if (chip === '+1h') target = new Date(base.getTime() + 3_600_000);
    else if (chip === 'tonight') {
      const p = getDatePartsInZone(base, timezone);
      const [y, m, d] = p.dateStr.split('-').map(Number);
      target = zonedDateTimeToUtc({ year: y, month: m, day: d, hour: 20, minute: 0 }, timezone);
    } else if (chip === 'tomorrow') {
      const tom = new Date(base.getTime() + 86_400_000);
      const p = getDatePartsInZone(tom, timezone);
      const [y, m, d] = p.dateStr.split('-').map(Number);
      target = zonedDateTimeToUtc({ year: y, month: m, day: d, hour: 9, minute: 0 }, timezone);
    } else if (chip === 'next-fri') {
      const dow = base.getUTCDay();
      const daysToFri = (5 - dow + 7) % 7 || 7;
      const fri = new Date(base.getTime() + daysToFri * 86_400_000);
      const p = getDatePartsInZone(fri, timezone);
      const [y, m, d] = p.dateStr.split('-').map(Number);
      target = zonedDateTimeToUtc({ year: y, month: m, day: d, hour: 20, minute: 0 }, timezone);
    } else if (chip === 'weekend') {
      const dow = base.getUTCDay();
      const daysToSat = (6 - dow + 7) % 7 || 7;
      const sat = new Date(base.getTime() + daysToSat * 86_400_000);
      const p = getDatePartsInZone(sat, timezone);
      const [y, m, d] = p.dateStr.split('-').map(Number);
      target = zonedDateTimeToUtc({ year: y, month: m, day: d, hour: 15, minute: 0 }, timezone);
    }
    const parts = getDatePartsInZone(target, timezone);
    setDateStr(parts.dateStr);
    setTimeStr(parts.timeStr);
    setUnixRaw('');
  };

  const handleSaveTemplate = () => {
    const label = templateName.trim() || announcementTitle.trim() || 'Discord template';
    const updated = saveTemplate(
      {
        name: label,
        body: announcementTitle.trim() || 'Live Stream Starts Soon',
        meta: {
          scope: 'discord',
          timeStr,
          timezone,
          mentionEveryone,
          includeLiveLink,
        },
      },
      5
    );
    setTemplates(updated);
    setTemplateName('');
    toast.success(`Saved "${label}" template`);
  };

  const applyTemplate = (tpl: SavedTemplate) => {
    setAnnouncementTitle(tpl.body);
    if (typeof tpl.meta?.timeStr === 'string') setTimeStr(tpl.meta.timeStr);
    if (typeof tpl.meta?.timezone === 'string') setTimezone(tpl.meta.timezone);
    setMentionEveryone(Boolean(tpl.meta?.mentionEveryone));
    setIncludeLiveLink(tpl.meta?.includeLiveLink !== false);
    setUnixRaw('');
    toast.success(`Loaded "${tpl.name}"`);
  };

  const handleCopy = async (text: string, key: string, codeLabel: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`Copied ${codeLabel}`);
      trackEvent('discord_copy', { format: key });
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      toast.error('Clipboard access was blocked. Copy manually instead.');
    }
  };

  const handleUnixChange = (raw: string) => {
    setUnixRaw(raw);
    const parsed = parseUnixInput(raw);
    if (parsed !== null) {
      const parts = getDatePartsInZone(new Date(parsed * 1000), timezone);
      setDateStr(parts.dateStr);
      setTimeStr(parts.timeStr);
    }
  };

  const resetToNow = () => {
    const now = new Date();
    const parts = getDatePartsInZone(now, timezone);
    setDateStr(parts.dateStr);
    setTimeStr(parts.timeStr);
    setUnixRaw('');
  };

  return (
    <div className="space-y-6">
      {/* Controls Card */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Set date, time &amp; timezone
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Discord automatically converts every tag below into each viewer’s local clock.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Preview clock format"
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
                  className={`rounded px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                    clockFormat === mode
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetToNow}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Now
            </button>
            <SaveToDashboardLink href="/dashboard/discord" />
          </div>
        </div>

        {/* Quick Time Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Quick jump:
          </span>
          {[
            ['+15m', '+15m'],
            ['+1h', '+1h'],
            ['tonight', 'Tonight 8pm'],
            ['tomorrow', 'Tomorrow 9am'],
            ['next-fri', 'Next Fri 8pm'],
            ['weekend', 'Weekend'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyQuickChip(id)}
              className="border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="dc-date" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Date
            </label>
            <input
              id="dc-date"
              type="date"
              value={dateStr}
              onChange={(e) => {
                setUnixRaw('');
                setDateStr(e.target.value);
              }}
              className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground"
            />
          </div>
          <div>
            <label htmlFor="dc-time" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Time
            </label>
            <input
              id="dc-time"
              type="time"
              value={timeStr}
              onChange={(e) => {
                setUnixRaw('');
                setTimeStr(e.target.value);
              }}
              className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground"
            />
          </div>
          <div>
            <label htmlFor="dc-tz" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Timezone (IANA)
            </label>
            <select
              id="dc-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
            >
              {timezoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reverse Unix Decoder */}
        <div className="border-t border-border pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1">
            <label htmlFor="dc-unix" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Or paste a raw Unix timestamp (seconds or milliseconds)
            </label>
            <input
              id="dc-unix"
              type="text"
              inputMode="numeric"
              value={unixRaw}
              onChange={(e) => handleUnixChange(e.target.value)}
              placeholder={`e.g. ${unixSeconds}`}
              className={`h-10 w-full rounded-md border bg-background px-3 font-mono text-sm tabular-nums text-foreground ${
                unixInvalid ? 'border-red-500' : 'border-border'
              }`}
            />
            {unixInvalid && (
              <p className="mt-1 text-xs text-red-500">
                Enter an integer Unix timestamp in seconds or milliseconds.
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 rounded-md border border-border bg-muted/40 px-4 py-2">
            <div>
              <p className="text-[11px] text-muted-foreground">Unix (seconds)</p>
              <p className="font-mono text-sm font-semibold tabular-nums text-foreground">
                {unixSeconds}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(String(unixSeconds), 'unix', 'Unix timestamp')}
              className="rounded-md border border-border bg-background p-2 text-foreground transition-colors hover:bg-accent"
              aria-label="Copy Unix timestamp"
            >
              {copiedKey === 'unix' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* All 7 Discord Formats Table */}
      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            All 7 Discord timestamp formats
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Previewed in {timezone}. Click Copy beside any style to paste straight into Discord.
          </p>
        </div>

        <div className="divide-y divide-border">
          {DISCORD_FORMATS.map((fmt) => {
            const tag = buildDiscordTag(unixSeconds, fmt.code as DiscordStyleCode);
            const preview = previewDiscordFormat(
              unixSeconds,
              fmt.code as DiscordStyleCode,
              timezone,
              nowMs ?? unixSeconds * 1000,
              clockFormat === '12h'
            );
            const isCopied = copiedKey === fmt.code;

            return (
              <div
                key={fmt.code}
                className="grid grid-cols-1 md:grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 items-center px-5 py-3.5 hover:bg-muted/30 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{fmt.label}</p>
                  <p className="text-xs text-muted-foreground">{fmt.description}</p>
                </div>

                <code className="w-fit rounded border border-border bg-muted/50 px-2.5 py-1 font-mono text-xs tabular-nums text-foreground">
                  {tag}
                </code>

                <span className="font-mono text-sm tabular-nums text-foreground md:text-right">
                  {preview}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopy(tag, fmt.code, `${fmt.label} tag`)}
                  className="inline-flex w-fit items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Discord Message Composer Preview + Announcement Builder */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Live Discord message preview &amp; composer
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              See exactly how your formatted announcement renders inside a Discord dark channel before posting.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mentionEveryone}
                onChange={(e) => setMentionEveryone(e.target.checked)}
                className="rounded border-border"
              />
              @everyone ping
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeLiveLink}
                onChange={(e) => setIncludeLiveLink(e.target.checked)}
                className="rounded border-border"
              />
              Include countdown link
            </label>
          </div>
        </div>

        <input
          type="text"
          value={announcementTitle}
          onChange={(e) => setAnnouncementTitle(e.target.value)}
          placeholder="Event title (e.g. Friday Raid Night)"
          aria-label="Event announcement title"
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
        />

        {/* Realistic Discord Dark Bubble */}
        <div className="border border-neutral-800 bg-[#313338] p-4 text-[#dbdee1] space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center font-mono text-xs font-bold text-white">
              TP
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-white">Announcements</span>
                <span className="bg-[#5865f2] px-1 py-0.5 text-[9px] font-bold uppercase text-white rounded">
                  APP
                </span>
                <span className="text-[11px] text-[#949ba4]">Today</span>
              </div>
            </div>
          </div>
          <div className="pl-10 space-y-1 text-sm leading-relaxed">
            {mentionEveryone && (
              <span className="inline-block rounded bg-[#5865f2]/30 px-1 text-[#c9cdfb] font-medium">
                @everyone
              </span>
            )}
            <p className="font-bold text-white">
              {announcementTitle.trim() || 'Live Stream Starts Soon'}
            </p>
            <p>
              Starts{' '}
              <span className="rounded bg-[#404249] px-1.5 py-0.5 font-mono text-xs text-white">
                {previewFull}
              </span>{' '}
              (
              <span className="rounded bg-[#404249] px-1.5 py-0.5 font-mono text-xs text-white">
                {previewRelative}
              </span>
              )
            </p>
            {includeLiveLink && (
              <p className="text-xs text-[#00a8fc] underline">
                timepilots.netlify.app/tools/creator-drop-planner
              </p>
            )}
          </div>
        </div>

        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground tabular-nums tp-scrollbar">
          {announcement}
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Save Template inline */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Template name..."
              className="h-9 w-44 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            />
            <button
              type="button"
              onClick={handleSaveTemplate}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-accent"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Save template
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleCopy(announcement, 'announcement', 'announcement block')}
            className="inline-flex items-center gap-2 rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background transition-colors hover:bg-foreground/90"
          >
            {copiedKey === 'announcement' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied block
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy announcement block
              </>
            )}
          </button>
        </div>

        {templates.length > 0 && (
          <div className="border-t border-border pt-3 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Saved local templates ({templates.length}/5)
            </p>
            <div className="flex flex-wrap gap-2">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="inline-flex items-center border border-border bg-muted/40 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="px-2.5 py-1.5 font-medium text-foreground hover:bg-accent"
                  >
                    {tpl.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTemplates(deleteTemplate(tpl.id, 'discord'))}
                    aria-label={`Delete ${tpl.name}`}
                    className="border-l border-border px-2 py-1.5 text-muted-foreground hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bulk Event Series Generator */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Bulk event series generator
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Generate 2–8 recurring Discord event tags in one paste-ready block.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={seriesInterval}
              onChange={(e) => setSeriesInterval(e.target.value as SeriesInterval)}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
            </select>
            <select
              value={seriesCount}
              onChange={(e) => setSeriesCount(Number(e.target.value))}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs font-mono text-foreground"
            >
              {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} events
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleCopy(bulkMarkdown, 'series', 'series markdown')}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-foreground px-3.5 text-xs font-semibold text-background hover:bg-foreground/90"
            >
              {copiedKey === 'series' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              Copy series
            </button>
          </div>
        </div>

        <div className="divide-y divide-border rounded-md border border-border overflow-hidden text-xs">
          {bulkSeries.map((item) => (
            <div
              key={item.idx}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 bg-background/60"
            >
              <span className="font-medium text-foreground">
                #{item.idx} · {item.preview}
              </span>
              <code className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {buildDiscordTag(item.unix, 'F')} ({buildDiscordTag(item.unix, 'R')})
              </code>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
