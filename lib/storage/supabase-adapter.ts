import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { cities } from '@/lib/timezone-data';
import { localStorageAdapter } from './local-adapter';
import type {
  CreatorDropRecord,
  MeetingPollRecord,
  PollChoice,
  RotationEntryRecord,
  SavedScheduleRecord,
  TeamActivityRecord,
  TeamActivityType,
  TeamRecord,
  WorkspaceMemberRecord,
} from './types';

/**
 * Supabase Auth, Database & Realtime adapter mapped cleanly to:
 *   supabase/migrations/20261228000001_initial_schema.sql
 *   supabase/migrations/20261228000002_rls_policies.sql
 *   supabase/migrations/20261229000003_dashboard_collaboration.sql
 *
 * Gracefully degrades to null/unavailable when NEXT_PUBLIC_SUPABASE_URL
 * or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (legacy: NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured.
 */

export function isSupabaseAvailable(): boolean {
  return Boolean(getSupabaseBrowserClient());
}

export async function getActiveSupabaseUser() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export function subscribeToSupabaseAuth(
  callback: (user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => void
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
  if (!supabase) {
    return {
      ok: false,
      message:
        'Supabase keys are not configured yet. Use Local Sandbox Preview or add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...).',
    };
  }
  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}${redirectPath}`
      : undefined;
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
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
  if (!supabase) {
    return { ok: false, message: 'Supabase is not configured in this environment yet.' };
  }
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Signed in successfully.' };
}

export async function signUpWithPassword(
  email: string,
  password: string,
  fullName?: string
): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, message: 'Supabase is not configured in this environment yet.' };
  }
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined;
  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: redirectTo,
      data: fullName?.trim() ? { full_name: fullName.trim() } : undefined,
    },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Account created. Check your email to verify if required.' };
}

export async function signInWithGoogleOAuth(): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, message: 'Supabase is not configured in this environment yet.' };
  }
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

export async function syncLocalTeamsToSupabase(teams: TeamRecord[]): Promise<{
  syncedCount: number;
  error?: string;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { syncedCount: 0, error: 'Supabase not configured.' };

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return { syncedCount: 0, error: 'Sign in required before cloud sync.' };

  let syncedCount = 0;
  for (const team of teams) {
    const { data: teamRow, error: teamErr } = await supabase
      .from('teams')
      .upsert(
        {
          owner_id: userId,
          name: team.name,
          share_slug: team.shareSlug,
          notes: team.notes || null,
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
          name: m.name || m.role || 'Member',
          role: m.role || null,
          city_slug: m.citySlug,
          iana_timezone: m.ianaTimezone,
          work_start: m.workStart,
          work_end: m.workEnd,
          workdays: m.workdays,
          handoff_note: m.handoffNote || null,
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
    return { ok: false, teams: 0, schedules: 0, drops: 0, error: 'Supabase not configured.' };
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
      title: s.title,
      city_slugs: s.citySlugs,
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
      title: d.title,
      platform: d.platform,
      event_utc: new Date(d.eventUnix * 1000).toISOString(),
      host_timezone: hostTimezone,
      audience_cities: d.audienceCitySlugs,
      template_note: d.note || null,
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
        invited_email: payload.email.trim().toLowerCase(),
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
