'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { cities } from '@/lib/timezone-data';
import {
  COCKPIT_BTN_PRIMARY,
  COCKPIT_CHIP_ACTIVE_CLS,
  COCKPIT_CHIP_CLS,
  COCKPIT_INPUT_CLS,
  COCKPIT_SELECT_CLS,
  CockpitFieldLabel,
  CockpitFooterBar,
  CockpitFrame,
  CockpitHeader,
  CockpitSubBar,
  CockpitTabs,
} from '@/components/tool-cockpit';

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
    setCountdownDate(new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 16));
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
    if (platformTab === 'notion') return fullUrl;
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
    <CockpitFrame>
      <CockpitHeader
        title={
          <>
            <Code2 className="h-4 w-4 text-neutral-400" />
            <span>Widget Studio</span>
          </>
        }
        meta="Embeddable date-aware IANA widgets for Notion, WordPress, Webflow & HTML"
        actions={
          <CockpitTabs<WidgetKind>
            items={[
              { id: 'overlap', label: 'Overlap Card' },
              { id: 'countdown', label: 'Countdown' },
              { id: 'scheduler', label: 'Mini Scheduler' },
            ]}
            active={kind}
            onChange={setKind}
            ariaLabel="Widget type"
          />
        }
      />

      <CockpitSubBar>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500 mr-1">Size</span>
          {(['compact', 'wide', 'sidebar'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setSizePreset(preset)}
              className={`${sizePreset === preset ? COCKPIT_CHIP_ACTIVE_CLS : COCKPIT_CHIP_CLS} capitalize`}
            >
              {preset}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
          <input
            type="checkbox"
            checked={includeAttribution}
            onChange={(e) => setIncludeAttribution(e.target.checked)}
            className="accent-white"
          />
          Subtle &ldquo;Time by TimePilot&rdquo; attribution
        </label>
      </CockpitSubBar>

      <div className="p-4 space-y-4">
        {kind !== 'countdown' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <CockpitFieldLabel>First city</CockpitFieldLabel>
              <select value={fromSlug} onChange={(e) => setFromSlug(e.target.value)} className={COCKPIT_SELECT_CLS}>
                {cities.map((c) => (
                  <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
                ))}
              </select>
            </div>
            <div>
              <CockpitFieldLabel>Second city</CockpitFieldLabel>
              <select value={toSlug} onChange={(e) => setToSlug(e.target.value)} className={COCKPIT_SELECT_CLS}>
                {cities.map((c) => (
                  <option key={c.citySlug} value={c.citySlug}>{c.name}, {c.country}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <CockpitFieldLabel>Countdown title</CockpitFieldLabel>
              <input type="text" value={countdownTitle} onChange={(e) => setCountdownTitle(e.target.value)} className={COCKPIT_INPUT_CLS} />
            </div>
            <div>
              <CockpitFieldLabel>Target date &amp; time (UTC)</CockpitFieldLabel>
              <input type="datetime-local" value={countdownDate} onChange={(e) => setCountdownDate(e.target.value)} className={`${COCKPIT_INPUT_CLS} font-mono tabular-nums`} />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CockpitTabs<PlatformTab>
              items={[
                { id: 'html', label: 'HTML' },
                { id: 'notion', label: 'Notion' },
                { id: 'wordpress', label: 'WordPress' },
                { id: 'webflow', label: 'Webflow' },
              ]}
              active={platformTab}
              onChange={setPlatformTab}
              ariaLabel="Embed platform"
            />
            <button type="button" onClick={copyCode} className={COCKPIT_BTN_PRIMARY}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : platformTab === 'notion' ? 'Copy Embed URL' : 'Copy Code'}
            </button>
          </div>
          {platformTab === 'notion' && (
            <p className="text-[11px] text-neutral-400">
              Paste this URL inside Notion and choose <strong className="text-white">Create embed</strong>.
            </p>
          )}
          <pre className="overflow-auto tp-scrollbar border border-white/10 bg-neutral-900 p-3 font-mono text-xs text-neutral-200">
            <code>{embedCode}</code>
          </pre>
        </div>

        <div className="border-t border-white/10 pt-4 space-y-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
            Live Preview ({sizePreset})
          </p>
          <div className={sizePreset === 'compact' ? 'max-w-[420px]' : sizePreset === 'sidebar' ? 'max-w-[320px]' : 'w-full'}>
            <iframe
              key={`${previewPath}-${sizePreset}`}
              src={previewPath}
              width="100%"
              height={height}
              loading="lazy"
              title={iframeTitle}
              className="border border-white/15 bg-neutral-950"
            />
            {includeAttribution && (
              <p className="mt-1.5 font-mono text-[11px] text-neutral-500">
                Time by <a href={origin} className="text-neutral-300 underline hover:text-white">TimePilot</a>
              </p>
            )}
          </div>
        </div>
      </div>

      <CockpitFooterBar left={<span>Zero tracking scripts · lightweight lazy-loaded iframe.</span>} />
    </CockpitFrame>
  );
}
