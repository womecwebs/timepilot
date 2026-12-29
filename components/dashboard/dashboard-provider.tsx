'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  getActiveSupabaseUser,
  isSupabaseAvailable,
  localStorageAdapter,
  logRemoteRotationEntry,
  inviteRemoteWorkspaceMember,
  postRemoteTeamActivity,
  signOutSupabase,
  subscribeToSupabaseAuth,
  subscribeToTeamRealtime,
  syncLocalWorkspaceToCloud,
  type ClockFormat,
  type MeetingPollRecord,
  type RotationEntryRecord,
  type SavedScheduleRecord,
  type SnippetFormat,
  type TeamActivityRecord,
  type TeamActivityType,
  type TeamRecord,
  type UserPreferences,
  type WorkspaceMemberRecord,
} from '@/lib/storage';
import { trackDashboardEvent } from '@/lib/analytics';

const SANDBOX_KEY = 'timepilot-dashboard-sandbox';

export interface DashboardUser {
  id: string;
  email: string;
  name: string;
  mode: 'supabase' | 'sandbox';
}

const STARTER_TEAM_SEED: Omit<TeamRecord, 'id' | 'shareSlug' | 'updatedAt'> = {
  name: 'Global Product Team',
  notes: 'Core overlap 13:00–15:00 UTC. Keep Tuesdays async where possible.',
  members: [
    {
      id: 'seed-nyc',
      name: 'Maya Chen',
      role: 'Product Lead',
      citySlug: 'new-york',
      ianaTimezone: 'America/New_York',
      workStart: '09:00',
      workEnd: '17:00',
      workdays: [1, 2, 3, 4, 5],
      handoffNote: 'Reviews specs before 11:00 EST.',
    },
    {
      id: 'seed-lon',
      name: 'Oliver Grant',
      role: 'Engineering',
      citySlug: 'london',
      ianaTimezone: 'Europe/London',
      workStart: '09:00',
      workEnd: '17:30',
      workdays: [1, 2, 3, 4, 5],
      handoffNote: 'Main sync host window 13:00–15:00 GMT.',
    },
    {
      id: 'seed-dxb',
      name: 'Nadia Al-Mansoor',
      role: 'Operations',
      citySlug: 'dubai',
      ianaTimezone: 'Asia/Dubai',
      workStart: '09:00',
      workEnd: '17:00',
      workdays: [0, 1, 2, 3, 4],
      handoffNote: 'Sunday–Thursday schedule.',
    },
    {
      id: 'seed-tyo',
      name: 'Kenji Sato',
      role: 'Design Systems',
      citySlug: 'tokyo',
      ianaTimezone: 'Asia/Tokyo',
      workStart: '09:30',
      workEnd: '18:00',
      workdays: [1, 2, 3, 4, 5],
      handoffNote: 'Async video updates preferred after 18:00 JST.',
    },
  ],
};

interface DashboardContextValue {
  loading: boolean;
  supabaseReady: boolean;
  user: DashboardUser | null;
  preferences: UserPreferences;
  teams: TeamRecord[];
  activeTeamId: string | null;
  activeTeam: TeamRecord | null;
  polls: MeetingPollRecord[];
  schedules: SavedScheduleRecord[];
  activity: TeamActivityRecord[];
  rotations: RotationEntryRecord[];
  invites: WorkspaceMemberRecord[];
  enterSandbox: () => void;
  exitSession: () => Promise<void>;
  setActiveTeamId: (id: string) => void;
  updateClockFormat: (fmt: ClockFormat) => void;
  updateSnippetFormat: (fmt: SnippetFormat) => void;
  togglePinnedCity: (citySlug: string) => void;
  refreshWorkspace: () => void;
  postActivity: (actionType: TeamActivityType, message: string) => Promise<void>;
  logRotation: (entry: {
    meetingTitle: string;
    meetingDate: string;
    burdensomeCitySlug: string;
    burdensomeMemberName: string;
    localTimeLabel: string;
  }) => Promise<void>;
  deleteRotation: (id: string) => void;
  inviteMember: (email: string, role: WorkspaceMemberRecord['role']) => Promise<void>;
  removeInvite: (id: string) => void;
  syncToCloud: () => Promise<{ ok: boolean; message: string }>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [supabaseReady, setSupabaseReady] = useState(false);
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>({
    clockFormat: '24h',
    preferredSnippetFormat: 'slack',
    pinnedCitySlugs: ['new-york', 'london', 'dubai', 'tokyo'],
  });
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [polls, setPolls] = useState<MeetingPollRecord[]>([]);
  const [schedules, setSchedules] = useState<SavedScheduleRecord[]>([]);
  const [activity, setActivity] = useState<TeamActivityRecord[]>([]);
  const [rotations, setRotations] = useState<RotationEntryRecord[]>([]);
  const [invites, setInvites] = useState<WorkspaceMemberRecord[]>([]);

