'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '@/lib/timezone-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Copy, Code2 } from 'lucide-react';
import { toast } from 'sonner';

type WidgetKind = 'overlap' | 'countdown' | 'scheduler';

export function WidgetCustomizerClient() {
  const [kind, setKind] = useState<WidgetKind>('overlap');
  const [fromSlug, setFromSlug] = useState('london');
  const [toSlug, setToSlug] = useState('new-york');
  const [countdownTitle, setCountdownTitle] = useState('Live Launch Stream');
  const [countdownDate, setCountdownDate] = useState('2027-01-15T18:00');
  const [origin, setOrigin] = useState('https://timepilots.netlify.app');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
    const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16);
    setCountdownDate(nextWeek);
  }, []);

  const { previewPath, height, iframeTitle } = useMemo(() => {
    if (kind === 'countdown') {
      const unix = Math.floor(new Date(`${countdownDate}:00Z`).getTime() / 1000) || 1798761600;
      const params = new URLSearchParams({
        title: countdownTitle.trim() || 'Live Launch Stream',
        at: String(unix),
        platform: 'Live Event',
      });
      return {
        previewPath: `/embed/countdown?${params.toString()}`,
        height: 290,
        iframeTitle: 'TimePilot live countdown widget',
      };
    }
    if (kind === 'scheduler') {
      return {
        previewPath: `/embed/scheduler?cities=${fromSlug},${toSlug}`,
        height: 520,
        iframeTitle: 'TimePilot team scheduler widget',
      };
    }
    return {
      previewPath: `/embed/meeting-overlap?from=${fromSlug}&to=${toSlug}`,
      height: 310,
      iframeTitle: 'TimePilot meeting overlap widget',
    };
  }, [kind, fromSlug, toSlug, countdownTitle, countdownDate]);

  const embedCode = `<iframe src="${origin}${previewPath}" width="100%" height="${height}" loading="lazy" style="border:1px solid #262626;border-radius:10px;overflow:hidden;" title="${iframeTitle}"></iframe>`;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      toast.success('Embed iframe code copied!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Clipboard access blocked.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Selector tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overlap', label: 'Meeting Overlap Card' },
          { id: 'countdown', label: 'Creator Countdown' },
          { id: 'scheduler', label: 'Mini 24h Scheduler' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setKind(item.id as WidgetKind)}
            className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
              kind === item.id
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Code2 className="h-5 w-5" />
            Customize Widget Parameters
          </CardTitle>
          <CardDescription>
            Every widget runs cleanly with date-aware IANA math. Keep the attribution link intact to support free TimePilot tools.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {kind !== 'countdown' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                First City
                <select
                  value={fromSlug}
                  onChange={(e) => setFromSlug(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
                >
                  {cities.map((c) => (
                    <option key={c.citySlug} value={c.citySlug}>
                      {c.name}, {c.country}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                Second City
                <select
                  value={toSlug}
                  onChange={(e) => setToSlug(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
                >
                  {cities.map((c) => (
                    <option key={c.citySlug} value={c.citySlug}>
                      {c.name}, {c.country}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                Countdown Title
                <input
                  type="text"
                  value={countdownTitle}
                  onChange={(e) => setCountdownTitle(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
                Target Date &amp; Time (UTC)
                <input
                  type="datetime-local"
                  value={countdownDate}
                  onChange={(e) => setCountdownDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono text-foreground"
                />
              </label>
            </div>
          )}

          {/* Code box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Embed iframe HTML</span>
              <Button size="sm" variant="outline" onClick={copyCode}>
                {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </Button>
            </div>
            <pre className="overflow-auto rounded-lg border border-border bg-neutral-950 p-4 font-mono text-xs text-neutral-100">
              <code>{embedCode}</code>
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Live Preview */}
      <div className="space-y-2">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Live Preview
        </div>
        <iframe
          key={previewPath}
          src={previewPath}
          width="100%"
          height={height}
          loading="lazy"
          title={iframeTitle}
          className="rounded-xl border border-neutral-800 bg-background"
        />
      </div>
    </div>
  );
}
