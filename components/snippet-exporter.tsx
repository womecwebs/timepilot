'use client';

import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { buildSnippetText, type SnippetPayload } from '@/lib/scheduling-engine';
import type { SnippetFormat } from '@/lib/storage/types';
import { trackEvent } from '@/lib/analytics';

const FORMAT_TABS: ReadonlyArray<{ id: SnippetFormat; label: string }> = [
  { id: 'slack', label: 'Slack / Teams' },
  { id: 'discord', label: 'Discord' },
  { id: 'email', label: 'Email' },
  { id: 'markdown', label: 'Markdown' },
];

interface SnippetExporterProps {
  payload: SnippetPayload;
  defaultFormat?: SnippetFormat;
  onFormatChange?: (format: SnippetFormat) => void;
}

export function SnippetExporter({
  payload,
  defaultFormat = 'slack',
  onFormatChange,
}: SnippetExporterProps) {
  const [format, setFormat] = useState<SnippetFormat>(defaultFormat);
  const [copiedFormat, setCopiedFormat] = useState<SnippetFormat | null>(null);

  const snippet = useMemo(() => buildSnippetText(format, payload), [format, payload]);

  const handleSelect = (next: SnippetFormat) => {
    setFormat(next);
    onFormatChange?.(next);
  };

  const handleCopy = async () => {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedFormat(format);
      toast.success(`Copied ${FORMAT_TABS.find((t) => t.id === format)?.label} snippet`);
      trackEvent('snippet_copy', { format, participants: payload.cities.length });
      window.setTimeout(() => setCopiedFormat(null), 1800);
    } catch {
      toast.error('Clipboard access was blocked. Please select and copy manually.');
    }
  };

  return (
    <div className="border border-white/10 bg-neutral-900/50 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Snippet format"
          className="inline-flex flex-wrap items-center gap-0.5 border border-white/15 bg-neutral-950 p-0.5"
        >
          {FORMAT_TABS.map((tab) => {
            const active = format === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelect(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-none px-2.5 py-1 text-[11px] transition-colors ${
                  active
                    ? 'bg-white text-neutral-950 font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-none border border-white bg-white px-3 text-[11px] font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
        >
          {copiedFormat === format ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy {FORMAT_TABS.find((t) => t.id === format)?.label}
            </>
          )}
        </button>
      </div>

      <pre
        suppressHydrationWarning
        className="overflow-x-auto whitespace-pre-wrap break-words border border-white/10 bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-200 tabular-nums"
      >
        {snippet}
      </pre>
    </div>
  );
}
