'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { MEGA_MENU_GROUPS } from '@/lib/dashboard-tools';
import { openCommandPalette } from '@/components/command-palette';
import { GlobalSearch } from './global-search';

export function Header() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [focusHidden, setFocusHidden] = useState(false);
  const [hoverRevealed, setHoverRevealed] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync with desktop Focus Mode state emitted by FocusToolShell
  useEffect(() => {
    const syncFocusState = (event: Event) => {
      const custom = event as CustomEvent<{ active: boolean }>;
      const active = Boolean(custom.detail?.active);
      setFocusHidden(active);
      if (!active) setHoverRevealed(false);
    };

    const initial =
      typeof document !== 'undefined' &&
      document.documentElement.dataset.tpFocusMode === 'active';
    setFocusHidden(initial);

    window.addEventListener('tp:focus-mode', syncFocusState);
    return () => {
      window.removeEventListener('tp:focus-mode', syncFocusState);
    };
  }, []);

  // Reset transient menu/focus states on route change
  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    setHoverRevealed(false);
  }, [pathname]);

  // Inside /dashboard/* the cockpit renders its own unified sidebar + header bar
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenMega = () => {
    clearCloseTimer();
    setMegaOpen(true);
  };

  const handleScheduleCloseMega = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMegaOpen(false);
    }, 140);
  };

  const isHeaderHidden = focusHidden && !hoverRevealed && !megaOpen && !mobileMenuOpen;

  return (
    <>
      {/* Top-edge hover sensor for revealing the hidden navbar during desktop Focus Mode */}
      {focusHidden && !hoverRevealed && (
        <div
          aria-hidden="true"
          onMouseEnter={() => setHoverRevealed(true)}
          className="fixed inset-x-0 top-0 z-50 hidden h-5 lg:flex items-start justify-center group"
        >
          <div className="mt-0.5 h-1 w-20 bg-white/30 transition-all duration-200 group-hover:h-1.5 group-hover:bg-white/70" />
        </div>
      )}

      <header
        onMouseLeave={() => {
          if (focusHidden) setHoverRevealed(false);
          handleScheduleCloseMega();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setMegaOpen(false);
            if (focusHidden) setHoverRevealed(false);
          }
        }}
        className={`${
          focusHidden ? 'fixed inset-x-0 top-0' : 'sticky top-0'
        } z-50 w-full border-b border-border bg-background/90 backdrop-blur-md transition-transform duration-200 ease-out ${
          isHeaderHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        }`}
      >
        <div className="container mx-auto flex h-16 items-center justify-between gap-6 px-4">
          {/* Zone 1: Clean single-line brand wordmark */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap font-bold text-lg tracking-tight text-foreground"
          >
            <Globe className="h-5 w-5 text-foreground" />
            <span>TimePilot</span>
          </Link>

          {/* Zone 2: Concise single-line desktop navigation with wide hover mega-menu */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            <div
              onMouseEnter={handleOpenMega}
              onMouseLeave={handleScheduleCloseMega}
              className="relative"
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="menu"
                onClick={() => setMegaOpen((prev) => !prev)}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 py-2 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Tools</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    megaOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <Link
              href="/guides"
              className="whitespace-nowrap shrink-0 py-2 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground"
            >
              Guides
            </Link>
            <Link
              href="/blog"
              className="whitespace-nowrap shrink-0 py-2 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground"
            >
              Blog
            </Link>
            <Link
              href="/about"
              className="whitespace-nowrap shrink-0 py-2 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground"
            >
              About
            </Link>
          </nav>

          {/* Zone 3: Quick command search, theme toggle, Dashboard primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              className="hidden md:inline-flex h-9 items-center gap-2 whitespace-nowrap shrink-0 border border-border bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span>Search time...</span>
              <span className="ml-2 font-mono text-[10px] opacity-70">⌘K</span>
            </button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="h-9 w-9 shrink-0"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 bg-foreground px-4 text-xs font-semibold text-background transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>

            {/* Mobile drawer */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9 shrink-0">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[310px] sm:w-[390px] overflow-y-auto">
                <nav className="mt-6 flex flex-col gap-5">
                  <GlobalSearch />

                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between border border-border bg-foreground px-4 py-3 text-sm font-semibold text-background"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Open Team Dashboard
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>

                  {MEGA_MENU_GROUPS.map((group) => (
                    <div key={group.heading} className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-muted-foreground">
                        {group.heading}
                      </h3>
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 transition-colors hover:text-foreground"
                        >
                          <div className="text-sm font-medium text-foreground">{item.name}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </Link>
                      ))}
                    </div>
                  ))}

                  <div className="space-y-2 border-t border-border pt-4">
                    <Link
                      href="/guides"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1.5 text-sm font-medium"
                    >
                      Guides
                    </Link>
                    <Link
                      href="/blog"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1.5 text-sm font-medium"
                    >
                      Blog
                    </Link>
                    <Link
                      href="/about"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1.5 text-sm font-medium"
                    >
                      About
                    </Link>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Wide 4-Column Hover Mega-Dropdown Panel */}
        {megaOpen && (
          <div
            onMouseEnter={handleOpenMega}
            onMouseLeave={handleScheduleCloseMega}
            role="menu"
            aria-label="All TimePilot tools"
            className="hidden lg:block absolute inset-x-0 top-full border-b border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-neutral-950/95 shadow-2xl backdrop-blur-xl"
          >
            <div className="container mx-auto max-w-7xl px-6 py-7">
              <div className="grid grid-cols-4 gap-8">
                {MEGA_MENU_GROUPS.map((group) => (
                  <div key={group.heading} className="space-y-3">
                    <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                      {group.heading}
                    </h3>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            role="menuitem"
                            onClick={() => setMegaOpen(false)}
                            className="group block px-2.5 py-2 transition-colors hover:bg-neutral-100 dark:hover:bg-white/10"
                          >
                            <div className="flex items-center justify-between gap-2 text-sm font-medium text-neutral-900 dark:text-white">
                              <span>{item.name}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-70" />
                            </div>
                            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                              {item.description}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-neutral-200 dark:border-white/10 pt-4 text-xs">
                <div className="flex items-center gap-6 text-neutral-600 dark:text-neutral-400">
                  <Link
                    href="/tools"
                    onClick={() => setMegaOpen(false)}
                    className="font-medium text-neutral-900 dark:text-white hover:underline underline-offset-4"
                  >
                    Browse all tools
                  </Link>
                  <Link
                    href="/team-timezone-planner"
                    onClick={() => setMegaOpen(false)}
                    className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    Team Planner
                  </Link>
                  <Link
                    href="/poll"
                    onClick={() => setMegaOpen(false)}
                    className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    Async Meeting Polls
                  </Link>
                  <Link
                    href="/widgets"
                    onClick={() => setMegaOpen(false)}
                    className="hover:text-neutral-900 dark:hover:text-white transition-colors"
                  >
                    Embed Widgets
                  </Link>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMegaOpen(false)}
                  className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-white hover:underline underline-offset-4"
                >
                  <span>Open Signed-In Team Dashboard</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
