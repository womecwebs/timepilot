'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Send, Trash2, UserPlus } from 'lucide-react';
import { cities } from '@/lib/timezone-data';
import { useDashboard } from './dashboard-provider';

export function TeamCollabPanel() {
  const {
    activeTeam,
    activity,
    rotations,
    invites,
    postActivity,
    logRotation,
    deleteRotation,
    inviteMember,
    removeInvite,
  } = useDashboard();

  const [handoffText, setHandoffText] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [memberName, setMemberName] = useState('');
  const [timeLabel, setTimeLabel] = useState('21:30');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer'>('editor');

  const teamActivity = useMemo(
    () => activity.filter((a) => !activeTeam || a.teamId === activeTeam.id).slice(0, 15),
    [activity, activeTeam]
  );

  const teamRotations = useMemo(
    () => rotations.filter((r) => !activeTeam || r.teamId === activeTeam.id),
    [rotations, activeTeam]
  );

  const teamInvites = useMemo(
    () => invites.filter((i) => !activeTeam || i.teamId === activeTeam.id),
    [invites, activeTeam]
  );

  const tally = useMemo(() => {
    const counts = new Map<string, number>();
    activeTeam?.members.forEach((m) => counts.set(m.name || m.role, 0));
    teamRotations.forEach((r) => {
      counts.set(r.burdensomeMemberName, (counts.get(r.burdensomeMemberName) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => a[1] - b[1]);
  }, [activeTeam, teamRotations]);

  const handleHandoff = async (e: FormEvent) => {
    e.preventDefault();
    if (!handoffText.trim()) return;
    await postActivity('handoff_note', handoffText);
    setHandoffText('');
  };

  const handleLogRotation = async (e: FormEvent) => {
    e.preventDefault();
    if (!meetingTitle.trim() || !activeTeam) return;
    const chosen =
      activeTeam.members.find((m) => (m.name || m.role) === memberName) ||
      activeTeam.members[0];
    if (!chosen) return;
    const cityName = cities.find((c) => c.citySlug === chosen.citySlug)?.name || chosen.citySlug;
    await logRotation({
      meetingTitle: meetingTitle.trim(),
      meetingDate: new Date().toISOString().slice(0, 10),
      burdensomeCitySlug: chosen.citySlug,
      burdensomeMemberName: chosen.name || chosen.role || cityName,
      localTimeLabel: timeLabel.trim() || 'Off-hour',
    });
    setMeetingTitle('');
  };

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.includes('@')) return;
    await inviteMember(inviteEmail, inviteRole);
    setInviteEmail('');
  };

  return (
    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 border-t border-white/10 pt-8">
      {/* Live Handoff Notes & Activity Log */}
      <div className="xl:col-span-2 border border-white/10 bg-neutral-900/50 p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-white">Team activity &amp; handoff notes</h2>
          <p className="text-xs text-neutral-400">
            Shared timeline of roster edits, polls, rotation logs, and shift handoff updates.
          </p>
        </div>

        <form onSubmit={handleHandoff} className="flex gap-2">
          <input
            value={handoffText}
            onChange={(e) => setHandoffText(e.target.value)}
            placeholder="Add a handoff update for the next timezone..."
            className="h-10 min-w-0 flex-1 border border-white/20 bg-neutral-950 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-white px-4 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Post note</span>
          </button>
        </form>

        <div className="divide-y divide-white/10 max-h-[340px] overflow-y-auto">
          {teamActivity.length === 0 ? (
            <p className="py-6 text-sm text-neutral-400">
              No activity logged for this team yet.
            </p>
          ) : (
            teamActivity.map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-white">{item.actorName}</span>
                  <span className="mx-2 text-neutral-600" aria-hidden="true">·</span>
                  <span className="text-sm text-neutral-300">{item.message}</span>
                </div>
                <time className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-500">
                  {new Date(item.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Column: Fairness Rotation + Collaborator Invites */}
      <div className="space-y-6">
        <div className="border border-white/10 bg-neutral-900/50 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Rotation fairness</h2>
            <p className="text-xs text-neutral-400">
              Track who took the early or late call so burden stays balanced.
            </p>
          </div>

          {tally.length > 0 && (
            <div className="space-y-1.5 border-y border-white/10 py-3 text-xs">
              {tally.map(([name, count], idx) => (
                <div key={name} className="flex items-center justify-between gap-2">
                  <span className={idx === 0 ? 'text-green-400 font-medium' : 'text-neutral-300'}>
                    {name}{idx === 0 ? ' (next priority)' : ''}
                  </span>
                  <span className="font-mono tabular-nums text-neutral-400">
                    {count} off-hr
                  </span>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleLogRotation} className="space-y-2.5">
            <input
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="Meeting name (e.g. Sprint Review)"
              className="h-9 w-full border border-white/20 bg-neutral-950 px-3 text-xs text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={memberName || activeTeam?.members[0]?.name || ''}
                onChange={(e) => setMemberName(e.target.value)}
                className="h-9 border border-white/20 bg-neutral-950 px-2 text-xs text-white focus:border-white focus:outline-none"
              >
                {(activeTeam?.members || []).map((m) => {
                  const label = m.name || m.role;
                  return (
                    <option key={m.id} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <input
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                placeholder="22:00 JST"
                className="h-9 border border-white/20 bg-neutral-950 px-2.5 text-xs font-mono text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-9 w-full border border-white/20 bg-white/10 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              Log off-hour call
            </button>
          </form>

          {teamRotations.length > 0 && (
            <div className="space-y-1.5 pt-2">
              {teamRotations.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 text-[11px] text-neutral-400">
                  <span className="truncate">
                    {r.meetingTitle} · {r.burdensomeMemberName} ({r.localTimeLabel})
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteRotation(r.id)}
                    aria-label="Remove rotation log"
                    className="text-neutral-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Invite Collaborators */}
        <div className="border border-white/10 bg-neutral-900/50 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Invite collaborators</h2>
            <p className="text-xs text-neutral-400">
              Add editors or viewers to collaborate inside this team workspace.
            </p>
          </div>
          <form onSubmit={handleInvite} className="space-y-2">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="h-9 w-full border border-white/20 bg-neutral-950 px-3 text-xs text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'editor' | 'viewer')}
                className="h-9 flex-1 border border-white/20 bg-neutral-950 px-2 text-xs text-white focus:border-white focus:outline-none"
              >
                <option value="editor">Editor (can edit &amp; post)</option>
                <option value="viewer">Viewer (read-only)</option>
              </select>
              <button
                type="submit"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 bg-white px-3 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Invite</span>
              </button>
            </div>
          </form>

          {teamInvites.length > 0 && (
            <ul className="divide-y divide-white/10 text-xs">
              {teamInvites.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-white">{inv.email}</p>
                    <p className="text-[11px] text-neutral-500">
                      {inv.role} · {inv.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeInvite(inv.id)}
                    aria-label={`Remove ${inv.email}`}
                    className="text-neutral-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
