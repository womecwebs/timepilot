import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { cities } from '@/lib/timezone-data';
import { localStorageAdapter } from './local-adapter';
import type {
  ClockFormat,
  CreatorDropRecord,
  MeetingPollRecord,
  PollChoice,
  RotationEntryRecord,
  SavedScheduleRecord,
  SnippetFormat,
  TeamActivityRecord,
  TeamActivityType,
  TeamMemberRecord,
  TeamRecord,
  UserPreferences,
  WorkspaceMemberRecord,
} from './types';

const AUTH_UNAVAILABLE_MSG =
  'Cloud authentication is temporarily unavailable. Please try again shortly.';

export function isSupabaseAvailable(): boolean {
  return Boolean(getSupabaseBrowserClient());
}

export async function getActiveSupabaseUser() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user ?? null;
  } catch {
    return null;
  }
}

export function subscribeToSupabaseAuth(
  callback: (
    user: {
      id: string;
      email?: string;
      email_confirmed_at?: string | null;
      user_metadata?: Record<string, unknown>;
    } | null
  ) => void
): () => void {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export async function sendMagicLinkSignIn(
  email: string,
  redirectPath = '/dashboard'
): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const safePath = redirectPath.startsWith('/') ? redirectPath : '/dashboard';
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}${safePath}` : undefined;
  const { error } = await supabase.auth.signInWithOtp({
    email: cleanEmail,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Check your inbox for your secure sign-in link.' };
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Signed in successfully.' };
}

export async function signUpWithPassword(
  email: string,
  password: string,
  fullName?: string
): Promise<{ ok: boolean; message: string; needsVerification?: boolean }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  if (password.length < 8) {
    return { ok: false, message: 'Password must be at least 8 characters.' };
  }
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined;
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      emailRedirectTo: redirectTo,
      data: fullName?.trim() ? { full_name: fullName.trim().slice(0, 120) } : undefined,
    },
  });
  if (error) return { ok: false, message: error.message };
  if (data.session) {
    return {
      ok: true,
      message: 'Account created. Opening your workspace...',
      needsVerification: !data.user?.email_confirmed_at,
    };
  }
  return {
    ok: true,
    message:
      'Account created. Check your inbox (and Spam/Promotions) to confirm your email address.',
    needsVerification: true,
  };
}

export async function resendVerificationEmail(
  email: string
): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined;
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: cleanEmail,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) return { ok: false, message: error.message };
  return {
    ok: true,
    message:
      'Verification email requested. Please check your inbox and Spam/Promotions folder.',
  };
}

export async function sendPasswordResetEmail(
  email: string
): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/dashboard/settings`
      : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
  if (error) return { ok: false, message: error.message };
  return {
    ok: true,
    message: 'If an account exists for that email, a password reset link has been sent.',
  };
}

export async function signInWithGoogleOAuth(): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, message: AUTH_UNAVAILABLE_MSG };
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Redirecting to Google sign-in...' };
}

export async function signOutSupabase() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchRemotePreferences(): Promise<Partial<UserPreferences> | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('clock_format')
    .eq('id', userData.user.id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    clockFormat: data.clock_format === '12h' ? '12h' : '24h',
  };
}

export async function saveRemotePreferences(prefs: {
  clockFormat?: ClockFormat;
  displayName?: string;
}): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return false;
  const updatePayload: Record<string, string> = {};
  if (prefs.clockFormat) updatePayload.clock_format = prefs.clockFormat;
  if (prefs.displayName !== undefined) {
    updatePayload.display_name = prefs.displayName.trim().slice(0, 120);
  }
  const { error } = await supabase
    .from('profiles')
    .update(updatePayload)
    .eq('id', userData.user.id);
  return !error;
}

