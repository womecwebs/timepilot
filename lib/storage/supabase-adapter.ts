import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { cities } from '@/lib/timezone-data';
import { localStorageAdapter } from './local-adapter';
import type {
  CreatorDropRecord,
  MeetingPollRecord,
  PollChoice,
  SavedScheduleRecord,
  TeamRecord,
} from './types';

/**
 * Opt-in Supabase cloud sync helper mapped directly to:
 *   supabase/migrations/20261228000001_initial_schema.sql
 *   supabase/migrations/20261228000002_rls_policies.sql
 *
 * UI components stay local-first (zero login wall) and call these helpers
 * only when the owner connects a Supabase project and a user signs in.
 */

export async function getActiveSupabaseUser() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function sendMagicLinkSignIn(email: string): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      message: 'Cloud sync is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to activate.',
    };
  }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: typeof window !== 'undefined' ? window.location.href : undefined,
    },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'Check your email for the sign-in link.' };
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
