'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { cities } from '@/lib/timezone-data';
import {
  decodePollHash,
  encodePollHash,
  localStorageAdapter,
  type MeetingPollRecord,
  type PollChoice,
} from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarPlus, Check, Copy, Download, Globe, Share2 } from 'lucide-react';
import { toast } from 'sonner';

function formatInTimezone(iso: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    })
      .format(new Date(iso))
      .replace(/\b(GMT|UTC)[+-]0\b/g, '$1');
  } catch {
    return iso;
  }
}

export function PollViewClient({ slug }: { slug: string }) {
  const [poll, setPoll] = useState<MeetingPollRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [viewerTz, setViewerTz] = useState('UTC');
  const [voterName, setVoterName] = useState('');
  const [choices, setChoices] = useState<Record<string, PollChoice>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      setViewerTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    } catch {
      setViewerTz('UTC');
    }

    let found: MeetingPollRecord | null = null;
    const hash = window.location.hash;
    if (hash.startsWith('#p=')) {
      found = decodePollHash(hash.slice(3));
    }

    const local = localStorageAdapter.getPoll(slug);
    if (local && found) {
      // Merge votes from hash + local cleanly by voterName
      const byName = new Map(found.votes.map((v) => [v.voterName.toLowerCase(), v]));
      local.votes.forEach((v) => byName.set(v.voterName.toLowerCase(), v));
      found = { ...local, votes: Array.from(byName.values()) };
    } else if (local) {
      found = local;
    }

    if (found) {
      setPoll(found);
      const initial: Record<string, PollChoice> = {};
      found.candidateSlots.forEach((s) => {
        initial[s] = 'yes';
      });
      setChoices(initial);
    }
    setLoaded(true);
  }, [slug]);

  const timezoneOptions = useMemo(() => {
    const set = new Set<string>(['UTC', viewerTz, ...cities.map((c) => c.timezone)]);
    return Array.from(set).sort();
  }, [viewerTz]);

  const rankedSlots = useMemo(() => {
    if (!poll) return [];
    return poll.candidateSlots
      .map((slot) => {
        let yes = 0;
        let maybe = 0;
        let no = 0;
        poll.votes.forEach((v) => {
          const c = v.choices[slot];
          if (c === 'yes') yes += 1;
          else if (c === 'maybe') maybe += 1;
          else if (c === 'no') no += 1;
        });
        return { slot, yes, maybe, no, score: yes * 2 + maybe };
      })
      .sort((a, b) => b.score - a.score);
  }, [poll]);

  const submitVote = () => {
    if (!poll) return;
    const cleanName = voterName.trim();
    if (!cleanName) {
      toast.error('Enter your name before submitting your vote.');
      return;
    }

    // Ensure poll exists locally so vote persists immediately
    localStorageAdapter.createPoll(poll);
    const updated = localStorageAdapter.submitPollVote(poll.slug, {
      voterName: cleanName,
      voterTimezone: viewerTz,
      choices,
    });
    if (!updated) return;

    setPoll(updated);
    setVoterName('');

    const hash = encodePollHash(updated);
    window.history.replaceState({}, '', `${window.location.pathname}#p=${hash}`);
    toast.success('Vote recorded! Share the updated URL to collect more votes.');
  };

  const copyUpdatedUrl = async () => {
    if (!poll) return;
    const hash = encodePollHash(poll);
    const url = `${window.location.origin}/poll/${poll.slug}#p=${hash}`;
    window.history.replaceState({}, '', url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Copied updated poll link (includes your votes).');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard access blocked.');
    }
  };

  const downloadWinningIcs = (slotIso: string) => {
    if (!poll) return;
    const start = new Date(slotIso);
    const end = new Date(start.getTime() + poll.durationMinutes * 60_000);
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TimePilot//Poll//EN',
      'BEGIN:VEVENT',
      `UID:timepilot-poll-${poll.slug}@timepilot`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${poll.title.replace(/[\r\n]/g, ' ')}`,
      `DESCRIPTION:${(poll.description || 'Confirmed from TimePilot meeting poll.').replace(/[\r\n]/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    const objectUrl = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.href = objectUrl;
    a.download = `timepilot-${poll.slug}.ics`;
    a.click();
    URL.revokeObjectURL(objectUrl);
    toast.success('Calendar invite (.ics) downloaded.');
  };

  const googleCalendarUrl = (slotIso: string) => {
    if (!poll) return '#';
    const start = new Date(slotIso);
    const end = new Date(start.getTime() + poll.durationMinutes * 60_000);
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      poll.title
    )}&dates=${stamp(start)}/${stamp(end)}&details=${encodeURIComponent(
      poll.description || 'Scheduled via TimePilot'
    )}`;
  };

  if (!loaded) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Loading meeting poll…
      </div>
    );
  }

  if (!poll) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Poll not found in this link</CardTitle>
          <CardDescription>
            This private poll relies on its full share URL (`#p=...`) or browser storage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/poll">Create a New Poll</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const winningSlot = rankedSlots[0]?.slot;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <CardTitle className="text-2xl">{poll.title}</CardTitle>
            <CardDescription className="mt-1">
              {poll.description || 'Select your availability below.'} · {poll.durationMinutes} min ·{' '}
              {poll.votes.length} {poll.votes.length === 1 ? 'response' : 'responses'}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={copyUpdatedUrl}>
            {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Share2 className="mr-1.5 h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Share Updated Poll'}
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Showing times in:</span>
            <select
              value={viewerTz}
              onChange={(e) => setViewerTz(e.target.value)}
              className="h-8 rounded border border-border bg-background px-2 font-mono text-xs"
            >
              {timezoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label htmlFor="voter-name" className="text-xs font-medium text-muted-foreground block">
              Your Name
            </label>
            <input
              id="voter-name"
              type="text"
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
              placeholder="e.g. Alex"
              className="h-10 w-full max-w-xs rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>

          <div className="divide-y divide-border rounded-lg border border-border overflow-hidden">
            {poll.candidateSlots.map((slot) => {
              const selected = choices[slot] || 'no';
              return (
                <div
                  key={slot}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card"
                >
                  <div>
                    <div className="font-semibold text-sm font-mono">
                      {formatInTimezone(slot, viewerTz)}
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono">
                      {slot.slice(0, 16).replace('T', ' ')} UTC
                    </div>
                  </div>
                  <div className="inline-flex gap-1.5">
                    {(['yes', 'maybe', 'no'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setChoices((prev) => ({ ...prev, [slot]: opt }))}
                        className={`rounded-md border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                          selected === opt
                            ? opt === 'yes'
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : opt === 'maybe'
                              ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'border-red-500 bg-red-500/20 text-red-700 dark:text-red-300'
                            : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={submitVote} className="w-full sm:w-auto">
            Submit Availability
          </Button>
        </CardContent>
      </Card>

      {/* Ranked Consensus */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Live Consensus Ranking</CardTitle>
          <CardDescription>
            Yes counts as 2 points, Maybe counts as 1 point. Confirm the winning slot directly into your calendar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {rankedSlots.map((row, idx) => (
            <div
              key={row.slot}
              className={`rounded-lg border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                idx === 0 && row.score > 0 ? 'border-foreground bg-muted/30' : 'border-border'
              }`}
            >
              <div>
                <div className="font-mono text-sm font-semibold">
                  {formatInTimezone(row.slot, viewerTz)}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Yes: <strong>{row.yes}</strong> · Maybe: <strong>{row.maybe}</strong> · No:{' '}
                  <strong>{row.no}</strong>
                </div>
              </div>
              {idx === 0 && row.slot === winningSlot && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => downloadWinningIcs(row.slot)}>
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    .ics
                  </Button>
                  <Button size="sm" asChild>
                    <a href={googleCalendarUrl(row.slot)} target="_blank" rel="noopener noreferrer">
                      <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />
                      Google Calendar
                    </a>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Copy hint */}
      <div className="flex items-center justify-between text-xs text-muted-foreground rounded-md border border-border bg-muted/30 px-4 py-3">
        <span>Want to start a different poll?</span>
        <Link href="/poll" className="underline hover:text-foreground inline-flex items-center gap-1">
          <Copy className="h-3 w-3" />
          New poll
        </Link>
      </div>
    </div>
  );
}
