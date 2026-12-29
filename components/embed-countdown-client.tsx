'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatCountdownParts } from '@/lib/discord-utils';

export function EmbedCountdownClient({
  title,
  eventUnix,
  platform,
}: {
  title: string;
  eventUnix: number;
  platform: string;
}) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = nowMs !== null ? formatCountdownParts(eventUnix, nowMs) : null;
  const localLabel =
    nowMs !== null
      ? new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short',
        })
          .format(new Date(eventUnix * 1000))
          .replace(/\b(GMT|UTC)[+-]0\b/g, '$1')
      : 'UTC synchronized';

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-5 flex flex-col justify-between border border-neutral-800">
      <div>
        <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
          {platform || 'Global Live Event'}
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white [text-wrap:balance]">
          {title}
        </h1>
        <p className="mt-1 text-xs font-mono text-neutral-400" suppressHydrationWarning>
          Your local time: {localLabel}
        </p>

        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
          {[
            { label: 'Days', value: parts?.days ?? 0 },
            { label: 'Hours', value: parts?.hours ?? 0 },
            { label: 'Min', value: parts?.minutes ?? 0 },
            { label: 'Sec', value: parts?.seconds ?? 0 },
          ].map((unit) => (
            <div
              key={unit.label}
              className="rounded-lg border border-neutral-800 bg-neutral-900/90 px-2 py-3 text-center"
            >
              <div
                className="font-mono text-xl sm:text-3xl font-bold tabular-nums text-white"
                suppressHydrationWarning
              >
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider text-neutral-400">
                {unit.label}
              </div>
            </div>
          ))}
        </div>

        {parts?.isPast && (
          <p className="mt-3 text-xs text-amber-400">
            This scheduled event has started or concluded.
          </p>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
        <span>Synced automatically to viewer timezone</span>
        <Link
          href="/tools/creator-drop-planner"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:underline underline-offset-2 font-medium"
        >
          Powered by TimePilot →
        </Link>
      </div>
    </main>
  );
}