  const hydrateFromLocal = useCallback(() => {
    const prefs = localStorageAdapter.getPreferences();
    setPreferences(prefs);

    let localTeams = localStorageAdapter.listTeams();
    if (localTeams.length === 0) {
      const seeded = localStorageAdapter.saveTeam(STARTER_TEAM_SEED);
      localTeams = [seeded];
      localStorageAdapter.addTeamActivity({
        teamId: seeded.id,
        actorName: 'TimePilot Workspace',
        actionType: 'team_saved',
        message: 'Created starter Global Product Team across New York, London, Dubai, and Tokyo.',
      });
      localStorageAdapter.addRotationEntry({
        teamId: seeded.id,
        meetingTitle: 'Weekly Architecture Sync',
        meetingDate: new Date().toISOString().slice(0, 10),
        burdensomeCitySlug: 'tokyo',
        burdensomeMemberName: 'Kenji Sato',
        localTimeLabel: '22:00 JST',
      });
    }

    setTeams(localTeams);
    setActiveTeamId((prev) =>
      prev && localTeams.some((t) => t.id === prev) ? prev : localTeams[0]?.id ?? null
    );
    setPolls(localStorageAdapter.listPolls());
    setSchedules(localStorageAdapter.listSavedSchedules());
    setActivity(localStorageAdapter.listTeamActivity());
    setRotations(localStorageAdapter.listRotationHistory());
    setInvites(localStorageAdapter.listWorkspaceMembers());
  }, []);

  useEffect(() => {
    let active = true;
    const ready = isSupabaseAvailable();
    setSupabaseReady(ready);
    hydrateFromLocal();

    const init = async () => {
      if (ready) {
        const sbUser = await getActiveSupabaseUser();
        if (active && sbUser) {
          setUser({
            id: sbUser.id,
            email: sbUser.email || '',
            name:
              (sbUser.user_metadata?.full_name as string | undefined) ||
              (sbUser.email ? sbUser.email.split('@')[0] : 'Workspace Member'),
            mode: 'supabase',
          });
          setLoading(false);
          return;
        }
      }

      if (active && typeof window !== 'undefined') {
        const sandboxOn = window.localStorage.getItem(SANDBOX_KEY) === '1';
        if (sandboxOn) {
          setUser({
            id: 'local-sandbox-user',
            email: 'sandbox@local.timepilot',
            name: 'Local Sandbox',
            mode: 'sandbox',
          });
        }
      }
      if (active) setLoading(false);
    };

    init();

    const unsub = subscribeToSupabaseAuth((sbUser) => {
      if (!active) return;
      if (sbUser) {
        setUser({
          id: sbUser.id,
          email: sbUser.email || '',
          name:
            (sbUser.user_metadata?.full_name as string | undefined) ||
            (sbUser.email ? sbUser.email.split('@')[0] : 'Workspace Member'),
          mode: 'supabase',
        });
      } else {
        setUser((prev) => (prev?.mode === 'supabase' ? null : prev));
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [hydrateFromLocal]);

  // Activate live Supabase Realtime updates when connected and signed in
  useEffect(() => {
    if (!supabaseReady || user?.mode !== 'supabase' || !activeTeamId) return;
    return subscribeToTeamRealtime(activeTeamId, () => {
      hydrateFromLocal();
    });
  }, [supabaseReady, user?.mode, activeTeamId, hydrateFromLocal]);

  const enterSandbox = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SANDBOX_KEY, '1');
    }
    hydrateFromLocal();
    setUser({
      id: 'local-sandbox-user',
      email: 'sandbox@local.timepilot',
      name: 'Local Sandbox',
      mode: 'sandbox',
    });
    trackDashboardEvent('enter_sandbox', 'sandbox');
  }, [hydrateFromLocal]);

