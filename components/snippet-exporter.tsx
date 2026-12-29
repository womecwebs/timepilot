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
    <div className="rounded-lg border border-border bg-muted/30 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Write my message</h3>
          <p className="text-xs text-muted-foreground">
            Ready-to-paste schedule summary for chats, invites, and notes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Snippet format"
          className="inline-flex flex-wrap items-center gap-1 rounded-md border border-border bg-background p-1"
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
                className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <pre
        suppressHydrationWarning
        className="overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground tabular-nums"
      >
        {snippet}
      </pre>

      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background transition-colors hover:bg-foreground/90"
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
    </div>
  );
}
