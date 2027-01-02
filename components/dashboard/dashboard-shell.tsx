'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  Clock,
  Globe,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plane,
  Radio,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  SunDim,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { openCommandPalette } from '@/components/command-palette';
import { resendVerificationEmail } from '@/lib/storage';
import { DashboardAuthGate } from './dashboard-auth-gate';
import { useDashboard } from './dashboard-provider';

const SIDEBAR_COLLAPSED_KEY = 'tp_dashboard_sidebar_collapsed';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [{ label: 'Overview', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Teams & Meetings',
    items: [
      { label: 'Team Planner', href: '/dashboard/team', icon: Users },
      { label: '24h Scrubber', href: '/dashboard/scrubber', icon: SlidersHorizontal },
      { label: 'Meeting Polls', href: '/dashboard/polls', icon: Vote },
    ],
  },
  {
    label: 'Clocks & Math',
    items: [
      { label: 'World Clocks', href: '/dashboard/clocks', icon: Clock },
      { label: 'Converter', href: '/dashboard/converter', icon: ArrowLeftRight },
      { label: 'Business Days', href: '/dashboard/business-days', icon: CalendarDays },
      { label: 'DST Radar', href: '/dashboard/dst-radar', icon: SunDim },
    ],
  },
  {
    label: 'Creators & Travel',
    items: [
      { label: 'Discord Tags', href: '/dashboard/discord', icon: CalendarClock },
      { label: 'Creator Drops', href: '/dashboard/drops', icon: Radio },
      { label: 'Travel & Jet Lag', href: '/dashboard/travel', icon: Plane },
    ],
  },
  {
    label: 'Account',
    items: [{ label: 'Settings', href: '/dashboard/settings', icon: Settings }],
  },
] as const;

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/team': 'Team Timezone Planner',
  '/dashboard/scrubber': '24h Time Scrubber',
  '/dashboard/polls': 'Async Meeting Polls',
  '/dashboard/clocks': 'World Clock Board',
  '/dashboard/converter': 'Time Zone Converter',
  '/dashboard/business-days': 'Business Days Calculator',
  '/dashboard/dst-radar': 'DST Mismatch Radar',
  '/dashboard/discord': 'Discord Timestamp Generator',
  '/dashboard/drops': 'Creator Drop Planner',
  '/dashboard/travel': 'Travel & Jet Lag Suite',
  '/dashboard/settings': 'Settings & Account',
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { loading, user, preferences, updateClockFormat, exitSession, refreshAuthUser } =
    useDashboard();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (saved === '1') setCollapsed(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-neutral-400 text-sm">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <DashboardAuthGate />;
  }

  const pageTitle = ROUTE_TITLES[pathname || '/dashboard'] || 'Workspace';

  const renderSidebarContent = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-neutral-950 text-white tp-scrollbar">
      <div>
        <div
          className={`flex h-14 items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            href="/dashboard"
            title="TimePilot Dashboard"
            className="flex items-center gap-2 font-bold text-base tracking-tight text-white"
          >
            <Globe className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>TimePilot</span>}
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden text-neutral-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {!isMobile && !isCollapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden lg:flex h-7 w-7 items-center justify-center text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className={`space-y-4 ${isCollapsed ? 'p-2' : 'p-3'}`} aria-label="Dashboard navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!isCollapsed && (
                <p className="px-2.5 text-[11px] font-medium text-neutral-500">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const active =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname?.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center transition-colors ${
                      isCollapsed
                        ? 'justify-center px-0 py-2.5'
                        : 'gap-2.5 px-2.5 py-2 text-sm'
                    } ${
                      active
                        ? 'bg-white text-neutral-950 font-semibold'
                        : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className={`border-t border-white/10 space-y-2 ${isCollapsed ? 'p-2' : 'p-3'}`}>
        {!isCollapsed ? (
          <>
            <Link
              href="/"
              className="block px-2.5 py-1.5 text-xs text-neutral-400 transition-colors hover:text-white"
            >
              View public site
            </Link>
            <div className="border border-white/10 bg-white/5 px-3 py-2.5">
              <p className="truncate text-xs font-medium text-white">{user.name}</p>
              <p className="truncate text-[11px] text-neutral-400">
                {user.email || 'Cloud synced'}
              </p>
              <button
                type="button"
                onClick={exitSession}
                className="mt-2.5 flex items-center gap-1.5 text-[11px] text-neutral-300 transition-colors hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={exitSession}
              aria-label="Sign out"
              title={`Sign out (${user.name})`}
              className="flex h-9 w-9 items-center justify-center text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex tp-scrollbar">
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-white/10 sticky top-0 h-screen overflow-y-auto tp-scrollbar transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarContent(collapsed, false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/70 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-[260px] h-full border-r border-white/10 overflow-y-auto tp-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false, true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Glass Top Breadcrumb Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-white/10 bg-neutral-950/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden flex h-8 w-8 items-center justify-center border border-white/20 text-neutral-300"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <Link href="/dashboard" className="text-neutral-400 hover:text-white whitespace-nowrap">
                Dashboard
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-600" />
              <span className="truncate font-medium text-white">{pageTitle}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              className="hidden sm:inline-flex h-8 items-center gap-2 border border-white/20 bg-white/5 px-3 text-xs text-neutral-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Jump</span>
              <span className="font-mono text-[10px] text-neutral-500">⌘K</span>
            </button>

            <div className="flex border border-white/20 bg-white/5 p-0.5 text-[11px]">
              {(['12h', '24h'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => updateClockFormat(fmt)}
                  className={`px-2 py-1 font-mono tabular-nums transition-colors ${
                    preferences.clockFormat === fmt
                      ? 'bg-white text-neutral-950 font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-5">
          {!user.emailVerified && user.email && (
            <div className="border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <MailCheck className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <div>
                    <p className="font-medium text-white">Verify your email address</p>
                    <p className="mt-0.5 text-amber-200/90">
                      Confirm <span className="font-mono text-white">{user.email}</span> to secure your account and password recovery. Check Inbox and Spam/Promotions.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={async () => {
                      setVerifyBusy(true);
                      setVerifyNotice(null);
                      try {
                        const res = await resendVerificationEmail(user.email);
                        setVerifyNotice({ ok: res.ok, text: res.message });
                      } finally {
                        setVerifyBusy(false);
                      }
                    }}
                    className="h-8 border border-amber-300/40 bg-transparent px-3 font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
                  >
                    Resend email
                  </button>
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={async () => {
                      setVerifyBusy(true);
                      setVerifyNotice(null);
                      try {
                        const ok = await refreshAuthUser();
                        if (!ok) {
                          setVerifyNotice({
                            ok: false,
                            text: 'Email is not verified yet. Open the confirmation link first, then click refresh.',
                          });
                        }
                      } finally {
                        setVerifyBusy(false);
                      }
                    }}
                    className="inline-flex h-8 items-center gap-1.5 bg-white px-3 font-medium text-neutral-950 transition-colors hover:bg-neutral-200 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>I&apos;ve verified</span>
                  </button>
                </div>
              </div>
              {verifyNotice && (
                <p
                  className={`mt-2.5 border-t border-amber-500/20 pt-2 ${
                    verifyNotice.ok ? 'text-green-300' : 'text-amber-200'
                  }`}
                >
                  {verifyNotice.text}
                </p>
              )}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
