'use client';

import type { ReactNode } from 'react';

export const COCKPIT_INPUT_CLS =
  'h-9 w-full rounded-none border border-white/15 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 transition-colors focus:border-white/50 focus:outline-none';

export const COCKPIT_SELECT_CLS =
  'h-9 w-full rounded-none border border-white/15 bg-neutral-900 px-2.5 text-sm text-white transition-colors focus:border-white/50 focus:outline-none';

export const COCKPIT_BTN_PRIMARY =
  'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-none border border-white bg-white px-3.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50';

export const COCKPIT_BTN_GHOST =
  'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-none border border-white/15 bg-white/5 px-3 text-xs font-medium text-neutral-200 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50';

export const COCKPIT_CHIP_CLS =
  'inline-flex h-7 items-center gap-1 whitespace-nowrap shrink-0 rounded-none border border-white/15 bg-neutral-900/80 px-2.5 text-[11px] font-medium text-neutral-300 transition-colors hover:border-white/40 hover:text-white';

export const COCKPIT_CHIP_ACTIVE_CLS =
  'inline-flex h-7 items-center gap-1 whitespace-nowrap shrink-0 rounded-none border border-white bg-white px-2.5 text-[11px] font-semibold text-neutral-950';

export function CockpitFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-none border border-white/15 bg-neutral-950 text-white shadow-[0_16px_48px_rgba(0,0,0,0.45)] overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

export function CockpitHeader({
  title,
  meta,
  actions,
  className = '',
}: {
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-neutral-900/70 px-4 py-3 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold tracking-tight text-white">
          {title}
        </div>
        {meta && <div className="mt-0.5 text-xs text-neutral-400">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function CockpitSubBar({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-neutral-950 px-4 py-2 ${className}`}
    >
      {children}
    </div>
  );
}

export interface CockpitTabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function CockpitTabs<T extends string>({
  items,
  active,
  onChange,
  ariaLabel,
  className = '',
}: {
  items: ReadonlyArray<CockpitTabItem<T>>;
  active: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-0.5 rounded-none border border-white/15 bg-neutral-950 p-0.5 ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-none px-2.5 py-1.5 text-[11px] transition-colors ${
              isActive
                ? 'bg-white text-neutral-950 font-semibold'
                : 'text-neutral-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`font-mono tabular-nums text-[10px] ${
                  isActive ? 'text-neutral-700' : 'text-neutral-500'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CockpitFieldLabel({
  htmlFor,
  children,
  className = '',
}: {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-neutral-400 ${className}`}
    >
      {children}
    </label>
  );
}

export function CockpitFooterBar({
  left,
  right,
  className = '',
}: {
  left?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-neutral-900/50 px-4 py-2.5 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">{left}</div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">{right}</div>
    </div>
  );
}

export function CockpitFormatToggle({
  value,
  onChange,
}: {
  value: '12h' | '24h';
  onChange: (next: '12h' | '24h') => void;
}) {
  return (
    <div
      role="group"
      aria-label="Clock format"
      className="inline-flex rounded-none border border-white/15 bg-neutral-950 p-0.5 text-[11px]"
    >
      {(['12h', '24h'] as const).map((fmt) => (
        <button
          key={fmt}
          type="button"
          onClick={() => onChange(fmt)}
          aria-pressed={value === fmt}
          className={`rounded-none px-2 py-1 font-mono tabular-nums transition-colors ${
            value === fmt
              ? 'bg-white text-neutral-950 font-semibold'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          {fmt}
        </button>
      ))}
    </div>
  );
}
