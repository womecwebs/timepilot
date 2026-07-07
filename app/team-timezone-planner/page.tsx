import { Metadata } from 'next';
import Link from 'next/link';
import { cities } from '@/lib/timezone-data';
import { LiveClock } from '@/components/live-clock';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Clock,
  Globe,
  Briefcase,
  CalendarDays,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Team Timezone Planner - Remote Team Scheduling',
  description:
    'Visualize your remote team\'s working hours across time zones. Find overlap hours and schedule meetings easily.',
};

const teamTimezones = [
  { id: 'london', name: 'London', role: 'Engineering' },
  { id: 'new-york', name: 'New York', role: 'Product' },
  { id: 'tokyo', name: 'Tokyo', role: 'Design' },
  { id: 'singapore', name: 'Singapore', role: 'Operations' },
  { id: 'berlin', name: 'Berlin', role: 'Marketing' },
];

const overlapHours = [
  { time: '09:00', available: ['London', 'Berlin'] },
  { time: '14:00', available: ['London', 'New York'] },
  { time: '16:00', available: ['London', 'Berlin', 'Singapore'] },
  { time: '22:00', available: ['Singapore', 'Tokyo'] },
];

export default function TeamTimezonePlannerPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <Users className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Team Timezone Planner
        </h1>
        <p className="text-lg text-muted-foreground">
          Visualize your remote team&apos;s working hours across different time zones.
          Find the perfect overlap times for meetings and collaboration.
        </p>
      </div>

      {/* Live Team Clocks */}
      <div className="max-w-4xl mx-auto mb-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Team Current Time
            </CardTitle>
            <CardDescription>
              See what time it is for each team member right now
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamTimezones.map((member) => {
                const city = cities.find((c) => c.id === member.id);
                if (!city) return null;
                return (
                  <div
                    key={member.id}
                    className="p-4 rounded-lg border bg-muted/30"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{member.name}</span>
                      <span className="text-xs bg-primary/10 px-2 py-1 rounded">
                        {member.role}
                      </span>
                    </div>
                    <LiveClock city={city} size="sm" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Working Hours Visualization */}
      <div className="max-w-4xl mx-auto mb-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Working Hours Timeline
            </CardTitle>
            <CardDescription>
              Compare business hours across your team&apos;s locations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamTimezones.map((member) => {
                const city = cities.find((c) => c.id === member.id);
                if (!city) return null;
                const startHour = parseInt(city.businessHoursStart);
                const endHour = parseInt(city.businessHoursEnd);
                const duration = endHour - startHour;

                return (
                  <div key={member.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{member.name}</span>
                      <span className="text-muted-foreground">
                        {city.businessHoursStart} - {city.businessHoursEnd}
                      </span>
                    </div>
                    <div className="h-8 rounded-lg bg-muted relative overflow-hidden">
                      {[0, 6, 12, 18, 24].map((h) => (
                        <div
                          key={h}
                          className="absolute top-0 bottom-0 w-px bg-border"
                          style={{ left: `${(h / 24) * 100}%` }}
                        />
                      ))}
                      <div
                        className="absolute top-0 bottom-0 bg-primary/40 rounded"
                        style={{
                          left: `${(startHour / 24) * 100}%`,
                          width: `${(duration / 24) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-4">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00 UTC</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Best Meeting Times */}
      <div className="max-w-4xl mx-auto mb-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Recommended Meeting Times
            </CardTitle>
            <CardDescription>
              Times when most team members are available
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {overlapHours.map((slot, i) => (
                <div key={i} className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-lg">{slot.time} UTC</span>
                    <span className="text-xs bg-green-500/10 text-green-700 dark:text-green-400 px-2 py-1 rounded">
                      {slot.available.length}/{teamTimezones.length} available
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {slot.available.map((name) => (
                      <span key={name} className="text-xs bg-primary/10 px-2 py-0.5 rounded">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto mb-12">
        <h2 className="text-2xl font-bold mb-6 text-center">Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <Globe className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Multi-Timezone View</h3>
              <p className="text-sm text-muted-foreground">
                See everyone&apos;s current time at a glance with live updates.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Briefcase className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Business Hours Overlay</h3>
              <p className="text-sm text-muted-foreground">
                Compare working hours to find overlap times.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <CheckCircle className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold mb-2">Smart Suggestions</h3>
              <p className="text-sm text-muted-foreground">
                Get recommendations for the best meeting times.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-3xl mx-auto text-center">
        <Card className="bg-primary/5">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Plan Your Team&apos;s Schedule</h2>
            <p className="text-muted-foreground mb-6">
              Use our meeting planner to schedule your next team call across time zones.
            </p>
            <Button asChild>
              <Link href="/meeting-planner">
                <CalendarDays className="mr-2 h-4 w-4" />
                Open Meeting Planner
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
