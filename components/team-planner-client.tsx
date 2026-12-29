'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cities, type City } from '@/lib/timezone-data';
import {
  getTimezoneOffset,
  getUTCOffsetString,
  parseTimeToHours,
} from '@/lib/timezone-utils';
import { formatLocalSlot, scoreMeetingTimes } from '@/lib/scheduling-engine';
import {
  decodeTeamHash,
  encodeTeamHash,
  isSupabaseConfigured,
  localStorageAdapter,
  type TeamMemberRecord,
  type TeamRecord,
} from '@/lib/storage';
import { LiveClock } from '@/components/live-clock';
import { CitySearch } from '@/components/city-search';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Bookmark,
  Briefcase,
  CalendarDays,
  Check,
  Clock,
  Cloud,
  Copy,
  Download,
  FileText,
  Link2,
  Plus,
  Share2,
  Trash2,
  Vote,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DEFAULT_MEMBERS: TeamMemberRecord[] = [
  {
    id: 'm-london',
    name: 'Hannah',
    role: 'Engineering',
    citySlug: 'london',
    ianaTimezone: 'Europe/London',
    workStart: '09:00',
    workEnd: '17:30',
    workdays: [1, 2, 3, 4, 5],
    handoffNote: 'Async PR reviews before 11:00 UTC.',
  },
  {
    id: 'm-ny',
    name: 'Marcus',
    role: 'Product',
    citySlug: 'new-york',
    ianaTimezone: 'America/New_York',
    workStart: '09:00',
    workEnd: '17:00',
    workdays: [1, 2, 3, 4, 5],
    handoffNote: 'Best live window 14:00–17:00 UTC.',
  },
  {
    id: 'm-tokyo',
    name: 'Kenji',
    role: 'Design',
    citySlug: 'tokyo',
    ianaTimezone: 'Asia/Tokyo',
    workStart: '09:30',
    workEnd: '18:30',
    workdays: [1, 2, 3, 4, 5],
    handoffNote: 'Prefers Loom walk-throughs for specs.',
  },
  {
    id: 'm-dubai',
    name: 'Nadia',
    role: 'Operations',
    citySlug: 'dubai',
    ianaTimezone: 'Asia/Dubai',
    workStart: '09:00',
    workEnd: '17:00',
    workdays: [0, 1, 2, 3, 4],
    handoffNote: 'Sunday–Thursday schedule.',
  },
];

const ROSTER_TEMPLATES: Array<{ label: string; name: string; slugs: string[] }> = [
  { label: 'EU + US', name: 'EU + US Core', slugs: ['london', 'berlin', 'new-york', 'san-francisco'] },
  { label: 'Follow-the-Sun', name: 'Follow-the-Sun Ops', slugs: ['sydney', 'singapore', 'london', 'new-york'] },
  { label: 'US + APAC', name: 'US + APAC Eng', slugs: ['san-francisco', 'new-york', 'tokyo', 'bangalore'] },
];

function summarizeWorkdays(days: number[]): string {
  const sorted = Array.from(new Set(days)).sort((a, b) => a - b);
  if (sorted.length === 5 && sorted.join(',') === '1,2,3,4,5') return 'Mon–Fri';
  if (sorted.length === 5 && sorted.join(',') === '0,1,2,3,4') return 'Sun–Thu';
  if (sorted.length === 7) return 'Daily';
  return sorted.map((d) => DAY_SHORT[d]).join(', ');
}

function getUtcSegments(
  member: TeamMemberRecord,
  date: Date
): Array<{ left: number; width: number }> {
  const offset = getTimezoneOffset(member.ianaTimezone, date);
  const startUtc = parseTimeToHours(member.workStart) - offset;
  const endUtc = parseTimeToHours(member.workEnd) - offset;
  const duration = Math.max(0.5, endUtc - startUtc);

  const normalizedStart = ((startUtc % 24) + 24) % 24;
  if (normalizedStart + duration <= 24) {
    return [{ left: (normalizedStart / 24) * 100, width: (duration / 24) * 100 }];
  }
  const firstWidth = 24 - normalizedStart;
  return [
    { left: (normalizedStart / 24) * 100, width: (firstWidth / 24) * 100 },
    { left: 0, width: ((duration - firstWidth) / 24) * 100 },
  ];
}