export async function fetchRemoteTeams(): Promise<TeamRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];

  const { data: teamRows, error } = await supabase
    .from('teams')
    .select('id, owner_id, name, share_slug, notes, updated_at')
    .order('updated_at', { ascending: false });

  if (error || !Array.isArray(teamRows) || teamRows.length === 0) return [];

  const teamIds = teamRows.map((t) => t.id);
  const { data: memberRows } = await supabase
    .from('team_members')
    .select(
      'id, team_id, name, role, city_slug, iana_timezone, work_start, work_end, workdays, handoff_note, sort_order'
    )
    .in('team_id', teamIds)
    .order('sort_order', { ascending: true });

  const membersByTeam = new Map<string, TeamMemberRecord[]>();
  (memberRows || []).forEach((m) => {
    const list = membersByTeam.get(m.team_id) || [];
    list.push({
      id: m.id,
      name: m.name,
      role: m.role || '',
      citySlug: m.city_slug,
      ianaTimezone: m.iana_timezone,
      workStart: m.work_start,
      workEnd: m.work_end,
      workdays: Array.isArray(m.workdays) ? m.workdays : [1, 2, 3, 4, 5],
      handoffNote: m.handoff_note || undefined,
    });
    membersByTeam.set(m.team_id, list);
  });

  return teamRows.map((t) => ({
    id: t.id,
    name: t.name,
    shareSlug: t.share_slug,
    notes: t.notes || undefined,
    members: membersByTeam.get(t.id) || [],
    updatedAt: t.updated_at,
  }));
}

export async function fetchRemoteSavedSchedules(): Promise<SavedScheduleRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await supabase
    .from('saved_schedules')
    .select(
      'id, title, share_token, city_slugs, target_date, duration_minutes, selected_utc_minutes, preferred_snippet_format, created_at, updated_at'
    )
    .eq('owner_id', userData.user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    shareToken: row.share_token,
    citySlugs: Array.isArray(row.city_slugs) ? row.city_slugs : [],
    targetDate: row.target_date,
    durationMinutes: row.duration_minutes,
    selectedUtcMinutes: row.selected_utc_minutes ?? 540,
    preferredSnippetFormat: (row.preferred_snippet_format || 'slack') as SnippetFormat,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  }));
}

export async function fetchRemoteUserPolls(): Promise<MeetingPollRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];

  const { data: pollRows, error } = await supabase
    .from('meeting_polls')
    .select(
      'id, slug, title, description, duration_minutes, candidate_slots, status, finalized_slot, expires_at, created_at, updated_at'
    )
    .eq('owner_id', userData.user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !Array.isArray(pollRows) || pollRows.length === 0) return [];
  const pollIds = pollRows.map((p) => p.id);
  const { data: votes } = await supabase
    .from('poll_votes')
    .select('id, poll_id, voter_name, voter_timezone, choices, created_at')
    .in('poll_id', pollIds)
    .order('created_at', { ascending: true });

  const votesByPoll = new Map<string, MeetingPollRecord['votes']>();
  (votes || []).forEach((v) => {
    const list = votesByPoll.get(v.poll_id) || [];
    list.push({
      id: v.id,
      voterName: v.voter_name,
      voterTimezone: v.voter_timezone,
      choices: (v.choices || {}) as Record<string, PollChoice>,
      createdAt: v.created_at,
    });
    votesByPoll.set(v.poll_id, list);
  });

  return pollRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description ?? undefined,
    durationMinutes: p.duration_minutes,
    candidateSlots: Array.isArray(p.candidate_slots) ? p.candidate_slots : [],
    status: p.status,
    finalizedSlot: p.finalized_slot ?? undefined,
    expiresAt: p.expires_at,
    votes: votesByPoll.get(p.id) || [],
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }));
}

export async function fetchRemoteTeamActivity(teamIds: string[]): Promise<TeamActivityRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || teamIds.length === 0) return [];

  const { data, error } = await supabase
    .from('team_activity')
    .select('id, team_id, actor_name, action_type, message, created_at')
    .in('team_id', teamIds)
    .order('created_at', { ascending: false })
    .limit(60);

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    teamId: row.team_id,
    actorName: row.actor_name,
    actionType: row.action_type as TeamActivityType,
    message: row.message,
    createdAt: row.created_at,
  }));
}

export async function fetchRemoteRotationHistory(
  teamIds: string[]
): Promise<RotationEntryRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || teamIds.length === 0) return [];

  const { data, error } = await supabase
    .from('rotation_history')
    .select(
      'id, team_id, meeting_title, meeting_date, burdensome_city_slug, burdensome_member_name, local_time_label, created_at'
    )
    .in('team_id', teamIds)
    .order('meeting_date', { ascending: false })
    .limit(100);

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    teamId: row.team_id,
    meetingTitle: row.meeting_title,
    meetingDate: row.meeting_date,
    burdensomeCitySlug: row.burdensome_city_slug,
    burdensomeMemberName: row.burdensome_member_name,
    localTimeLabel: row.local_time_label,
    createdAt: row.created_at,
  }));
}

