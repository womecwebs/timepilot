'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarPlus,
  Code2,
  Download,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { City, cities } from '@/lib/timezone-data';
import { countryInfo } from '@/lib/country-info';
import { CitySearch } from '@/components/city-search';
import { TimeScrubberBar } from '@/components/time-scrubber-bar';
import { SnippetExporter } from '@/components/snippet-exporter';
import {
  candidateInstant,
  detectDstDriftWarning,
  formatClockTime,
  getCityDayDelta,
  MeetingCandidate,
  scoreMeetingTimes,
} from '@/lib/scheduling-engine';
import { localStorageAdapter } from '@/lib/storage/local-adapter';
import type { ClockFormat, SnippetFormat } from '@/lib/storage/types';
import { SITE_URL } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';

export function SchedulingWorkbench({
  purpose = 'meeting',
  compact = false,
}: {
  purpose?: string;
  compact?: boolean;
}) {
  const [participants, setParticipants] = useState<City[]>([cities[0], cities[1]]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [duration, setDuration] = useState(60);
  const [meetingTitle, setMeetingTitle] = useState('Global sync');
  const [clockFormat, setClockFormat] = useState<ClockFormat>('24h');
  const [snippetFormat, setSnippetFormat] = useState<SnippetFormat>('slack');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(26); // 13:00 UTC initial fallback

  // Hydrate persisted clock/snippet preferences & URL params on client
  useEffect(() => {
    const prefs = localStorageAdapter.getPreferences();
    setClockFormat(prefs.clockFormat);
    setSnippetFormat(prefs.preferredSnippetFormat);

    const query = new URLSearchParams(window.location.search);
    const slugs = (query.get('cities') || '').split(',').filter(Boolean);
    const restored = slugs
      .map((slug) => cities.find((city) => city.citySlug === slug))
      .filter((item): item is City => Boolean(item));
    if (restored.length >= 2) {
      setParticipants(restored.slice(0, 8));
    }
    const queryDate = query.get('date') || '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(queryDate)) {
      setDate(queryDate);
    }
    const minutes = Number(query.get('duration'));
    if ([30, 60, 90, 120].includes(minutes)) {
      setDuration(minutes);
    }
  }, []);

  const parsedDate = useMemo(() => new Date(`${date}T12:00:00Z`), [date]);

  const ranked = useMemo(
    () => scoreMeetingTimes(participants, parsedDate, duration),
    [participants, parsedDate, duration]
  );

  // Jump cursor to the top-ranked slot whenever participants/date/duration changes
  useEffect(() => {
    if (ranked[0]) {
      setSelectedSlotIndex(ranked[0].utcHour * 2 + (ranked[0].utcMinute >= 30 ? 1 : 0));
    }
  }, [ranked]);

  const selectedUtcHour = Math.floor(selectedSlotIndex / 2);
  const selectedUtcMinute = (selectedSlotIndex % 2) * 30;

  const selected: MeetingCandidate | null = useMemo(() => {
    return (
      ranked.find(
        (item) => item.utcHour === selectedUtcHour && item.utcMinute === selectedUtcMinute
      ) ||
      ranked[0] ||
      null
    );
  }, [ranked, selectedUtcHour, selectedUtcMinute]);

  const dstAlert = useMemo(
    () => detectDstDriftWarning(participants, parsedDate),
    [participants, parsedDate]
  );

  const selectedInstant = useMemo(() => {
    if (!selected) return new Date(`${date}T12:00:00Z`);
    return candidateInstant(date, selected);
  }, [date, selected]);

  const [holidayMatches, setHolidayMatches] = useState<string[]>([]);

  useEffect(() => {
    const year = date.slice(0, 4);
    if (!/^\d{4}$/.test(year)) return;
    let cancelled = false;
    const uniqueCountries = Array.from(
      new Set(
        participants
          .map((p) => {
            const code = countryInfo[p.country]?.code;
            return code ? { name: p.country, code } : null;
          })
          .filter((item): item is { name: string; code: string } => Boolean(item))
      )
    );

    Promise.all(
      uniqueCountries.map(async (c) => {
        try {
          const res = await fetch(`/api/holidays?country=${c.code}&year=${year}`);
          if (!res.ok) return null;
          const items = (await res.json()) as Array<{ date: string; name: string }>;
          const hit = Array.isArray(items) ? items.find((h) => h.date === date) : undefined;
          return hit ? `${c.name}: ${hit.name}` : null;
        } catch {
          return null;
        }
      })
    ).then((hits) => {
      if (cancelled) return;
      setHolidayMatches(hits.filter((h): h is string => Boolean(h)));
    });

    return () => {
      cancelled = true;
    };
  }, [date, participants]);

  const toggleClockFormat = (next: ClockFormat) => {
    setClockFormat(next);
    localStorageAdapter.savePreferences({ clockFormat: next });
    trackEvent('clock_format_toggle', { format: next, purpose });
  };

  const handleSnippetFormatChange = (next: SnippetFormat) => {
    setSnippetFormat(next);
    localStorageAdapter.savePreferences({ preferredSnippetFormat: next });
  };

  const handleScrub = (slotIndex: number, source: 'drag' | 'click' | 'keyboard') => {
    setSelectedSlotIndex(slotIndex);
    if (source !== 'drag') {
      trackEvent('scrubber_drag', { source, purpose, participants: participants.length });
    }
  };

  const addCity = (city: City) => {
    setParticipants((current) => {
      if (current.some((item) => item.id === city.id)) {
        toast.info(`${city.name} is already added.`);
        return current;
      }
      if (current.length >= 8) {
        toast.warning('You can compare up to 8 participant cities.');
        return current;
      }
      return [...current, city];
    });
  };

  const removeCity = (id: string) => {
    setParticipants((current) => (current.length > 2 ? current.filter((c) => c.id !== id) : current));
  };

  const buildShareUrl = () => {
    const q = new URLSearchParams({
      cities: participants.map((city) => city.citySlug).join(','),
      date,
      duration: String(duration),
    });
    const origin = typeof window === 'undefined' ? SITE_URL : window.location.origin;
    const pathname = typeof window === 'undefined' ? '/tools/meeting-time-calculator' : window.location.pathname;
    return `${origin}${pathname}?${q}`;
  };

  const handleShare = async () => {
    const url = buildShareUrl();
    window.history.replaceState(null, '', url);
    try {
      if (navigator.share) {
        await navigator.share({ title: meetingTitle || 'TimePilot meeting plan', url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Share link copied to clipboard.');
      }
      trackEvent('scheduler_share', { purpose, participants: participants.length });
    } catch {
      // User dismissed share sheet cleanly.
    }
  };

  const calendarUrl = () => {
    if (!selected) return '#';
    const start = candidateInstant(date, selected);
    const end = new Date(start.getTime() + duration * 60_000);
    const formatStamp = (value: Date) =>
      value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      meetingTitle || 'Global meeting'
    )}&dates=${formatStamp(start)}/${formatStamp(end)}&details=${encodeURIComponent(
      `Planned with TimePilot. ${selected.explanation}`
    )}`;
  };

  const outlookUrl = () => {
    if (!selected) return '#';
    const start = candidateInstant(date, selected);
    const end = new Date(start.getTime() + duration * 60_000);
    return `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(
      meetingTitle || 'Global meeting'
    )}&startdt=${encodeURIComponent(start.toISOString())}&enddt=${encodeURIComponent(
      end.toISOString()
    )}&body=${encodeURIComponent(`Planned with TimePilot. ${selected.explanation}`)}`;
  };

  const downloadIcs = () => {
    if (!selected) return;
    const start = candidateInstant(date, selected);
    const end = new Date(start.getTime() + duration * 60_000);
    const stamp = (value: Date) => value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TimePilot//Scheduler//EN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@timepilot`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${(meetingTitle || 'Global meeting').replace(/[\r\n]/g, ' ')}`,
      `DESCRIPTION:${selected.explanation}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    link.href = objectUrl;
    link.download = 'timepilot-meeting.ics';
    link.click();
    URL.revokeObjectURL(objectUrl);
    toast.success('Downloaded calendar invite (.ics)');
    trackEvent('scheduler_ics', { purpose });
  };

  const copyEmbed = async () => {
    const origin = typeof window === 'undefined' ? SITE_URL : window.location.origin;
    const embedCode = `<iframe src="${origin}/embed/scheduler?cities=${participants
      .map((city) => city.citySlug)
      .join(',')}" width="100%" height="520" loading="lazy" title="TimePilot meeting scheduler"></iframe>`;
    try {
      await navigator.clipboard.writeText(embedCode);
      toast.success('Embed iframe copied to clipboard.');
    } catch {
      toast.error('Clipboard access was blocked.');
    }
  };

  const refCity = participants[0];

  return (
    <div className="space-y-6">
      {/* Control Strip */}
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Interactive 24-hour time scrubber
            </h2>
          </div>

          <div
            role="group"
            aria-label="Clock format"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background p-1"
          >
            {(['12h', '24h'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => toggleClockFormat(mode)}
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_160px_130px] gap-4 items-end">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Add participant city
            </label>
            <CitySearch
              placeholder="Search a city to add..."
              redirectOnClick={false}
              onSelect={addCity}
            />
          </div>
          <div>
            <label
              htmlFor="meeting-title"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Meeting title
            </label>
            <input
              id="meeting-title"
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="Global sync"
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"
            />
          </div>
          <div>
            <label
              htmlFor="scheduler-date"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Date
            </label>
            <input
              id="scheduler-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"
            />
          </div>
          <div>
            <label
              htmlFor="scheduler-duration"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Duration
            </label>
            <select
              id="scheduler-duration"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/50"
            >
              {[30, 60, 90, 120].map((value) => (
                <option key={value} value={value}>
                  {value} min
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Participant removable chips */}
        <div className="flex flex-wrap items-center gap-2" aria-label="Selected participants">
          {participants.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => removeCity(city.id)}
              disabled={participants.length <= 2}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/40 disabled:cursor-default disabled:opacity-80"
              aria-label={participants.length > 2 ? `Remove ${city.name}` : city.name}
            >
              <span>{city.name}</span>
              {participants.length > 2 && (
                <X className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        {/* DST Mismatch Alert Banner (only shown when active or within 21 days) */}
        {dstAlert.hasWarning && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs sm:text-sm text-foreground"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              <strong className="font-semibold">
                {dstAlert.isActiveMismatch ? 'DST mismatch active: ' : 'Upcoming DST change: '}
              </strong>
              {dstAlert.summary}
            </p>
          </div>
        )}

        {/* Public Holiday Warning (async check, renders when match found) */}
        {holidayMatches.length > 0 && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs sm:text-sm text-foreground"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              <strong className="font-semibold">Public holiday notice: </strong>
              {holidayMatches.join(' · ')}. Confirm attendance before finalizing this date.
            </p>
          </div>
        )}

        {/* Interactive 24-Hour Time Scrubber */}
        <div className="pt-2">
          <TimeScrubberBar
            cities={participants}
            dateStr={date}
            durationMinutes={duration}
            selectedSlotIndex={selectedSlotIndex}
            clockFormat={clockFormat}
            onSelectSlot={handleScrub}
          />
        </div>
      </section>

      {/* Active Slot Summary & Exports */}
      {selected && (
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Selected window ·{' '}
                <span className="font-mono tabular-nums">
                  {String(selected.utcHour).padStart(2, '0')}:
                  {String(selected.utcMinute).padStart(2, '0')} UTC
                </span>
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{selected.explanation}</p>
            </div>
            <div className="text-sm font-mono tabular-nums text-foreground">
              <span className="font-bold">{selected.score}/100</span>
              <span className="mx-1.5 text-muted-foreground">·</span>
              <span className="text-muted-foreground">{selected.quality}</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {selected.localTimes.map((item, idx) => {
              const city = participants[idx];
              const delta =
                refCity && city
                  ? getCityDayDelta(selectedInstant, refCity.timezone, city.timezone)
                  : 0;
              const surfaceClass =
                item.band === 'business'
                  ? 'border-emerald-500/30 bg-emerald-500/10'
                  : item.band === 'awake'
                  ? 'border-amber-500/30 bg-amber-500/10'
                  : 'border-border bg-muted/40';
              return (
                <div key={item.city} className={`rounded-lg border p-4 ${surfaceClass}`}>
                  <div className="text-xs font-medium text-muted-foreground flex items-center justify-between gap-2">
                    <span className="truncate text-foreground font-semibold">{item.city}</span>
                    <span className="capitalize whitespace-nowrap">{item.band}</span>
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-foreground">
                    {formatClockTime(item.hour, item.minute, clockFormat)}
                  </div>
                  {delta !== 0 && (
                    <div className="mt-1 text-[11px] font-medium text-muted-foreground">
                      {delta === 1 ? 'Next day (+1)' : 'Previous day (-1)'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 1-Click Snippet Exporter */}
          <SnippetExporter
            payload={{
              title: meetingTitle || 'Proposed sync',
              dateStr: date,
              durationMinutes: duration,
              startInstant: selectedInstant,
              cities: participants,
              clockFormat,
              dstAlert,
              shareUrl: typeof window !== 'undefined' ? buildShareUrl() : undefined,
            }}
            defaultFormat={snippetFormat}
            onFormatChange={handleSnippetFormatChange}
          />

          {/* Calendar & Share Actions */}
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <a href={calendarUrl()} target="_blank" rel="noopener noreferrer">
                <CalendarPlus className="mr-2 h-4 w-4" aria-hidden="true" />
                Google Calendar
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={outlookUrl()} target="_blank" rel="noopener noreferrer">
                Outlook Calendar
              </a>
            </Button>
            <Button variant="outline" size="sm" onClick={downloadIcs}>
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              Download .ics
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
              Share URL
            </Button>
            <Button variant="outline" size="sm" onClick={copyEmbed}>
              <Code2 className="mr-2 h-4 w-4" aria-hidden="true" />
              Copy embed
            </Button>
          </div>
        </section>
      )}

      {/* Ranked Alternatives */}
      {!compact && (
        <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Top sleep-friendly alternatives
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ranked.slice(0, 9).map((item) => {
              const slotIdx = item.utcHour * 2 + (item.utcMinute >= 30 ? 1 : 0);
              const isSelected = slotIdx === selectedSlotIndex;
              return (
                <button
                  key={`${item.utcHour}-${item.utcMinute}`}
                  type="button"
                  onClick={() => handleScrub(slotIdx, 'click')}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-foreground bg-muted/60'
                      : 'border-border bg-background hover:border-foreground/40'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 font-mono text-sm tabular-nums">
                    <strong className="text-foreground">
                      {String(item.utcHour).padStart(2, '0')}:
                      {String(item.utcMinute).padStart(2, '0')} UTC
                    </strong>
                    <span className="text-xs text-muted-foreground">
                      {item.score}/100 · {item.quality}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.explanation}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        Quality scores combine stored business hours, sleep protection, meeting duration, and
        fairness across local times. Confirm individual availability and{' '}
        <Link href="/tools/world-holiday-calendar" className="underline underline-offset-4 hover:text-foreground">
          public holidays
        </Link>{' '}
        before sending invitations.
      </p>
    </div>
  );
}
