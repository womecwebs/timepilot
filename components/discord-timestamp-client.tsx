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
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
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
type DiscordTab = 'tags' | 'composer' | 'series';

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
  const [activeTab, setActiveTab] = useState<DiscordTab>('tags');

  const [seriesInterval, setSeriesInterval] = useState<SeriesInterval>('weekly');
  const [seriesCount, setSeriesCount] = useState<number>(4);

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
    const parts = getDatePartsInZone(new Date(), timezone);
    setDateStr(parts.dateStr);
    setTimeStr(parts.timeStr);
    setUnixRaw('');
  };

  return (
    <CockpitFrame>
      <CockpitHeader
        title="Discord Timestamp Generator"
        meta={
          <span className="font-mono tabular-nums">
            Unix {unixSeconds} · {timezone}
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
            <button type="button" onClick={resetToNow} className={COCKPIT_BTN_GHOST}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Now
            </button>
            <button
              type="button"
              onClick={() => handleCopy(String(unixSeconds), 'unix', 'Unix timestamp')}
              className={COCKPIT_BTN_PRIMARY}
            >
              {copiedKey === 'unix' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Unix
            </button>
            <SaveToDashboardLink href="/dashboard/discord" label="Dashboard" />
          </>
        }
      />

      {/* Quick Jump Strip + View Tabs */}
      <CockpitSubBar>
        <div className="flex flex-wrap items-center gap-1.5">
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
              className={COCKPIT_CHIP_CLS}
            >
              {label}
            </button>
          ))}
        </div>

        <CockpitTabs<DiscordTab>
          items={[
            { id: 'tags', label: 'All 7 Tags', count: 7 },
            { id: 'composer', label: 'Message Composer', count: templates.length || undefined },
            { id: 'series', label: 'Bulk Series', count: seriesCount },
          ]}
          active={activeTab}
          onChange={setActiveTab}
          ariaLabel="Discord tool view"
        />
      </CockpitSubBar>

      {/* Compact Control Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[150px_124px_minmax(0,1fr)_180px] gap-3 border-b border-white/10 bg-neutral-950 p-4">
        <div>
          <CockpitFieldLabel htmlFor="dc-date">Date</CockpitFieldLabel>
          <input
            id="dc-date"
            type="date"
            value={dateStr}
            onChange={(e) => {
              setUnixRaw('');
              setDateStr(e.target.value);
            }}
            className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
          />
        </div>
        <div>
          <CockpitFieldLabel htmlFor="dc-time">Time</CockpitFieldLabel>
          <input
            id="dc-time"
            type="time"
            value={timeStr}
            onChange={(e) => {
              setUnixRaw('');
              setTimeStr(e.target.value);
            }}
            className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
          />
        </div>
        <div>
          <CockpitFieldLabel htmlFor="dc-tz">Timezone (IANA)</CockpitFieldLabel>
          <select
            id="dc-tz"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className={COCKPIT_SELECT_CLS}
          >
            {timezoneOptions.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
        <div>
          <CockpitFieldLabel htmlFor="dc-unix">Reverse Unix</CockpitFieldLabel>
          <input
            id="dc-unix"
            type="text"
            inputMode="numeric"
            value={unixRaw}
            onChange={(e) => handleUnixChange(e.target.value)}
            placeholder={String(unixSeconds)}
            className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums ${
              unixInvalid ? 'border-rose-500' : ''
            }`}
          />
        </div>
      </div>

      {/* Tabbed Workspace */}
      {activeTab === 'tags' && (
        <div className="divide-y divide-white/10">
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
                className="grid grid-cols-1 md:grid-cols-[160px_170px_minmax(0,1fr)_auto] gap-2.5 items-center px-4 py-2.5 transition-colors hover:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{fmt.label}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{fmt.description}</p>
                </div>
                <code className="w-fit border border-white/10 bg-neutral-900 px-2 py-1 font-mono text-[11px] tabular-nums text-neutral-200">
                  {tag}
                </code>
                <span className="font-mono text-xs tabular-nums text-white md:text-right truncate">
                  {preview}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(tag, fmt.code, `${fmt.label} tag`)}
                  className={isCopied ? COCKPIT_BTN_PRIMARY : COCKPIT_BTN_GHOST}
                >
                  {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {isCopied ? 'Copied' : 'Copy'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'composer' && (
        <div className="p-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <CockpitFieldLabel htmlFor="dc-title">Event title</CockpitFieldLabel>
              <input
                id="dc-title"
                type="text"
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                placeholder="Friday Raid Night"
                className={COCKPIT_INPUT_CLS}
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mentionEveryone}
                  onChange={(e) => setMentionEveryone(e.target.checked)}
                  className="accent-white"
                />
                @everyone ping
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLiveLink}
                  onChange={(e) => setIncludeLiveLink(e.target.checked)}
                  className="accent-white"
                />
                Countdown link
              </label>
            </div>

            <pre className="overflow-x-auto whitespace-pre-wrap break-words border border-white/10 bg-neutral-900 p-3 font-mono text-xs leading-relaxed text-neutral-200 tabular-nums tp-scrollbar">
              {announcement}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Template name..."
                className={`${COCKPIT_INPUT_CLS} flex-1 min-w-[140px]`}
              />
              <button type="button" onClick={handleSaveTemplate} className={COCKPIT_BTN_GHOST}>
                <Bookmark className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={() => handleCopy(announcement, 'announcement', 'announcement block')}
                className={COCKPIT_BTN_PRIMARY}
              >
                {copiedKey === 'announcement' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                Copy Block
              </button>
            </div>

            {templates.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                {templates.map((tpl) => (
                  <div key={tpl.id} className="inline-flex items-center border border-white/15 bg-neutral-900 text-[11px]">
                    <button
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="px-2.5 py-1 text-neutral-200 hover:bg-white/10 hover:text-white"
                    >
                      {tpl.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTemplates(deleteTemplate(tpl.id, 'discord'))}
                      aria-label={`Delete ${tpl.name}`}
                      className="border-l border-white/15 px-1.5 py-1 text-neutral-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dark Discord Channel Preview */}
          <div className="border border-white/10 bg-[#313338] p-4 text-[#dbdee1] space-y-2 h-fit">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center font-mono text-xs font-bold text-white">
                TP
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-white">Announcements</span>
                <span className="bg-[#5865f2] px-1 py-0.5 text-[9px] font-bold uppercase text-white">
                  APP
                </span>
                <span className="text-[11px] text-[#949ba4]">Today</span>
              </div>
            </div>
            <div className="pl-10 space-y-1.5 text-sm leading-relaxed">
              {mentionEveryone && (
                <span className="inline-block bg-[#5865f2]/30 px-1 text-[#c9cdfb] font-medium">
                  @everyone
                </span>
              )}
              <p className="font-bold text-white">
                {announcementTitle.trim() || 'Live Stream Starts Soon'}
              </p>
              <p>
                Starts{' '}
                <span className="bg-[#404249] px-1.5 py-0.5 font-mono text-xs text-white">
                  {previewFull}
                </span>{' '}
                (
                <span className="bg-[#404249] px-1.5 py-0.5 font-mono text-xs text-white">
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
        </div>
      )}

      {activeTab === 'series' && (
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={seriesInterval}
                onChange={(e) => setSeriesInterval(e.target.value as SeriesInterval)}
                className={`${COCKPIT_SELECT_CLS} w-32`}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
              </select>
              <select
                value={seriesCount}
                onChange={(e) => setSeriesCount(Number(e.target.value))}
                className={`${COCKPIT_SELECT_CLS} w-28 font-mono`}
              >
                {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} events
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bulkMarkdown, 'series', 'series markdown')}
              className={COCKPIT_BTN_PRIMARY}
            >
              {copiedKey === 'series' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Series Markdown
            </button>
          </div>

          <div className="divide-y divide-white/10 border border-white/10">
            {bulkSeries.map((item) => (
              <div
                key={item.idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-3.5 py-2 text-xs hover:bg-white/5"
              >
                <span className="font-medium text-white">
                  #{item.idx} · {item.preview}
                </span>
                <code className="font-mono text-[11px] text-neutral-400 tabular-nums">
                  {buildDiscordTag(item.unix, 'F')} ({buildDiscordTag(item.unix, 'R')})
                </code>
              </div>
            ))}
          </div>
        </div>
      )}

      <CockpitFooterBar
        left={
          unixInvalid ? (
            <span className="text-rose-400">Enter a valid Unix timestamp in seconds or milliseconds.</span>
          ) : (
            <span>Tags auto-convert to every Discord viewer’s local timezone.</span>
          )
        }
        right={
          <button
            type="button"
            onClick={() => handleCopy(buildDiscordTag(unixSeconds, 'F'), 'quick-F', 'Full tag')}
            className={COCKPIT_BTN_GHOST}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy &lt;t:{unixSeconds}:F&gt;
          </button>
        }
      />
    </CockpitFrame>
  );
}
