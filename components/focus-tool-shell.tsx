'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FocusToolShellProps {
  /** Top affiliate banner (e.g. AdLeaderboard728x90) displayed right under title and locked to top in Focus Mode */
  banner: React.ReactNode;
  /** Right sidebar containing ONLY affiliate skyscraper/card units (no related tools) */
  sidebar: React.ReactNode;
  /** The primary interactive calculator/tool workspace */
  children: React.ReactNode;
  /** Long-form guides, tables, FAQs, and additional sections below the focus stage */
  belowFold?: React.ReactNode;
  /** Dark Related Tools card grid rendered cleanly above the footer */
  relatedTools?: React.ReactNode;
}

function broadcastFocusMode(active: boolean) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  document.documentElement.dataset.tpFocusMode = active ? 'active' : 'idle';
  window.dispatchEvent(new CustomEvent('tp:focus-mode', { detail: { active } }));
}

export function FocusToolShell({
  banner,
  sidebar,
  children,
  belowFold,
  relatedTools,
}: FocusToolShellProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const belowRef = useRef<HTMLDivElement>(null);

  const [isDesktop, setIsDesktop] = useState(false);
  const [focusActive, setFocusActive] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  // Track desktop breakpoint (Focus Mode is strictly desktop-only; mobile scrolls naturally)
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Cleanup focus state on unmount
  useEffect(() => {
    return () => {
      broadcastFocusMode(false);
    };
  }, []);

  const unlockAndScrollDown = useCallback(() => {
    setUnlocked(true);
    setFocusActive(false);
    broadcastFocusMode(false);
    requestAnimationFrame(() => {
      belowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  // Enter Focus Mode when user scrolls past the intro header on desktop
  useEffect(() => {
    if (!isDesktop) {
      setFocusActive(false);
      broadcastFocusMode(false);
      return;
    }

    const handleScroll = () => {
      const sentinel = sentinelRef.current;
      if (!sentinel) return;
      const rect = sentinel.getBoundingClientRect();

      // If user scrolls back up above the hero/title, re-arm Focus Mode cleanly
      if (window.scrollY <= 40 || rect.top > 120) {
        if (unlocked) setUnlocked(false);
        if (focusActive) {
          setFocusActive(false);
          broadcastFocusMode(false);
        }
        return;
      }

      if (!unlocked && rect.top <= 72) {
        if (!focusActive) {
          setFocusActive(true);
          broadcastFocusMode(true);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusActive) {
        setUnlocked(true);
        setFocusActive(false);
        broadcastFocusMode(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDesktop, focusActive, unlocked]);

  const showFocusOverlay = isDesktop && focusActive && !unlocked;

  return (
    <>
      {/* Sentinel positioned directly beneath the page title & description */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      {/* Main Tool Stage: natural flow normally, desktop viewport-locked dashboard when scrolled */}
      <div
        ref={stageRef}
        data-tp-focus-mode="stage"
        className={
          showFocusOverlay
            ? 'fixed inset-0 z-40 flex flex-col bg-background text-foreground tp-scrollbar'
            : 'relative w-full tp-scrollbar'
        }
      >
        {/* Top Affiliate Banner */}
        <div
          className={
            showFocusOverlay
              ? 'shrink-0 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-md'
              : 'container mx-auto max-w-7xl px-4 pt-6 pb-2'
          }
        >
          <div className={showFocusOverlay ? 'mx-auto flex max-w-7xl justify-center' : ''}>
            {banner}
          </div>
        </div>

        {/* Interactive Tool + Right Affiliate Sidebar ONLY */}
        <div
          className={
            showFocusOverlay
              ? 'min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-16 tp-scrollbar'
              : 'container mx-auto max-w-7xl px-4 py-8'
          }
        >
          <div className="mx-auto max-w-7xl grid grid-cols-1 gap-8 items-start lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0">{children}</div>
            <aside
              aria-label="Featured partner offers"
              className={`w-full lg:w-[340px] lg:shrink-0 ${
                showFocusOverlay ? 'lg:sticky lg:top-0' : 'lg:sticky lg:top-24'
              }`}
            >
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-4 backdrop-blur-sm">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Featured partners
                </p>
                <div className="flex flex-col items-center gap-5">{sidebar}</div>
              </div>
            </aside>
          </div>
        </div>

        {/* Thin Blurred Bottom Bar with Centered Big Arrow to Unlock Rest of Page */}
        {showFocusOverlay && (
          <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-50 flex h-12 items-center justify-center border-t border-white/20 bg-neutral-950/60 backdrop-blur-md">
            <button
              type="button"
              onClick={unlockAndScrollDown}
              aria-label="Scroll down to guide, FAQs, and related tools"
              className="group flex h-9 items-center gap-2 px-6 text-white transition-all duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronDown
                className="h-7 w-7 text-white transition-transform duration-200 group-hover:translate-y-0.5"
                strokeWidth={2.25}
              />
            </button>
          </div>
        )}
      </div>

      {/* Spacer preventing layout jump while stage is fixed in desktop Focus Mode */}
      {showFocusOverlay && <div aria-hidden="true" className="h-[85vh] w-full" />}

      {/* Below-the-fold editorial content, FAQs & tables */}
      {belowFold && (
        <div ref={belowRef} className="container mx-auto max-w-7xl px-4 pb-8 pt-4">
          {belowFold}
        </div>
      )}

      {/* Relocated Related Tools in dark card format right above the footer */}
      {relatedTools}
    </>
  );
}
