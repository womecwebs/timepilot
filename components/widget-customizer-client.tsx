'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '@/lib/timezone-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Copy, Code2 } from 'lucide-react';
import { toast } from 'sonner';

type WidgetKind = 'overlap' | 'countdown' | 'scheduler';
type SizePreset = 'compact' | 'wide' | 'sidebar';
type PlatformTab = 'html' | 'notion' | 'wordpress' | 'webflow';

export function WidgetCustomizerClient() {
  const [kind, setKind] = useState<WidgetKind>('overlap');
  const [sizePreset, setSizePreset] = useState<SizePreset>('wide');
  const [platformTab, setPlatformTab] = useState<PlatformTab>('html');
  const [includeAttribution, setIncludeAttribution] = useState(true);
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

  const { previewPath, widthAttr, height, iframeTitle } = useMemo(() => {
    const baseHeight = kind === 'countdown' ? 290 : kind === 'scheduler' ? 520 : 310;
    const presetWidth = sizePreset === 'compact' ? '420' : sizePreset === 'sidebar' ? '320' : '100%';
    const presetHeight = sizePreset === 'compact' ? baseHeight - 20 : sizePreset === 'sidebar' ? baseHeight + 40 : baseHeight;

    if (kind === 'countdown') {
      const unix = Math.floor(new Date(`${countdownDate}:00Z`).getTime() / 1000) || 1798761600;
      const params = new URLSearchParams({
        title: countdownTitle.trim() || 'Live Launch Stream',
        at: String(unix),
        platform: 'Live Event',
      });
      return {
        previewPath: `/embed/countdown?${params.toString()}`,
        widthAttr: presetWidth,
        height: presetHeight,
        iframeTitle: 'TimePilot live countdown widget',
      };
    }
    if (kind === 'scheduler') {
      return {
        previewPath: `/embed/scheduler?cities=${fromSlug},${toSlug}`,
        widthAttr: presetWidth,
        height: presetHeight,
        iframeTitle: 'TimePilot team scheduler widget',
      };
    }
    return {
      previewPath: `/embed/meeting-overlap?from=${fromSlug}&to=${toSlug}`,
      widthAttr: presetWidth,
      height: presetHeight,
      iframeTitle: 'TimePilot meeting overlap widget',
    };
  }, [kind, sizePreset, fromSlug, toSlug, countdownTitle, countdownDate]);

  const fullUrl = `${origin}${previewPath}`;
  const attributionHtml = includeAttribution
    ? `\n<p style="margin:6px 0 0;font:11px/1.4 monospace;color:#71717a;">Time by <a href="${origin}" style="color:#a1a1aa;text-decoration:underline;">TimePilot</a></p>`
    : '';

  const embedCode = useMemo(() => {
    if (platformTab === 'notion') {
      return fullUrl;
    }
    if (platformTab === 'wordpress') {
      return `<!-- Custom HTML Block -->\n<iframe src="${fullUrl}" width="${widthAttr}" height="${height}" loading="lazy" style="max-width:100%;border:1px solid #262626;overflow:hidden;" title="${iframeTitle}"></iframe>${attributionHtml}`;
    }
    if (platformTab === 'webflow') {
      return `<div style="width:${widthAttr === '100%' ? '100%' : `${widthAttr}px`};max-width:100%;">\n  <iframe src="${fullUrl}" width="100%" height="${height}" loading="lazy" style="border:1px solid #262626;overflow:hidden;" title="${iframeTitle}"></iframe>${attributionHtml ? `\n  ${attributionHtml.trim()}` : ''}\n</div>`;
    }
    return `<iframe src="${fullUrl}" width="${widthAttr}" height="${height}" loading="lazy" style="border:1px solid #262626;overflow:hidden;" title="${iframeTitle}"></iframe>${attributionHtml}`;
  }, [platformTab, fullUrl, widthAttr, height, iframeTitle, attributionHtml]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      toast.success(platformTab === 'notion' ? 'Notion embed URL copied!' : 'Embed snippet copied!');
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
            Every widget runs cleanly with date-aware IANA math. Choose a layout size and platform snippet below.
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

          {/* Size Preset & Attribution Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Size:</span>
              {(['compact', 'wide', 'sidebar'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSizePreset(preset)}
                  className={`border px-2.5 py-1 text-xs capitalize transition-colors ${
                    sizePreset === preset
                      ? 'border-foreground bg-foreground text-background font-semibold'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={includeAttribution}
                onChange={(e) => setIncludeAttribution(e.target.checked)}
                className="accent-foreground"
              />
              Include subtle &ldquo;Time by TimePilot&rdquo; attribution
            </label>
          </div>

          {/* Platform Copy Tabs & Code box */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'html', label: 'HTML' },
                  { id: 'notion', label: 'Notion' },
                  { id: 'wordpress', label: 'WordPress' },
                  { id: 'webflow', label: 'Webflow' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPlatformTab(tab.id as PlatformTab)}
                    className={`border px-2.5 py-1 text-xs font-medium transition-colors ${
                      platformTab === tab.id
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={copyCode}>
                {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                {copied ? 'Copied!' : platformTab === 'notion' ? 'Copy Embed URL' : 'Copy Code'}
              </Button>
            </div>
            {platformTab === 'notion' && (
              <p className="text-[11px] text-muted-foreground">
                Paste this URL inside Notion and select <strong>Create embed</strong>.
              </p>
            )}
            <pre className="overflow-auto border border-border bg-neutral-950 p-4 font-mono text-xs text-neutral-100">
              <code>{embedCode}</code>
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Live Preview */}
      <div className="space-y-2">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Live Preview ({sizePreset})
        </div>
        <div
          className={
            sizePreset === 'compact'
              ? 'max-w-[420px]'
              : sizePreset === 'sidebar'
                ? 'max-w-[320px]'
                : 'w-full'
          }
        >
          <iframe
            key={`${previewPath}-${sizePreset}`}
            src={previewPath}
            width="100%"
            height={height}
            loading="lazy"
            title={iframeTitle}
            className="border border-neutral-800 bg-background"
          />
          {includeAttribution && (
            <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
              Time by <a href={origin} className="underline hover:text-foreground">TimePilot</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
