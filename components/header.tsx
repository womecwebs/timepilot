'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Globe,
  Menu,
  Sun,
  Moon,
  ChevronDown,
  Clock,
  Timer,
  Calculator,
  Users,
  Plane,
  CalendarDays,
  Briefcase,
  SunDim,
  CloudSun,
  FileText,
} from 'lucide-react';
import { GlobalSearch } from './global-search';

const toolsMenu = [
  { name: 'All Tools Hub', href: '/tools', icon: Calculator, description: 'Browse every timezone & creator tool' },
  { name: '24h Time Scrubber', href: '/tools/meeting-time-calculator', icon: Users, description: 'Drag across 24 hours & copy invites' },
  { name: 'Discord Timestamps', href: '/tools/discord-timestamp-generator', icon: Timer, description: 'All 7 live <t:UNIX:R> tags' },
  { name: 'Creator Drop Planner', href: '/tools/creator-drop-planner', icon: CalendarDays, description: 'Global YouTube & stream countdowns' },
  { name: 'DST Mismatch Radar', href: '/tools/dst-mismatch-radar', icon: SunDim, description: 'Clock-change weeks & .ics reminders' },
  { name: 'Business Days Calc', href: '/tools/business-days-calculator', icon: Briefcase, description: 'Weekends & live holiday math' },
  { name: 'World Clock', href: '/clock', icon: Clock, description: 'View current time in cities worldwide' },
  { name: 'Time Converter', href: '/time-converter', icon: Timer, description: 'Convert time between zones' },
  { name: 'Time Difference', href: '/time-difference', icon: Calculator, description: 'Calculate hours between cities' },
  { name: 'Meeting Planner', href: '/meeting-planner', icon: CalendarDays, description: 'Find overlapping meeting times' },
  { name: 'Jet Lag Calculator', href: '/jet-lag-calculator', icon: Plane, description: 'Estimate jet lag recovery' },
  { name: 'Arrival Time', href: '/arrival-time-calculator', icon: Plane, description: 'Calculate flight arrival times' },
  { name: 'Team Planner', href: '/team-timezone-planner', icon: Users, description: 'Saved rosters & availability cards' },
  { name: 'Meeting Polls', href: '/poll', icon: CalendarDays, description: 'No-login timezone availability polls' },
  { name: 'Embed Widgets', href: '/widgets', icon: FileText, description: 'Free countdown & overlap embeds' },
  { name: 'Business Hours', href: '/business-hours', icon: Briefcase, description: 'Check global business hours' },
  { name: 'Daylight Saving', href: '/daylight-saving-time', icon: SunDim, description: 'DST dates worldwide' },
  { name: 'Weather', href: '/weather', icon: CloudSun, description: 'Current weather and 7-day forecasts' },
];

export function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Globe className="h-6 w-6 text-primary" />
          <span className="hidden sm:inline">TimePilot</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          <NavigationMenu>
            <NavigationMenuList>
              {/* Tools Dropdown */}
              <NavigationMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-1">
                      Tools
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64">
                    {toolsMenu.map((item) => (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link href={item.href} className="flex items-center gap-2 p-2">
                          <item.icon className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.description}</div>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/guides" legacyBehavior passHref><NavigationMenuLink className={navigationMenuTriggerStyle()}>Guides</NavigationMenuLink></Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link href="/blog" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    Blog
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/about" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    About
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Search (hidden on mobile) */}
          <div className="hidden md:block w-48 lg:w-64">
            <GlobalSearch />
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col gap-4 mt-8">
                {/* Mobile Search */}
                <GlobalSearch className="mb-4" />

                {/* Tools Section */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Tools
                  </h3>
                  {toolsMenu.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors"
                    >
                      <item.icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">{item.description}</div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Other Links */}
                <div className="space-y-2 pt-4 border-t">
                  <Link
                    href="/guides"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <Globe className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Guides</span>
                  </Link>
                  <Link
                    href="/blog"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Blog</span>
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">About</span>
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