export async function fetchRemoteWorkspaceMembers(
  teamIds: string[]
): Promise<WorkspaceMemberRecord[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || teamIds.length === 0) return [];

  const { data, error } = await supabase
    .from('workspace_members')
    .select('id, team_id, invited_email, role, status, created_at')
    .in('team_id', teamIds)
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    teamId: row.team_id,
    email: row.invited_email,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function syncLocalTeamsToSupabase(teams: TeamRecord[]): Promise<{
  syncedCount: number;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { syncedCount: 0, error: AUTH_UNAVAILABLE_MSG };

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return { syncedCount: 0, error: 'Sign in required before syncing.' };

  let syncedCount = 0;
  for (const team of teams) {
    const { data: teamRow, error: teamErr } = await supabase
      .from('teams')
      .upsert(
        {
          owner_id: userId,
          name: team.name.slice(0, 120),
          share_slug: team.shareSlug,
          notes: team.notes ? team.notes.slice(0, 500) : null,
          is_public: false,
        },
        { onConflict: 'share_slug' }
      )
      .select('id')
      .single();

    if (teamErr || !teamRow) continue;

    await supabase.from('team_members').delete().eq('team_id', teamRow.id);

    if (team.members.length > 0) {
      await supabase.from('team_members').insert(
        team.members.map((m, idx) => ({
          team_id: teamRow.id,
          name: (m.name || m.role || 'Member').slice(0, 100),
          role: m.role ? m.role.slice(0, 80) : null,
          city_slug: m.citySlug,
          iana_timezone: m.ianaTimezone,
          work_start: m.workStart,
          work_end: m.workEnd,
          workdays: m.workdays,
          handoff_note: m.handoffNote ? m.handoffNote.slice(0, 280) : null,
          sort_order: idx,
        }))
      );
    }
    syncedCount += 1;
  }

  return { syncedCount };
}

export async function syncLocalWorkspaceToCloud(): Promise<{
  ok: boolean;
  teams: number;
  schedules: number;
  drops: number;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, teams: 0, schedules: 0, drops: 0, error: AUTH_UNAVAILABLE_MSG };
  }
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    return { ok: false, teams: 0, schedules: 0, drops: 0, error: 'Sign in required.' };
  }

  const localTeams = localStorageAdapter.listTeams();
  const teamResult = await syncLocalTeamsToSupabase(localTeams);

  const localSchedules: SavedScheduleRecord[] = localStorageAdapter.listSavedSchedules();
  let schedules = 0;
  for (const s of localSchedules) {
    const { error } = await supabase.from('saved_schedules').insert({
      owner_id: userId,
      title: s.title.slice(0, 140),
      city_slugs: s.citySlugs.slice(0, 12),
      target_date: s.targetDate,
      duration_minutes: s.durationMinutes,
      selected_utc_minutes: s.selectedUtcMinutes,
      preferred_snippet_format: s.preferredSnippetFormat,
      is_public: false,
    });
    if (!error) schedules += 1;
  }

  const localDrops: CreatorDropRecord[] = localStorageAdapter.listCreatorDrops();
  let drops = 0;
  for (const d of localDrops) {
    const hostTimezone =
      cities.find((c) => c.citySlug === d.hostCitySlug)?.timezone || 'UTC';
    const { error } = await supabase.from('creator_drops').insert({
      owner_id: userId,
      title: d.title.slice(0, 140),
      platform: d.platform,
      event_utc: new Date(d.eventUnix * 1000).toISOString(),
      host_timezone: hostTimezone,
      audience_cities: d.audienceCitySlugs,
      template_note: d.note ? d.note.slice(0, 400) : null,
      is_public: true,
    });
    if (!error) drops += 1;
  }

  return { ok: true, teams: teamResult.syncedCount, schedules, drops };
}

