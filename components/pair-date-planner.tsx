'use client';

import { useMemo, useState } from 'react';
import { CalendarDays, Download, Share2 } from 'lucide-react';
import { City } from '@/lib/timezone-data';
import { analyzeZonedDateTime, calculateWorkingHoursOverlap, formatShortTime, getTimeDifference } from '@/lib/timezone-utils';
import { trackEvent } from '@/lib/analytics';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function PairDatePlanner({ city1, city2 }: { city1: City; city2: City }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const rows = useMemo(() => {
    const [year, month, day] = date.split('-').map(Number);
    return Array.from({ length: 24 }, (_, hour) => {
      const result = analyzeZonedDateTime({ year, month, day, hour }, city1.timezone);
      const instant = result.instants[0];
      return { hour, source: `${hour.toString().padStart(2, '0')}:00`, target: instant ? formatShortTime(instant, city2.timezone, true) : 'Clock change', status: result.status };
    });
  }, [date, city1.timezone, city2.timezone]);
  const noon = rows[12];
  const [year, month, day] = date.split('-').map(Number);
  const noonInstant = analyzeZonedDateTime({ year, month, day, hour: 12 }, city1.timezone).instants[0] || new Date();
  const difference = getTimeDifference(city1, city2, noonInstant);
  const overlap = calculateWorkingHoursOverlap(city1, city2, noonInstant);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?date=${date}`;
    if (navigator.share) await navigator.share({ title: `${city1.name} and ${city2.name} time`, url }); else await navigator.clipboard.writeText(url);
    trackEvent('pair_share', { from: city1.citySlug, to: city2.citySlug });
  };
  const downloadCalendar = () => {
    const start = new Date(noonInstant); const end = new Date(start.getTime() + 3_600_000);
    const stamp = (value: Date) => value.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const content = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TimePilot//Time Comparison//EN','BEGIN:VEVENT',`UID:${Date.now()}@timepilots.netlify.app`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(start)}`,`DTEND:${stamp(end)}`,`SUMMARY:${city1.name} / ${city2.name} meeting`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'text/calendar' })); link.download = `${city1.citySlug}-${city2.citySlug}-meeting.ics`; link.click(); URL.revokeObjectURL(link.href);
    trackEvent('pair_calendar_download', { from: city1.citySlug, to: city2.citySlug });
  };

  return <Card className="max-w-4xl mx-auto mb-12"><CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5"/>Date-aware conversion planner</CardTitle></CardHeader><CardContent><div className="flex flex-wrap items-end gap-3 mb-6"><div><label htmlFor="pair-date" className="block text-sm font-medium mb-1">Comparison date</label><input id="pair-date" type="date" value={date} onChange={event => setDate(event.target.value)} className="h-10 rounded-md border bg-background px-3"/></div><Button variant="outline" onClick={share}><Share2 className="h-4 w-4 mr-2"/>Share</Button><Button variant="outline" onClick={downloadCalendar}><Download className="h-4 w-4 mr-2"/>Add noon example to calendar</Button></div><p className="mb-4 text-sm text-muted-foreground">At noon in {city1.name}, it is {noon.target} in {city2.name}. The date-specific difference is {Math.abs(difference)} hours. {overlap.length ? `${overlap[0].hours} overlapping business hours are available.` : 'Standard business hours do not overlap.'}</p><div className="max-h-96 overflow-auto border rounded-lg"><table className="w-full text-sm"><thead className="sticky top-0 bg-background"><tr><th className="text-left p-3">{city1.name}</th><th className="text-left p-3">{city2.name}</th><th className="text-left p-3">Clock status</th></tr></thead><tbody>{rows.map(row => <tr key={row.hour} className="border-t"><td className="p-3">{row.source}</td><td className="p-3">{row.target}</td><td className="p-3 text-muted-foreground">{row.status === 'valid' ? 'Normal' : row.status}</td></tr>)}</tbody></table></div></CardContent></Card>;
}