export function TeamPlannerClient() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [savedTeams, setSavedTeams] = useState<TeamRecord[]>([]);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('Core Product Team');
  const [teamNotes, setTeamNotes] = useState('Async-first global standup twice a week.');
  const [members, setMembers] = useState<TeamMemberRecord[]>(DEFAULT_MEMBERS);
  const [dateStr, setDateStr] = useState('2026-06-15');
  const [duration, setDuration] = useState(60);
  const [exportFormat, setExportFormat] = useState<'markdown' | 'slack' | 'plain'>('markdown');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  const cloudReady = isSupabaseConfigured();

  // Hydrate saved rosters + optional #t=... shared URL hash cleanly on client
  useEffect(() => {
    setHydrated(true);
    setDateStr(new Date().toISOString().slice(0, 10));

    const stored = localStorageAdapter.listTeams();
    setSavedTeams(stored);

    const hash = window.location.hash;
    if (hash.startsWith('#t=')) {
      const decoded = decodeTeamHash(hash.slice(3), (slug) => {
        const city = cities.find((c) => c.citySlug === slug || c.id === slug);
        return city ? city.timezone : null;
      });
      if (decoded) {
        setTeamName(decoded.name);
        setTeamNotes(decoded.notes || '');
        setMembers(decoded.members);
        toast.info(`Loaded shared team: ${decoded.name}`);
        return;
      }
    }

    if (stored.length > 0) {
      setActiveTeamId(stored[0].id);
      setTeamName(stored[0].name);
      setTeamNotes(stored[0].notes || '');
      setMembers(stored[0].members);
    }
  }, []);

  const selectedDate = useMemo(() => new Date(`${dateStr}T12:00:00Z`), [dateStr]);

  // Map members into City objects enriched with each teammate's custom hours
  const memberPairs = useMemo(() => {
    return members
      .map((member) => {
        const baseCity =
          cities.find((c) => c.citySlug === member.citySlug || c.id === member.citySlug) ??
          cities[0];
        const effectiveCity: City = {
          ...baseCity,
          name: member.name ? `${member.name} (${baseCity.name})` : baseCity.name,
          businessHoursStart: member.workStart,
          businessHoursEnd: member.workEnd,
        };
        return { member, baseCity, effectiveCity };
      });
  }, [members]);

  const selectedDow = useMemo(() => selectedDate.getUTCDay(), [selectedDate]);

  const topSlots = useMemo(() => {
    if (!memberPairs.length) return [];
    const effectiveCities = memberPairs.map((p) => p.effectiveCity);
    return scoreMeetingTimes(effectiveCities, selectedDate, duration).slice(0, 6);
  }, [memberPairs, selectedDate, duration]);

  const handleAddCity = (city: City) => {
    if (members.length >= 8) {
      toast.warning('You can add up to 8 team members per roster.');
      return;
    }
    const newMember: TeamMemberRecord = {
      id: `m-${Date.now()}-${city.citySlug}`,
      name: '',
      role: 'Team member',
      citySlug: city.citySlug,
      ianaTimezone: city.timezone,
      workStart: city.businessHoursStart,
      workEnd: city.businessHoursEnd,
      workdays: city.country === 'Egypt' || city.country === 'Israel' || city.country === 'Qatar'
        ? [0, 1, 2, 3, 4]
        : [1, 2, 3, 4, 5],
    };
    setMembers((prev) => [...prev, newMember]);
    setEditingMemberId(newMember.id);
    toast.success(`Added ${city.name}`);
  };

  const updateMember = (id: string, patch: Partial<TeamMemberRecord>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const toggleWorkday = (id: string, day: number) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const exists = m.workdays.includes(day);
        if (exists && m.workdays.length <= 1) return m;
        const next = exists ? m.workdays.filter((d) => d !== day) : [...m.workdays, day].sort();
        return { ...m, workdays: next };
      })
    );
  };

  const handleRemoveMember = (id: string) => {
    if (members.length <= 2) {
      toast.info('Keep at least 2 members to compare overlap.');
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (editingMemberId === id) setEditingMemberId(null);
  };

  const handleSaveRoster = () => {
    const cleanName = teamName.trim() || 'Untitled Team';
    const saved = localStorageAdapter.saveTeam({
      id: activeTeamId || undefined,
      name: cleanName,
      notes: teamNotes.trim() || undefined,
      members,
    });
    setActiveTeamId(saved.id);
    setSavedTeams(localStorageAdapter.listTeams());
    toast.success(`Saved "${cleanName}" locally in your browser.`);
  };

  const handleSaveAsNewRoster = () => {
    const cleanName = `${teamName.trim() || 'Team'} Copy`;
    const saved = localStorageAdapter.saveTeam({
      name: cleanName,
      notes: teamNotes.trim() || undefined,
      members,
    });
    setActiveTeamId(saved.id);
    setTeamName(saved.name);
    setSavedTeams(localStorageAdapter.listTeams());
    toast.success(`Created new roster "${cleanName}".`);
  };

  const loadRoster = (team: TeamRecord) => {
    setActiveTeamId(team.id);
    setTeamName(team.name);
    setTeamNotes(team.notes || '');
    setMembers(team.members);
    setEditingMemberId(null);
  };

  const deleteRoster = (id: string) => {
    localStorageAdapter.deleteTeam(id);
    const updated = localStorageAdapter.listTeams();
    setSavedTeams(updated);
    if (activeTeamId === id) {
      setActiveTeamId(updated[0]?.id ?? null);
    }
    toast.success('Deleted saved roster.');
  };

  const buildShareUrl = (singleMember?: TeamMemberRecord) => {
    const origin = typeof window === 'undefined' ? 'https://timepilots.netlify.app' : window.location.origin;
    const payload = singleMember
      ? { name: `${singleMember.name || 'My'} Availability`, notes: singleMember.handoffNote, members: [singleMember] }
      : { name: teamName, notes: teamNotes, members };
    const encoded = encodeTeamHash(payload);
    return `${origin}/team-timezone-planner#t=${encoded}`;
  };

  const copyShareUrl = async (key = 'share', singleMember?: TeamMemberRecord) => {
    const url = buildShareUrl(singleMember);
    if (!singleMember && typeof window !== 'undefined') {
      window.history.replaceState({}, '', url);
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      toast.success(
        singleMember ? 'Copied personal availability link.' : 'Copied shareable team link.'
      );
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error('Clipboard access blocked.');
    }
  };

  const availabilityExport = useMemo(() => {
    const topSlot = topSlots[0];
    const topLine = topSlot
      ? `${String(topSlot.utcHour).padStart(2, '0')}:${String(topSlot.utcMinute).padStart(2, '0')} UTC (${topSlot.score}/100 ${topSlot.quality})`
      : 'See TimePilot link';

    if (exportFormat === 'slack') {
      const lines = memberPairs.map(
        ({ member, baseCity }) =>
          `• *${member.name || baseCity.name}* (${member.role}) — ${baseCity.name} \`${member.workStart}–${member.workEnd}\` ${summarizeWorkdays(member.workdays)}${member.handoffNote ? ` · _${member.handoffNote}_` : ''}`
      );
      return `*${teamName}* — Team Availability\n${lines.join('\n')}\nBest shared window (${dateStr}): \`${topLine}\``;
    }

    if (exportFormat === 'plain') {
      const lines = memberPairs.map(
        ({ member, baseCity }) =>
          `- ${member.name || baseCity.name} (${member.role}, ${baseCity.name}): ${member.workStart}-${member.workEnd} ${summarizeWorkdays(member.workdays)}${member.handoffNote ? ` | ${member.handoffNote}` : ''}`
      );
      return `${teamName} — Availability Card\n${lines.join('\n')}\nBest overlap (${dateStr}): ${topLine}`;
    }

    // Markdown (Notion / Linear / GitHub)
    const rows = memberPairs.map(
      ({ member, baseCity }) =>
        `| ${member.name || baseCity.name} | ${member.role} | ${baseCity.name} (${member.ianaTimezone}) | ${member.workStart}–${member.workEnd} (${summarizeWorkdays(member.workdays)}) | ${member.handoffNote || '—'} |`
    );
    return [
      `### ${teamName} — Availability`,
      teamNotes ? `> ${teamNotes}` : '',
      '',
      '| Member | Role | Location | Hours | Note |',
      '|---|---|---|---|---|',
      ...rows,
      '',
      `**Top overlap (${dateStr}):** ${topLine}`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');
  }, [exportFormat, memberPairs, teamName, teamNotes, topSlots, dateStr]);

  const copyAvailabilityCard = async () => {
    try {
      await navigator.clipboard.writeText(availabilityExport);
      setCopiedKey('card');
      toast.success(`Copied ${exportFormat} availability card.`);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error('Clipboard access blocked.');
    }
  };

  const onlineNowCount = useMemo(() => {
    if (!hydrated) return 0;
    const now = new Date();
    return members.filter((m) => {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: m.ianaTimezone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(now);
      const wdMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const dow = wdMap[parts.find((p) => p.type === 'weekday')?.value || 'Mon'] ?? 1;
      if (!m.workdays.includes(dow)) return false;
      const h = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10) % 24;
      const min = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
      const cur = h + min / 60;
      return cur >= parseTimeToHours(m.workStart) && cur < parseTimeToHours(m.workEnd);
    }).length;
  }, [hydrated, members]);

  const applyTemplate = (tpl: (typeof ROSTER_TEMPLATES)[number]) => {
    const nextMembers: TeamMemberRecord[] = tpl.slugs
      .map((slug, idx) => {
        const city = cities.find((c) => c.citySlug === slug);
        if (!city) return null;
        return {
          id: `tpl-${idx}-${city.citySlug}`,
          name: '',
          role: 'Team member',
          citySlug: city.citySlug,
          ianaTimezone: city.timezone,
          workStart: city.businessHoursStart,
          workEnd: city.businessHoursEnd,
          workdays: [1, 2, 3, 4, 5],
        };
      })
      .filter((item): item is TeamMemberRecord => Boolean(item));
    if (nextMembers.length >= 2) {
      setTeamName(tpl.name);
      setActiveTeamId(null);
      setMembers(nextMembers);
      toast.success(`Loaded "${tpl.name}" template.`);
    }
  };

  const downloadRosterPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 1200, 675);
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 1144, 619);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 18px monospace';
    ctx.fillText('TIMEPILOT TEAM ROSTER', 64, 84);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px sans-serif';
    ctx.fillText(teamName.slice(0, 38), 64, 140);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 20px monospace';
    ctx.fillText(`Date: ${dateStr}   ·   ${members.length} members   ·   ${onlineNowCount} online now`, 64, 178);

    const startY = 236;
    const rowH = 54;
    memberPairs.slice(0, 6).forEach(({ member, baseCity }, idx) => {
      const y = startY + idx * rowH;
      ctx.fillStyle = idx % 2 === 0 ? '#18181b' : '#111113';
      ctx.fillRect(64, y, 1072, 44);
      ctx.fillStyle = '#f4f4f5';
      ctx.font = '600 19px sans-serif';
      ctx.fillText((member.name || baseCity.name).slice(0, 22), 84, y + 29);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '400 17px monospace';
      ctx.fillText(`${baseCity.name} (${member.ianaTimezone})`, 360, y + 29);
      ctx.fillStyle = '#e4e4e7';
      ctx.fillText(`${member.workStart}–${member.workEnd}  ${summarizeWorkdays(member.workdays)}`, 830, y + 29);
    });

    const top = topSlots[0];
    if (top) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 20px monospace';
      ctx.fillText(
        `Best overlap: ${String(top.utcHour).padStart(2, '0')}:${String(top.utcMinute).padStart(2, '0')} UTC (${top.score}/100 ${top.quality})`,
        64,
        604
      );
    }
    ctx.fillStyle = '#71717a';
    ctx.font = '400 16px monospace';
    ctx.fillText('timepilots.netlify.app', 940, 604);

    const link = document.createElement('a');
    link.download = `timepilot-roster-${dateStr}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('PNG roster card downloaded.');
  };

  const launchPollFromTopSlots = () => {
    const slots = topSlots.slice(0, 4).map((s) => {
      const dt = new Date(`${dateStr}T00:00:00Z`);
      dt.setUTCHours(s.utcHour, s.utcMinute, 0, 0);
      return dt.toISOString();
    });
    const params = new URLSearchParams({
      title: `${teamName} Sync`,
      duration: String(duration),
      slots: slots.join(','),
    });
    router.push(`/poll?${params.toString()}`);
  };

  return (
    <div className="space-y-8">
      {/* Saved Rosters & Cloud Sync Status Bar */}
      <Card className="border-neutral-200 dark:border-neutral-800">
        <CardContent className="pt-5 pb-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Saved rosters:
              </span>
              {savedTeams.length === 0 && (
                <span className="text-xs text-muted-foreground">
                  None saved yet — click Save roster below.
                </span>
              )}
              {savedTeams.map((team) => (
                <div
                  key={team.id}
                  className={`inline-flex items-center rounded-md border text-xs overflow-hidden ${
                    activeTeamId === team.id
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-muted/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => loadRoster(team)}
                    className="px-2.5 py-1 font-medium"
                  >
                    {team.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoster(team.id)}
                    aria-label={`Delete ${team.name}`}
                    className="px-1.5 py-1 opacity-70 hover:opacity-100 border-l border-current/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-mono text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {hydrated ? `${onlineNowCount}/${members.length} online now` : '-- online'}
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground">
                <Cloud className="h-3.5 w-3.5" />
                {cloudReady ? 'Cloud sync ready' : 'Local-first (zero login)'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Templates:</span>
            {ROSTER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="border border-border bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-foreground transition-colors"
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="team-name-input" className="text-xs font-medium text-muted-foreground">
                Team / Workspace Name
              </label>
              <input
                id="team-name-input"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="team-notes-input" className="text-xs font-medium text-muted-foreground">
                Team Note / Async Policy
              </label>
              <input
                id="team-notes-input"
                type="text"
                value={teamNotes}
                onChange={(e) => setTeamNotes(e.target.value)}
                placeholder="e.g. Async Looms first, live sync Tue/Thu"
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={handleSaveRoster}>
              <Bookmark className="mr-1.5 h-3.5 w-3.5" />
              Save Roster
            </Button>
            {activeTeamId && (
              <Button size="sm" variant="outline" onClick={handleSaveAsNewRoster}>
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Save Copy
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => copyShareUrl('share')}>
              {copiedKey === 'share' ? (
                <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Share2 className="mr-1.5 h-3.5 w-3.5" />
              )}
              {copiedKey === 'share' ? 'Link Copied' : 'Share URL Hash'}
            </Button>
            <Button size="sm" variant="outline" onClick={launchPollFromTopSlots}>
              <Vote className="mr-1.5 h-3.5 w-3.5" />
              Create Async Poll
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Member / Date / Duration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5" />
            Configure Team Members &amp; Date
          </CardTitle>
          <CardDescription>
            Add up to 8 teammates. Click any member card below to customize name, role, hours, workdays (Mon–Fri or Sun–Thu), or handoff notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_170px_130px] gap-4 items-end">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                Add member city
              </label>
              <CitySearch
                placeholder="Search a city to add..."
                redirectOnClick={false}
                onSelect={handleAddCity}
              />
            </div>
            <div>
              <label htmlFor="team-date" className="text-xs font-medium text-muted-foreground block mb-1.5">
                Date (DST-aware)
              </label>
              <input
                id="team-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label htmlFor="team-duration" className="text-xs font-medium text-muted-foreground block mb-1.5">
                Duration
              </label>
              <select
                id="team-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              >
                {[30, 60, 90, 120].map((min) => (
                  <option key={min} value={min}>
                    {min} min
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Team Clocks & Editable Profiles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5" />
            Team Roster &amp; Live Clocks
          </CardTitle>
          <CardDescription>
            Local offsets computed for {dateStr}. Highlighted days show who is off on that weekday.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {memberPairs.map(({ member, baseCity }) => {
              const isEditing = editingMemberId === member.id;
              const isWorkingDay = member.workdays.includes(selectedDow);
              return (
                <div
                  key={member.id}
                  className="p-4 rounded-lg border border-border bg-muted/20 space-y-3 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm truncate">
                          {member.name || baseCity.name}
                        </span>
                        <span className="text-[11px] rounded border border-border bg-background px-2 py-0.5 text-muted-foreground">
                          {member.role}
                        </span>
                        {!isWorkingDay && (
                          <span className="text-[10px] rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-amber-400">
                            Off {DAY_SHORT[selectedDow]}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5" suppressHydrationWarning>
                        {baseCity.name} ·{' '}
                        {hydrated
                          ? getUTCOffsetString(getTimezoneOffset(member.ianaTimezone, selectedDate))
                          : member.ianaTimezone}{' '}
                        · {member.workStart}–{member.workEnd} ({summarizeWorkdays(member.workdays)})
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyShareUrl(`me-${member.id}`, member)}
                        title="Copy personal availability link"
                        className="rounded p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        {copiedKey === `me-${member.id}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(isEditing ? null : member.id)}
                        className="rounded px-2 py-1 text-[11px] border border-border hover:border-foreground/50 transition-colors"
                      >
                        {isEditing ? 'Done' : 'Edit'}
                      </button>
                      {members.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member.id)}
                          aria-label={`Remove ${member.name || baseCity.name}`}
                          className="rounded p-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <LiveClock city={baseCity} size="sm" />

                  {member.handoffNote && !isEditing && (
                    <p className="text-xs text-muted-foreground border-t border-border pt-2">
                      {member.handoffNote}
                    </p>
                  )}

                  {isEditing && (
                    <div className="border-t border-border pt-3 space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) => updateMember(member.id, { name: e.target.value })}
                          placeholder="Name (optional)"
                          className="h-8 rounded border border-border bg-background px-2.5"
                        />
                        <input
                          type="text"
                          value={member.role}
                          onChange={(e) => updateMember(member.id, { role: e.target.value })}
                          placeholder="Role"
                          className="h-8 rounded border border-border bg-background px-2.5"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1">
                          <span className="text-muted-foreground">Start</span>
                          <input
                            type="time"
                            value={member.workStart}
                            onChange={(e) => updateMember(member.id, { workStart: e.target.value })}
                            className="h-8 w-full rounded border border-border bg-background px-2 font-mono"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-muted-foreground">End</span>
                          <input
                            type="time"
                            value={member.workEnd}
                            onChange={(e) => updateMember(member.id, { workEnd: e.target.value })}
                            className="h-8 w-full rounded border border-border bg-background px-2 font-mono"
                          />
                        </label>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground block">Workdays</span>
                        <div className="flex gap-1">
                          {DAY_LABELS.map((lbl, idx) => {
                            const active = member.workdays.includes(idx);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleWorkday(member.id, idx)}
                                className={`h-7 w-7 rounded border text-[11px] font-mono font-semibold transition-colors ${
                                  active
                                    ? 'border-foreground bg-foreground text-background'
                                    : 'border-border bg-background text-muted-foreground'
                                }`}
                              >
                                {lbl}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={member.handoffNote || ''}
                        onChange={(e) => updateMember(member.id, { handoffNote: e.target.value })}
                        placeholder="Async handoff note (optional)"
                        className="h-8 w-full rounded border border-border bg-background px-2.5"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* UTC Aligned Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Briefcase className="h-5 w-5" />
            Working Hours Timeline (UTC Aligned)
          </CardTitle>
          <CardDescription>
            Each teammate’s custom hours plotted on a 24-hour UTC axis for {dateStr}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {memberPairs.map(({ member, baseCity }) => {
              const segments = getUtcSegments(member, selectedDate);
              return (
                <div key={member.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="font-medium">
                      {member.name ? `${member.name} · ${baseCity.name}` : baseCity.name}
                    </span>
                    <span className="text-muted-foreground font-mono">
                      {member.workStart}–{member.workEnd}
                    </span>
                  </div>
                  <div className="h-7 rounded-md bg-muted relative overflow-hidden">
                    {[0, 6, 12, 18, 24].map((h) => (
                      <div
                        key={h}
                        className="absolute top-0 bottom-0 w-px bg-border"
                        style={{ left: `${(h / 24) * 100}%` }}
                      />
                    ))}
                    {segments.map((seg, idx) => (
                      <div
                        key={idx}
                        className="absolute top-0 bottom-0 bg-foreground/60 rounded-sm"
                        style={{ left: `${seg.left}%`, width: `${seg.width}%` }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] font-mono text-muted-foreground mt-3">
            <span>00:00 UTC</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00 UTC</span>
          </div>
        </CardContent>
      </Card>

      {/* Recommended Windows (TW3-safe /10 opacity classes!) */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="h-5 w-5" />
              Top Recommended Meeting Windows
            </CardTitle>
            <CardDescription>
              Sleep-aware ranking across everyone’s custom working hours.
            </CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={launchPollFromTopSlots}>
            <Vote className="mr-1.5 h-3.5 w-3.5" />
            Turn Top 4 Into Poll
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topSlots.map((slot) => (
              <div
                key={`${slot.utcHour}-${slot.utcMinute}`}
                className="p-4 rounded-lg border border-border bg-muted/20 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold font-mono text-base">
                    {String(slot.utcHour).padStart(2, '0')}:
                    {String(slot.utcMinute).padStart(2, '0')} UTC
                  </span>
                  <Badge
                    variant={
                      slot.quality === 'Excellent'
                        ? 'default'
                        : slot.quality === 'Good'
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {slot.score}/100 · {slot.quality}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {slot.localTimes.map((lt) => (
                    <span
                      key={lt.city}
                      className={`text-xs px-2 py-0.5 rounded border ${
                        lt.band === 'business'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : lt.band === 'awake'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                          : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {lt.city}: {formatLocalSlot(lt)}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{slot.explanation}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Availability Card Exporter */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5" />
              Team Availability Card
            </CardTitle>
            <CardDescription>
              Paste straight into Notion, GitHub READMEs, Linear docs, Slack topics, or onboarding guides.
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            {(['markdown', 'slack', 'plain'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setExportFormat(fmt)}
                className={`rounded border px-2.5 py-1 text-xs capitalize transition-colors ${
                  exportFormat === fmt
                    ? 'border-foreground bg-foreground text-background font-semibold'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-neutral-950 p-4 font-mono text-xs text-neutral-100 leading-relaxed">
            <code>{availabilityExport}</code>
          </pre>
          <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="outline" onClick={downloadRosterPng}>
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Download PNG Card
            </Button>
            <Button size="sm" onClick={copyAvailabilityCard}>
              {copiedKey === 'card' ? (
                <Check className="mr-1.5 h-3.5 w-3.5" />
              ) : (
                <Copy className="mr-1.5 h-3.5 w-3.5" />
              )}
              {copiedKey === 'card' ? 'Copied!' : `Copy ${exportFormat} Card`}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