export async function postRemoteTeamActivity(payload: {
  teamId: string;
  actorName: string;
  actionType: TeamActivityType;
  message: string;
}): Promise<TeamActivityRecord | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data, error } = await supabase
    .from('team_activity')
    .insert({
      team_id: payload.teamId,
      actor_user_id: userData.user.id,
      actor_name: payload.actorName.slice(0, 100),
      action_type: payload.actionType,
      message: payload.message.slice(0, 500),
    })
    .select('id, team_id, actor_name, action_type, message, created_at')
    .single();

  if (error || !data) return null;
  return {
    id: data.id,
    teamId: data.team_id,
    actorName: data.actor_name,
    actionType: data.action_type,
    message: data.message,
    createdAt: data.created_at,
  };
}

export async function logRemoteRotationEntry(
  entry: Omit<RotationEntryRecord, 'id' | 'createdAt'>
): Promise<RotationEntryRecord | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data, error } = await supabase
    .from('rotation_history')
    .insert({
      team_id: entry.teamId,
      meeting_title: entry.meetingTitle.slice(0, 140),
      meeting_date: entry.meetingDate,
      burdensome_city_slug: entry.burdensomeCitySlug,
      burdensome_member_name: entry.burdensomeMemberName.slice(0, 100),
      local_time_label: entry.localTimeLabel.slice(0, 40),
      logged_by: userData.user.id,
    })
    .select('*')
    .single();

  if (error || !data) return null;
  return {
    id: data.id,
    teamId: data.team_id,
    meetingTitle: data.meeting_title,
    meetingDate: data.meeting_date,
    burdensomeCitySlug: data.burdensome_city_slug,
    burdensomeMemberName: data.burdensome_member_name,
    localTimeLabel: data.local_time_label,
    createdAt: data.created_at,
  };
}

export async function deleteRemoteRotationEntry(id: string): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const { error } = await supabase.from('rotation_history').delete().eq('id', id);
  return !error;
}

export async function inviteRemoteWorkspaceMember(payload: {
  teamId: string;
  email: string;
  role: WorkspaceMemberRecord['role'];
}): Promise<WorkspaceMemberRecord | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data, error } = await supabase
    .from('workspace_members')
    .upsert(
      {
        team_id: payload.teamId,
        invited_email: payload.email.trim().toLowerCase().slice(0, 254),
        role: payload.role,
        status: 'pending',
        invited_by: userData.user.id,
      },
      { onConflict: 'team_id,invited_email' }
    )
    .select('*')
    .single();

  if (error || !data) return null;
  return {
    id: data.id,
    teamId: data.team_id,
    email: data.invited_email,
    role: data.role,
    status: data.status,
    createdAt: data.created_at,
  };
}

export async function removeRemoteWorkspaceMember(id: string): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const { error } = await supabase.from('workspace_members').delete().eq('id', id);
  return !error;
}

export function subscribeToTeamRealtime(
  teamId: string,
  onChange: (table: 'team_activity' | 'team_members' | 'poll_votes') => void
): () => void {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || !teamId) return () => {};

  const channel = supabase
    .channel(`timepilot-team-${teamId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'team_activity', filter: `team_id=eq.${teamId}` },
      () => onChange('team_activity')
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'team_members', filter: `team_id=eq.${teamId}` },
      () => onChange('team_members')
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function fetchRemotePoll(slug: string): Promise<MeetingPollRecord | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const { data: poll } = await supabase
    .from('meeting_polls')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!poll) return null;

  const { data: votes } = await supabase
    .from('poll_votes')
    .select('*')
    .eq('poll_id', poll.id)
    .order('created_at', { ascending: true });

  return {
    id: poll.id,
    slug: poll.slug,
    title: poll.title,
    description: poll.description ?? undefined,
    durationMinutes: poll.duration_minutes,
    candidateSlots: Array.isArray(poll.candidate_slots) ? poll.candidate_slots : [],
    status: poll.status,
    finalizedSlot: poll.finalized_slot ?? undefined,
    expiresAt: poll.expires_at,
    votes: Array.isArray(votes)
      ? votes.map((v) => ({
          id: v.id,
          voterName: v.voter_name,
          voterTimezone: v.voter_timezone,
          choices: (v.choices || {}) as Record<string, PollChoice>,
          createdAt: v.created_at,
        }))
      : [],
    createdAt: poll.created_at,
    updatedAt: poll.updated_at,
  };
}
