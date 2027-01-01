'use client';
import { City, cities } from '@/lib/timezone-data';
import { findBestMeetingTimes, formatShortTime } from '@/lib/timezone-utils';
import { isTier1MeetingPair } from '@/lib/indexing-config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function CitySchedulingSuite({ city }: { city: City }) {
  const peers = [
    cities.find((item) => item.id === 'london')!,
    cities.find((item) => item.id === 'new-york')!,
  ].filter((item) => item.id !== city.id);
  const teams = [city, ...peers];
  const suggestions = findBestMeetingTimes(teams).slice(0, 4);
  const meetingPlannerHref = isTier1MeetingPair(city.citySlug, peers[0].citySlug)
    ? `/meeting-planner/${city.citySlug}/${peers[0].citySlug}`
    : '/meeting-planner';

  const exportCalendar = () => {
    const first = suggestions[0];
    if (!first) return;
    const hour = parseInt(first.time);
    const start = new Date();
    start.setUTCHours(hour, 0, 0, 0);
    if (start.getTime() < Date.now()) start.setUTCDate(start.getUTCDate() + 1);
    const end = new Date(start.getTime() + 3600000);
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@timepilots.netlify.app`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:Meeting with ${city.name}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = `${city.citySlug}-meeting.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Best meeting times with {city.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Shared working-hour examples for {teams.map((item) => item.name).join(', ')} using today’s timezone rules.
        </p>
        {suggestions.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
            {suggestions.map((item) => (
              <div key={item.time} className="rounded-lg bg-muted p-3 text-center">
                <strong>{item.time}</strong>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatShortTime(new Date(new Date().setUTCHours(parseInt(item.time), 0, 0, 0)), city.timezone, true)} in {city.name}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4">No shared default business-hour window was found.</p>
        )}
        <div className="flex flex-wrap gap-2 mt-5">
          <Button onClick={exportCalendar} disabled={!suggestions.length}>
            Export best time
          </Button>
          <Button asChild variant="outline">
            <Link href={meetingPlannerHref}>Open meeting planner</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
