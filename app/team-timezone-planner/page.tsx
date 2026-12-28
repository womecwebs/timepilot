import { Metadata } from 'next';
import Link from 'next/link';
import { TeamPlannerClient } from '@/components/team-planner-client';
import { AdLeaderboard728x90, AdBanner320x100, ToolWithSkyscraperLayout } from '@/components/ad-units';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Globe,
  Briefcase,
  CalendarDays,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Team Timezone Planner',
  description:
    'Visualize your remote team\'s working hours across time zones on a UTC-aligned timeline and discover DST-aware meeting windows.',
};

export default function TeamTimezonePlannerPage() {
  return (
    <ToolWithSkyscraperLayout startIndex={2}>
      <div className="max-w-3xl mx-auto text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Users className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Team Timezone Planner
        </h1>
        <p className="text-lg text-muted-foreground">
          Visualize your remote team&apos;s working hours across time zones on a UTC-aligned timeline
          and find fair, DST-aware windows for live collaboration.
        </p>
      </div>

      <AdLeaderboard728x90 startIndex={2} className="mb-10" />

      <TeamPlannerClient />

      <div className="max-w-4xl mx-auto my-12">
        <h2 className="text-2xl font-bold mb-6 text-center">Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <Globe className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Multi-Timezone View</h3>
              <p className="text-sm text-muted-foreground">
                Add up to 8 team locations and view live local clocks with exact UTC offsets.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Briefcase className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">UTC-Aligned Overlap</h3>
              <p className="text-sm text-muted-foreground">
                Compare business hours accurately on the chosen date, including DST shifts.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <CheckCircle className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Sleep-Aware Scoring</h3>
              <p className="text-sm text-muted-foreground">
                Rank meeting slots by business-hour fit, sleep protection, and fairness.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <AdBanner320x100 startIndex={5} className="my-10" />

      <div className="max-w-3xl mx-auto text-center">
        <Card className="bg-primary/5">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Need Calendar Exports?</h2>
            <p className="text-muted-foreground mb-6">
              Open the full Meeting Time Calculator to share links or export ICS and Google Calendar invites.
            </p>
            <Button asChild>
              <Link href="/tools/meeting-time-calculator">
                <CalendarDays className="mr-2 h-4 w-4" />
                Open Meeting Time Calculator
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </ToolWithSkyscraperLayout>
  );
}
