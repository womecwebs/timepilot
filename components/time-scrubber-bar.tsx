'use client';

import { useCallback, useRef } from 'react';
import type { City } from '@/lib/timezone-data';
import { getTimezoneOffset, getUTCOffsetString, parseTimeToHours } from '@/lib/timezone-utils';
import { formatClockTime, getCityDayDelta } from '@/lib/scheduling-engine';
import type { ClockFormat } from '@/lib/storage/types';

interface TimeScrubberBarProps {
  cities: City[];
  dateStr: string;
  durationMinutes: number;
  selectedSlotIndex: number; // 0..47 (30-min steps in UTC)
  clockFormat: ClockFormat;
  onSelectSlot: (slotIndex: number, source: 'drag' | 'click' | 'keyboard') => void;
}

const TOTAL_SLOTS = 48; // 24 hours x 2 half-hour slots

function getBandForCitySlot(
  city: City,
  utcSlotIndex: number,
  dateStr: string,
  durationMinutes: number
): { hour: number; minute: number; band: 'business' | 'awake' | 'sleep'; instant: Date } {
  const utcHour = Math.floor(utcSlotIndex / 2);
  const utcMinute = (utcSlotIndex % 2) * 30;
  const instant = new Date(`${dateStr}T${String(utcHour).padStart(2, '0')}:${String(utcMinute).padStart(2, '0')}:00Z`);
  const offset = getTimezoneOffset(city.timezone, instant);
  const rawHours = utcHour + utcMinute / 60 + offset;
  const totalMinutes = ((Math.round(rawHours * 60) % 1440) + 1440) % 1440;
  const normalized = totalMinutes / 60;
  const hour = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const start = parseTimeToHours(city.businessHoursStart);
  const end = parseTimeToHours(city.businessHoursEnd);
  const endTime = normalized + durationMinutes / 60;

  const band =
    normalized >= start && endTime <= end
      ? 'business'
      : normalized >= 7 && endTime <= 22
      ? 'awake'
      : 'sleep';

  return { hour, minute, band, instant };
}

