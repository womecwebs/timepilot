'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  encodePollHash,
  localStorageAdapter,
  type MeetingPollRecord,
} from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Check, Copy, Plus, Trash2, Vote } from 'lucide-react';
import { toast } from 'sonner';

function makeDefaultSlots(): string[] {
  const tomorrow = new Date(Date.now() + 86_400_000);
  const base = Date.UTC(
    tomorrow.getUTCFullYear(),
    tomorrow.getUTCMonth(),
    tomorrow.getUTCDate(),
    13,
    0,
    0
  );
  return [
    new Date(base).toISOString(),
    new Date(base + 3_600_000).toISOString(),
    new Date(base + 86_400_000).toISOString(),
  ];
}

function isoToDatetimeLocal(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '2026-06-15T14:00';
  return dt.toISOString().slice(0, 16);
}

export function PollBuilderClient() {
  const [title, setTitle] = useState('Global Team Sync');
  const [description, setDescription] = useState('Pick the times that work best in your local timezone.');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [slots, setSlots] = useState<string[]>([
    '2026-06-15T13:00:00.000Z',
    '2026-06-15T14:00:00.000Z',
    '2026-06-16T13:00:00.000Z',
  ]);
  const [savedPolls, setSavedPolls] = useState<MeetingPollRecord[]>([]);
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSavedPolls(localStorageAdapter.listPolls());

    const params = new URLSearchParams(window.location.search);
    const qTitle = params.get('title');
    const qDuration = Number(params.get('duration'));
    const qSlots = params.get('slots');

    if (qTitle) setTitle(qTitle.slice(0, 120));
    if ([15, 30, 45, 60, 90, 120].includes(qDuration)) setDurationMinutes(qDuration);

    if (qSlots) {
      const parsed = qSlots
        .split(',')
        .map((s) => s.trim())
        .filter((s) => !Number.isNaN(Date.parse(s)))
        .slice(0, 6);
      if (parsed.length > 0) {
        setSlots(parsed);
        return;
      }
    }
    setSlots(makeDefaultSlots());
  }, []);

  const updateSlot = (idx: number, rawUtcLocal: string) => {
    if (!rawUtcLocal) return;
    const iso = new Date(`${rawUtcLocal}:00.000Z`).toISOString();
    setSlots((prev) => prev.map((s, i) => (i === idx ? iso : s)));
  };

  const addSlot = () => {
    if (slots.length >= 6) {
      toast.warning('Keep polls focused — maximum 6 candidate slots.');
      return;
    }
    const last = slots[slots.length - 1];
    const next = new Date(Date.parse(last) + 3_600_000).toISOString();
    setSlots((prev) => [...prev, next]);
  };

  const removeSlot = (idx: number) => {
    if (slots.length <= 2) {
      toast.info('Include at least 2 time options.');
      return;
    }
    setSlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreate = () => {
    const cleanTitle = title.trim() || 'Meeting Poll';
    const expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
    const poll = localStorageAdapter.createPoll({
      title: cleanTitle,
      description: description.trim() || undefined,
      durationMinutes,
      candidateSlots: Array.from(new Set(slots)).sort(),
      expiresAt,
    });
    setSavedPolls(localStorageAdapter.listPolls());
    const hash = encodePollHash(poll);
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://timepilots.netlify.app';
    const url = `${origin}/poll/${poll.slug}#p=${hash}`;
    setCreatedLink(url);
    toast.success('Meeting poll created! Share the link below.');
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Poll link copied.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard access blocked.');
    }
  };

  const deletePoll = (slug: string) => {
    localStorageAdapter.deletePoll(slug);
    setSavedPolls(localStorageAdapter.listPolls());
    toast.success('Deleted poll.');
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Vote className="h-5 w-5" />
            Create an Async Meeting Poll
          </CardTitle>
          <CardDescription>
            Zero login needed. Guests automatically see every candidate slot converted to their own local timezone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_140px] gap-4">
            <div className="space-y-1.5">
              <label htmlFor="poll-title" className="text-xs font-medium text-muted-foreground">
                Poll Title
              </label>
              <input
                id="poll-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="poll-duration" className="text-xs font-medium text-muted-foreground">
                Duration
              </label>
              <select
                id="poll-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              >
                {[30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} min
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="poll-desc" className="text-xs font-medium text-muted-foreground">
              Note for Voters (optional)
            </label>
            <input
              id="poll-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Candidate Slots (UTC — shown in each voter’s local zone)
              </span>
              <Button type="button" variant="outline" size="sm" onClick={addSlot}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Slot
              </Button>
            </div>
            <div className="space-y-2">
              {slots.map((iso, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground w-6">#{idx + 1}</span>
                  <input
                    type="datetime-local"
                    value={isoToDatetimeLocal(iso)}
                    onChange={(e) => updateSlot(idx, e.target.value)}
                    className="flex-1 h-10 rounded-md border border-border bg-background px-3 text-sm font-mono"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSlot(idx)}
                    aria-label={`Remove slot ${idx + 1}`}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleCreate} className="w-full">
            <Vote className="mr-2 h-4 w-4" />
            Generate Shareable Poll Link
          </Button>

          {createdLink && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                Poll link ready! (Stateless hash — works anywhere without a login)
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={createdLink}
                  className="flex-1 h-9 rounded border border-border bg-background px-3 font-mono text-xs"
                />
                <Button size="sm" variant="outline" onClick={() => copyLink(createdLink)}>
                  {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button size="sm" asChild>
                  <a href={createdLink}>
                    Open Poll
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {savedPolls.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Saved Polls (Browser Local)</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {savedPolls.map((poll) => {
              const href = `/poll/${poll.slug}#p=${encodePollHash(poll)}`;
              return (
                <div key={poll.slug} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link href={href} className="font-semibold text-sm hover:underline">
                      {poll.title}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {poll.candidateSlots.length} options · {poll.votes.length}{' '}
                      {poll.votes.length === 1 ? 'vote' : 'votes'} · {poll.durationMinutes} min
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={href}>View</a>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deletePoll(poll.slug)}
                      aria-label={`Delete ${poll.title}`}
                      className="text-muted-foreground hover:text-red-500 h-8 w-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
