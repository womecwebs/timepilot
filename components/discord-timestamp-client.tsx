'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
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

export function DiscordTimestampClient() {
  const [timezone, setTimezone] = useState('UTC');
  const [dateStr, setDateStr] = useState('2026-12-28');
  const [timeStr, setTimeStr] = useState('18:00');
  const [unixRaw, setUnixRaw] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('Live Stream Starts Soon');
  const [includeLiveLink, setIncludeLiveLink] = useState(true);
  const [clockFormat, setClockFormat] = useState<ClockFormat>('24h');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const prefs = localStorageAdapter.getPreferences();
    setClockFormat(prefs.clockFormat);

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

  const announcement = useMemo(
    () => buildDiscordAnnouncement(announcementTitle, unixSeconds, includeLiveLink),
    [announcementTitle, unixSeconds, includeLiveLink]
  );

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
          <div className="flex items-center gap-2">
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
          </div>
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

      {/* Ready-to-Paste Announcement Block */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Announcement block builder
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Combine full date/time and ticking countdown in one ready-to-paste Discord message.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={includeLiveLink}
              onChange={(e) => setIncludeLiveLink(e.target.checked)}
              className="rounded border-border"
            />
            Include live countdown link
          </label>
        </div>

        <input
          type="text"
          value={announcementTitle}
          onChange={(e) => setAnnouncementTitle(e.target.value)}
          placeholder="Event title (e.g. Friday Raid Night)"
          aria-label="Event announcement title"
          className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
        />

        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground tabular-nums">
          {announcement}
        </pre>

        <div className="flex justify-end">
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
      </section>
    </div>
  );
}
