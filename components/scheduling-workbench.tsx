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
import { trackEvent } from '@/lib/analytics';
import {
  COCKPIT_BTN_GHOST,
  COCKPIT_BTN_PRIMARY,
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

type WorkbenchTab = 'scrubber' | 'export' | 'alternatives';

export function SchedulingWorkbench({
  purpose = 'meeting',
  compact = false,
  embedded = false,
}: {
  purpose?: string;
  compact?: boolean;
  embedded?: boolean;
}) {
  const [participants, setParticipants] = useState<City[]>([cities[0], cities[1]]);
  const [date, setDate] = useState('2026-06-15');
  const [duration, setDuration] = useState(60);
  const [meetingTitle, setMeetingTitle] = useState('Global sync');
  const [clockFormat, setClockFormat] = useState<ClockFormat>('24h');
  const [snippetFormat, setSnippetFormat] = useState<SnippetFormat>('slack');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(26);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('scrubber');
  const [holidayMatches, setHolidayMatches] = useState<string[]>([]);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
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

  useEffect(() => {
    const year = date.slice(0, 4);
    if (!/^\d{4}$/.test(year)) return;
    let cancelled = false;
    const uniqueCountries = Array.from(
      new Set(
        participants
          .map((p) => {
            const code = countryInfo[p.country]?.code;
            return code ? `${p.country}::${code}` : null;
          })
          .filter((item): item is string => Boolean(item))
      )
    ).map((entry) => {
      const [name, code] = entry.split('::');
      return { name, code };
    });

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
      // Dismissed share sheet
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
  const tabs: Array<{ id: WorkbenchTab; label: string; count?: number }> = compact
    ? [
        { id: 'scrubber', label: '24h Scrubber' },
        { id: 'export', label: 'Message & Calendar' },
      ]
    : [
        { id: 'scrubber', label: '24h Scrubber' },
        { id: 'export', label: 'Message & Calendar' },
        { id: 'alternatives', label: 'Alternatives', count: Math.min(9, ranked.length) },
      ];

  const body = (
    <>
      {!embedded && (
        <CockpitHeader
          title={
            <>
              <Users className="h-4 w-4 text-neutral-400" aria-hidden="true" />
              <span>24-hour time scrubber</span>
            </>
          }
          meta={
            selected ? (
              <span className="font-mono tabular-nums">
                {String(selected.utcHour).padStart(2, '0')}:{String(selected.utcMinute).padStart(2, '0')} UTC · {selected.score}/100 · {selected.quality}
              </span>
            ) : undefined
          }
          actions={
            <>
              <CockpitTabs
                items={tabs}
                active={activeTab}
                onChange={setActiveTab}
                ariaLabel="Scheduler view"
              />
              <CockpitFormatToggle value={clockFormat} onChange={toggleClockFormat} />
            </>
          }
        />
      )}

      {embedded && (
        <CockpitSubBar>
          <CockpitTabs
            items={tabs}
            active={activeTab}
            onChange={setActiveTab}
            ariaLabel="Scheduler view"
          />
          <CockpitFormatToggle value={clockFormat} onChange={toggleClockFormat} />
        </CockpitSubBar>
      )}

      {/* Compact Control Row */}
      <div className="border-b border-white/10 bg-neutral-950 p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_144px_112px] gap-3 items-end">
          <div>
            <CockpitFieldLabel>Add city</CockpitFieldLabel>
            <CitySearch
              placeholder="Search city..."
              redirectOnClick={false}
              onSelect={addCity}
            />
          </div>
          <div>
            <CockpitFieldLabel htmlFor={`meeting-title-${purpose}`}>Meeting title</CockpitFieldLabel>
            <input
              id={`meeting-title-${purpose}`}
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="Global sync"
              className={COCKPIT_INPUT_CLS}
            />
          </div>
          <div>
            <CockpitFieldLabel htmlFor={`scheduler-date-${purpose}`}>Date</CockpitFieldLabel>
            <input
              id={`scheduler-date-${purpose}`}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <CockpitFieldLabel htmlFor={`scheduler-duration-${purpose}`}>Duration</CockpitFieldLabel>
            <select
              id={`scheduler-duration-${purpose}`}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className={COCKPIT_SELECT_CLS}
            >
              {[30, 60, 90, 120].map((value) => (
                <option key={value} value={value}>
                  {value} min
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Selected participants">
          {participants.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => removeCity(city.id)}
              disabled={participants.length <= 2}
              className="inline-flex h-7 items-center gap-1.5 rounded-none border border-white/15 bg-neutral-900 px-2.5 text-[11px] font-medium text-neutral-200 transition-colors hover:border-white/40 hover:text-white disabled:cursor-default disabled:opacity-75"
              aria-label={participants.length > 2 ? `Remove ${city.name}` : city.name}
            >
              <span>{city.name}</span>
              {participants.length > 2 && (
                <X className="h-3 w-3 text-neutral-500" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        {(dstAlert.hasWarning || holidayMatches.length > 0) && (
          <div className="space-y-1.5">
            {dstAlert.hasWarning && (
              <div
                role="status"
                className="flex items-start gap-2 border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">
                    {dstAlert.isActiveMismatch ? 'DST mismatch: ' : 'Upcoming DST shift: '}
                  </strong>
                  {dstAlert.summary}
                </span>
              </div>
            )}
            {holidayMatches.length > 0 && (
              <div
                role="status"
                className="flex items-start gap-2 border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Holiday notice: </strong>
                  {holidayMatches.join(' · ')}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Tab Content */}
      <div className="p-4">
        {activeTab === 'scrubber' && (
          <div className="space-y-4">
            <TimeScrubberBar
              cities={participants}
              dateStr={date}
              durationMinutes={duration}
              selectedSlotIndex={selectedSlotIndex}
              clockFormat={clockFormat}
              onSelectSlot={handleScrub}
            />

            {selected && (
              <div className="border-t border-white/10 pt-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 border border-white/10">
                  {selected.localTimes.map((item, idx) => {
                    const city = participants[idx];
                    const delta =
                      refCity && city
                        ? getCityDayDelta(selectedInstant, refCity.timezone, city.timezone)
                        : 0;
                    const dotColor =
                      item.band === 'business'
                        ? 'text-emerald-400'
                        : item.band === 'awake'
                        ? 'text-amber-400'
                        : 'text-neutral-500';
                    return (
                      <div key={item.city} className="bg-neutral-950 px-3 py-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate font-medium text-neutral-300">{item.city}</span>
                          <span className={`capitalize whitespace-nowrap ${dotColor}`}>
                            {item.band}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                          {formatClockTime(item.hour, item.minute, clockFormat)}
                        </div>
                        {delta !== 0 && (
                          <div className="text-[10px] font-mono text-neutral-500">
                            {delta === 1 ? 'Next day (+1)' : 'Prev day (-1)'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'export' && selected && (
          <div className="space-y-4">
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
            <div className="flex flex-wrap gap-2">
              <a
                href={calendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={COCKPIT_BTN_PRIMARY}
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Google Calendar
              </a>
              <a
                href={outlookUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={COCKPIT_BTN_GHOST}
              >
                Outlook Calendar
              </a>
              <button type="button" onClick={downloadIcs} className={COCKPIT_BTN_GHOST}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                .ics Invite
              </button>
              <button type="button" onClick={copyEmbed} className={COCKPIT_BTN_GHOST}>
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Embed
              </button>
            </div>
          </div>
        )}

        {activeTab === 'alternatives' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {ranked.slice(0, 9).map((item) => {
              const slotIdx = item.utcHour * 2 + (item.utcMinute >= 30 ? 1 : 0);
              const isSelected = slotIdx === selectedSlotIndex;
              return (
                <button
                  key={`${item.utcHour}-${item.utcMinute}`}
                  type="button"
                  onClick={() => {
                    handleScrub(slotIdx, 'click');
                    setActiveTab('scrubber');
                  }}
                  className={`p-3 text-left transition-colors ${
                    isSelected
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-950 hover:bg-neutral-900/70'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
                    <strong className={isSelected ? 'text-white' : 'text-neutral-200'}>
                      {String(item.utcHour).padStart(2, '0')}:
                      {String(item.utcMinute).padStart(2, '0')} UTC
                    </strong>
                    <span className="text-[11px] text-neutral-400">
                      {item.score}/100 · {item.quality}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-400 line-clamp-2">
                    {item.explanation}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <CockpitFooterBar
        left={
          <span>
            Scores weigh business hours, sleep protection & fairness. Check{' '}
            <Link href="/tools/world-holiday-calendar" className="text-neutral-200 underline underline-offset-4 hover:text-white">
              holidays
            </Link>
            .
          </span>
        }
        right={
          <>
            <button type="button" onClick={downloadIcs} className={COCKPIT_BTN_GHOST}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              .ics
            </button>
            <button type="button" onClick={handleShare} className={COCKPIT_BTN_PRIMARY}>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share Link
            </button>
          </>
        }
      />
    </>
  );

  if (embedded) return <div>{body}</div>;
  return <CockpitFrame>{body}</CockpitFrame>;
}