  const exitSession = useCallback(async () => {
    if (user?.mode === 'supabase') {
      await signOutSupabase();
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SANDBOX_KEY);
    }
    setUser(null);
  }, [user?.mode]);

  const updateClockFormat = useCallback((fmt: ClockFormat) => {
    const next = localStorageAdapter.savePreferences({ clockFormat: fmt });
    setPreferences(next);
  }, []);

  const updateSnippetFormat = useCallback((fmt: SnippetFormat) => {
    const next = localStorageAdapter.savePreferences({ preferredSnippetFormat: fmt });
    setPreferences(next);
  }, []);

  const togglePinnedCity = useCallback((citySlug: string) => {
    const current = localStorageAdapter.getPreferences().pinnedCitySlugs;
    const exists = current.includes(citySlug);
    const pinnedCitySlugs = exists
      ? current.filter((c) => c !== citySlug)
      : [...current, citySlug].slice(0, 8);
    const next = localStorageAdapter.savePreferences({ pinnedCitySlugs });
    setPreferences(next);
  }, []);

  const postActivity = useCallback(
    async (actionType: TeamActivityType, message: string) => {
      const teamId = activeTeamId || teams[0]?.id;
      if (!teamId || !message.trim()) return;
      const actorName = user?.name || 'You';
      localStorageAdapter.addTeamActivity({
        teamId,
        actorName,
        actionType,
        message: message.trim(),
      });
      if (user?.mode === 'supabase') {
        await postRemoteTeamActivity({
          teamId,
          actorName,
          actionType,
          message: message.trim(),
        });
      }
      setActivity(localStorageAdapter.listTeamActivity());
    },
    [activeTeamId, teams, user]
  );

  const logRotation = useCallback(
    async (entry: {
      meetingTitle: string;
      meetingDate: string;
      burdensomeCitySlug: string;
      burdensomeMemberName: string;
      localTimeLabel: string;
    }) => {
      const teamId = activeTeamId || teams[0]?.id;
      if (!teamId) return;
      localStorageAdapter.addRotationEntry({
        teamId,
        ...entry,
      });
      localStorageAdapter.addTeamActivity({
        teamId,
        actorName: user?.name || 'You',
        actionType: 'rotation_logged',
        message: `Logged "${entry.meetingTitle}" (${entry.burdensomeMemberName} took ${entry.localTimeLabel}).`,
      });
      if (user?.mode === 'supabase') {
        await logRemoteRotationEntry({ teamId, ...entry });
      }
      setRotations(localStorageAdapter.listRotationHistory());
      setActivity(localStorageAdapter.listTeamActivity());
    },
    [activeTeamId, teams, user]
  );

  const deleteRotation = useCallback((id: string) => {
    localStorageAdapter.deleteRotationEntry(id);
    setRotations(localStorageAdapter.listRotationHistory());
  }, []);

  const inviteMember = useCallback(
    async (email: string, role: WorkspaceMemberRecord['role']) => {
      const teamId = activeTeamId || teams[0]?.id;
      if (!teamId || !email.includes('@')) return;
      localStorageAdapter.inviteWorkspaceMember({ teamId, email, role });
      localStorageAdapter.addTeamActivity({
        teamId,
        actorName: user?.name || 'You',
        actionType: 'invite_sent',
        message: `Invited ${email.trim().toLowerCase()} as ${role}.`,
      });
      if (user?.mode === 'supabase') {
        await inviteRemoteWorkspaceMember({ teamId, email, role });
      }
      setInvites(localStorageAdapter.listWorkspaceMembers());
      setActivity(localStorageAdapter.listTeamActivity());
    },
    [activeTeamId, teams, user]
  );

  const removeInvite = useCallback((id: string) => {
    localStorageAdapter.removeWorkspaceMember(id);
    setInvites(localStorageAdapter.listWorkspaceMembers());
  }, []);

  const syncToCloud = useCallback(async () => {
    if (!supabaseReady) {
      return {
        ok: false,
        message:
          'Connect NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) to activate cloud sync.',
      };
    }
    if (user?.mode !== 'supabase') {
      return { ok: false, message: 'Sign in with Supabase before syncing local data to the cloud.' };
    }
    const res = await syncLocalWorkspaceToCloud();
    if (!res.ok) return { ok: false, message: res.error || 'Sync failed.' };
    trackDashboardEvent('cloud_sync', 'supabase');
    return {
      ok: true,
      message: `Synced ${res.teams} team(s), ${res.schedules} schedule(s), and ${res.drops} drop(s).`,
    };
  }, [supabaseReady, user?.mode]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId]
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      loading,
      supabaseReady,
      user,
      preferences,
      teams,
      activeTeamId,
      activeTeam,
      polls,
      schedules,
      activity,
      rotations,
      invites,
      enterSandbox,
      exitSession,
      setActiveTeamId,
      updateClockFormat,
      updateSnippetFormat,
      togglePinnedCity,
      refreshWorkspace: hydrateFromLocal,
      postActivity,
      logRotation,
      deleteRotation,
      inviteMember,
      removeInvite,
      syncToCloud,
    }),
    [
      loading,
      supabaseReady,
      user,
      preferences,
      teams,
      activeTeamId,
      activeTeam,
      polls,
      schedules,
      activity,
      rotations,
      invites,
      enterSandbox,
      exitSession,
      updateClockFormat,
      updateSnippetFormat,
      togglePinnedCity,
      hydrateFromLocal,
      postActivity,
      logRotation,
      deleteRotation,
      inviteMember,
      removeInvite,
      syncToCloud,
    ]
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