export function TimeScrubberBar({
  cities,
  dateStr,
  durationMinutes,
  selectedSlotIndex,
  clockFormat,
  onSelectSlot,
}: TimeScrubberBarProps) {
  const trackRefs = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const slotFromClientX = useCallback((clientX: number) => {
    const el = trackRefs.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.min(TOTAL_SLOTS - 1, Math.floor(ratio * TOTAL_SLOTS));
  }, []);

  const scheduleSelect = useCallback(
    (clientX: number, source: 'drag' | 'click') => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const nextSlot = slotFromClientX(clientX);
        if (nextSlot !== null) {
          onSelectSlot(nextSlot, source);
        }
      });
    },
    [onSelectSlot, slotFromClientX]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scheduleSelect(e.clientX, 'click');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    scheduleSelect(e.clientX, 'drag');
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 2 : 1;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSelectSlot(Math.min(TOTAL_SLOTS - 1, selectedSlotIndex + step), 'keyboard');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSelectSlot(Math.max(0, selectedSlotIndex - step), 'keyboard');
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSelectSlot(0, 'keyboard');
    } else if (e.key === 'End') {
      e.preventDefault();
      onSelectSlot(TOTAL_SLOTS - 1, 'keyboard');
    }
  };

  const refCity = cities[0];
  const selectedUtcHour = Math.floor(selectedSlotIndex / 2);
  const selectedUtcMinute = (selectedSlotIndex % 2) * 30;
  const selectedInstant = new Date(
    `${dateStr}T${String(selectedUtcHour).padStart(2, '0')}:${String(selectedUtcMinute).padStart(2, '0')}:00Z`
  );
  const cursorPercent = ((selectedSlotIndex + 0.5) / TOTAL_SLOTS) * 100;
  const durationWidthPercent = Math.min(
    100 - (selectedSlotIndex / TOTAL_SLOTS) * 100,
    ((durationMinutes / 30) / TOTAL_SLOTS) * 100
  );

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="min-w-[680px]">
          {/* Ruler row */}
          <div className="grid grid-cols-[156px_minmax(0,1fr)_136px] gap-3 items-end mb-2">
            <div className="sticky left-0 z-10 bg-card pr-2 text-xs font-medium text-muted-foreground">
              City · Offset
            </div>
            <div className="relative h-6 select-none">
              <div className="grid grid-cols-8 text-[11px] font-mono tabular-nums text-muted-foreground">
                {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
                  <span key={h} className="text-left">
                    {String(h).padStart(2, '0')}:00
                  </span>
                ))}
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-background"
                style={{ left: `${cursorPercent}%` }}
              >
                {String(selectedUtcHour).padStart(2, '0')}:{String(selectedUtcMinute).padStart(2, '0')} UTC
              </span>
            </div>
            <div className="text-right text-xs font-medium text-muted-foreground">
              Selected · Band
            </div>
          </div>

          {/* Interactive timeline track + stacked city rows */}
          <div className="relative">
            <div className="grid grid-cols-[156px_minmax(0,1fr)_136px] gap-3">
              {/* Left pinned city labels */}
              <div className="sticky left-0 z-10 bg-card space-y-2 pr-2">
                {cities.map((city) => {
                  const offsetStr = getUTCOffsetString(getTimezoneOffset(city.timezone, selectedInstant));
                  return (
                    <div key={city.id} className="flex h-11 flex-col justify-center">
                      <span className="truncate text-sm font-semibold text-foreground leading-tight">
                        {city.name}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {offsetStr}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Center scrubbable 24-hour tracks */}
              <div
                ref={trackRefs}
                role="slider"
                tabIndex={0}
                aria-label="24-hour UTC time scrubber"
                aria-valuemin={0}
                aria-valuemax={47}
                aria-valuenow={selectedSlotIndex}
                aria-valuetext={`${String(selectedUtcHour).padStart(2, '0')}:${String(
                  selectedUtcMinute
                ).padStart(2, '0')} UTC`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
                className="relative cursor-ew-resize select-none touch-none space-y-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
              >
                {cities.map((city) => (
                  <div
                    key={city.id}
                    className="flex h-11 w-full overflow-hidden rounded-md border border-border"
                  >
                    {Array.from({ length: TOTAL_SLOTS }, (_, slotIdx) => {
                      const info = getBandForCitySlot(city, slotIdx, dateStr, durationMinutes);
                      const bandClass =
                        info.band === 'business'
                          ? 'bg-emerald-600/80 dark:bg-emerald-500/70'
                          : info.band === 'awake'
                          ? 'bg-amber-400/70 dark:bg-amber-500/50'
                          : 'bg-neutral-200 dark:bg-neutral-800';
                      const borderTick =
                        slotIdx % 6 === 0 && slotIdx !== 0
                          ? 'border-l border-black/20 dark:border-white/20'
                          : '';
                      return (
                        <div
                          key={slotIdx}
                          className={`h-full flex-1 ${bandClass} ${borderTick}`}
                        />
                      );
                    })}
                  </div>
                ))}

                {/* Active duration window highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 rounded-sm bg-white/10 border-x-2 border-foreground shadow-sm"
                  style={{
                    left: `${(selectedSlotIndex / TOTAL_SLOTS) * 100}%`,
                    width: `${Math.max(durationWidthPercent, 100 / TOTAL_SLOTS)}%`,
                  }}
                />

                {/* Primary hairline cursor */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -bottom-1 w-px bg-foreground"
                  style={{ left: `${cursorPercent}%` }}
                />
              </div>

              {/* Right live readout column */}
              <div className="space-y-2">
                {cities.map((city) => {
                  const info = getBandForCitySlot(city, selectedSlotIndex, dateStr, durationMinutes);
                  const delta = refCity
                    ? getCityDayDelta(selectedInstant, refCity.timezone, city.timezone)
                    : 0;
                  const bandLabel =
                    info.band === 'business'
                      ? 'Business'
                      : info.band === 'awake'
                      ? 'Awake'
                      : 'Sleep';
                  const bandTextClass =
                    info.band === 'business'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : info.band === 'awake'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-muted-foreground';

                  return (
                    <div key={city.id} className="flex h-11 flex-col items-end justify-center text-right">
                      <span className="font-mono text-sm font-semibold tabular-nums text-foreground leading-tight whitespace-nowrap">
                        {formatClockTime(info.hour, info.minute, clockFormat)}
                      </span>
                      <span className={`text-[11px] font-medium whitespace-nowrap ${bandTextClass}`}>
                        {bandLabel}
                        {delta === 1 ? ' · +1 day' : delta === -1 ? ' · -1 day' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible text + swatch legend (no emojis, no hue-only signaling) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-emerald-600/80 dark:bg-emerald-500/70 border border-black/10 dark:border-white/10" aria-hidden="true" />
            Business hours
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-amber-400/70 dark:bg-amber-500/50 border border-black/10 dark:border-white/10" aria-hidden="true" />
            Awake / flexible
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm bg-neutral-200 dark:bg-neutral-800 border border-black/10 dark:border-white/10" aria-hidden="true" />
            Sleep window
          </span>
        </div>
        <span>Drag, click, or use Left/Right arrow keys to scrub in 30-min steps.</span>
      </div>
    </div>
  );
}
