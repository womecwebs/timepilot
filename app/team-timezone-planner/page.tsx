import { Metadata } from 'next';
import Link from 'next/link';
import { TeamPlannerClient } from '@/components/team-planner-client';
import { FocusToolShell } from '@/components/focus-tool-shell';
import { DarkRelatedToolsGrid } from '@/components/dark-related-tools-grid';
import { AdLeaderboard728x90, AdBanner320x100, AdSkyscraper300x600 } from '@/components/ad-units';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Globe,
  Briefcase,
  CalendarDays,
  CheckCircle,
  ArrowRight,
  Vote,
} from 'lucide-react';
import { SoftwareAppJsonLd } from '@/components/tool-upgrades/software-jsonld';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { canonicalUrl } from '@/lib/seo-config';

export const metadata: Metadata = {
  title: 'Team Timezone Planner — Persistent Rosters & Availability Cards',
  description:
    'Save distributed team rosters locally, share instant URL links, customize workweeks (Mon–Fri or Sun–Thu), export Notion/Slack availability cards, and launch async polls.',
};

export default function TeamTimezonePlannerPage() {
  return (
    <main className="w-full">
      <SoftwareAppJsonLd
        name="TimePilot Team Timezone Planner"
        description="Coordinate distributed teams with persistent rosters, Sun–Thu or Mon–Fri schedules, live online counts, PNG roster card exports, and async polls."
        url={canonicalUrl('/team-timezone-planner')}
        featureList={[
          'Persistent team rosters with shareable URL hashes',
          'Custom Mon–Fri and Sun–Thu workweeks',
          'Exportable Markdown, Slack, and PNG roster cards',
          'One-click async meeting polls',
        ]}
      />
      {/* Dark-First Editorial Hero */}
      <header className="relative w-full overflow-hidden border-b border-neutral-800 bg-neutral-950">
        <img
          src="/images/features/time-scrubber.jpg"
          alt="Minimal dark workspace representing distributed team timezone scheduling"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40" />
        <div className="relative z-10 container mx-auto max-w-7xl px-4 pt-20 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex items-center gap-2 rounded-md border border-neutral-700 bg-black/60 px-3 py-1 text-xs font-medium uppercase tracking-wider text-neutral-300 backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-neutral-200" />
              Local-First Team Workspace
            </div>
            <SaveToDashboardLink
              href="/dashboard/team"
              label="Open in Team Dashboard"
              className="border-white/20 text-neutral-200 hover:border-white hover:text-white"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-3">
            Team Timezone Planner
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-neutral-300 leading-relaxed">
            Save multiple rosters with custom work hours, Sun–Thu or Mon–Fri schedules, and async
            handoff notes. Zero login required — share with one URL hash or export straight to Slack
            and Notion.
          </p>
        </div>
      </header>

      <FocusToolShell
        banner={<AdLeaderboard728x90 startIndex={2} />}
        sidebar={<AdSkyscraper300x600 startIndex={2} />}
        belowFold={
          <div className="max-w-4xl space-y-10 pt-6">
            <div>
              <h2 className="text-2xl font-bold mb-6">Workspace Capabilities</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Card>
                  <CardContent className="pt-6">
                    <Globe className="h-7 w-7 text-foreground mb-3" />
                    <h3 className="font-semibold mb-1.5">Saved Rosters &amp; Share Links</h3>
                    <p className="text-sm text-muted-foreground">
                      Keep multiple team views in your browser and send anyone an instant compressed URL hash.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <Briefcase className="h-7 w-7 text-foreground mb-3" />
                    <h3 className="font-semibold mb-1.5">Custom Workweeks</h3>
                    <p className="text-sm text-muted-foreground">
                      Support Mon–Fri, Sun–Thu, half-hour offsets, and personal async handoff notes.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <CheckCircle className="h-7 w-7 text-foreground mb-3" />
                    <h3 className="font-semibold mb-1.5">One-Click Polls &amp; Cards</h3>
                    <p className="text-sm text-muted-foreground">
                      Export Markdown/Slack cards or turn your top overlap slots into a guest-friendly poll.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <AdBanner320x100 startIndex={5} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="bg-muted/30">
                <CardContent className="pt-6 flex flex-col justify-between h-full space-y-4">
                  <div>
                    <h2 className="text-lg font-bold mb-1.5">Need Calendar Exports?</h2>
                    <p className="text-sm text-muted-foreground">
                      Open the 24-hour Time Scrubber for Slack/Discord invite snippets and `.ics` files.
                    </p>
                  </div>
                  <Button asChild size="sm" className="w-fit">
                    <Link href="/tools/meeting-time-calculator">
                      <CalendarDays className="mr-2 h-4 w-4" />
                      Open Time Scrubber
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="pt-6 flex flex-col justify-between h-full space-y-4">
                  <div>
                    <h2 className="text-lg font-bold mb-1.5">Async Meeting Polls</h2>
                    <p className="text-sm text-muted-foreground">
                      Let guests vote Yes / Maybe / No in their own local timezone with no account required.
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <Link href="/poll">
                      <Vote className="mr-2 h-4 w-4" />
                      Create Meeting Poll
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        }
        relatedTools={<DarkRelatedToolsGrid currentSlug="team-timezone-planner" />}
      >
        <TeamPlannerClient />
      </FocusToolShell>
    </main>
  );
}
