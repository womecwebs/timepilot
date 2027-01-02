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
  deleteRemoteRotationEntry,
  fetchRemotePreferences,
  fetchRemoteRotationHistory,
  fetchRemoteSavedSchedules,
  fetchRemoteTeamActivity,
  fetchRemoteTeams,
  fetchRemoteUserPolls,
  fetchRemoteWorkspaceMembers,
  getActiveSupabaseUser,
  inviteRemoteWorkspaceMember,
  isSupabaseAvailable,
  localStorageAdapter,
  logRemoteRotationEntry,
  postRemoteTeamActivity,
  removeRemoteWorkspaceMember,
  saveRemotePreferences,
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

export interface DashboardUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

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
  hasLocalImportData: boolean;
  exitSession: () => Promise<void>;
  setActiveTeamId: (id: string) => void;
  updateClockFormat: (fmt: ClockFormat) => void;
  updateSnippetFormat: (fmt: SnippetFormat) => void;
  togglePinnedCity: (citySlug: string) => void;
  refreshWorkspace: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  postActivity: (actionType: TeamActivityType, message: string) => Promise<void>;
  logRotation: (entry: {
    meetingTitle: string;
    meetingDate: string;
    burdensomeCitySlug: string;
    burdensomeMemberName: string;
    localTimeLabel: string;
  }) => Promise<void>;
  deleteRotation: (id: string) => Promise<void>;
  inviteMember: (email: string, role: WorkspaceMemberRecord['role']) => Promise<void>;
  removeInvite: (id: string) => Promise<void>;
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
  const [hasLocalImportData, setHasLocalImportData] = useState(false);

  const hydrateWorkspace = useCallback(async () => {
    const localPrefs = localStorageAdapter.getPreferences();
    setPreferences(localPrefs);

    const localTeamsCount = localStorageAdapter.listTeams().length;
    const localSchedulesCount = localStorageAdapter.listSavedSchedules().length;
    const localDropsCount = localStorageAdapter.listCreatorDrops().length;
    setHasLocalImportData(localTeamsCount + localSchedulesCount + localDropsCount > 0);

    const [remotePrefs, remoteTeams, remoteSchedules, remotePolls] = await Promise.all([
      fetchRemotePreferences(),
      fetchRemoteTeams(),
      fetchRemoteSavedSchedules(),
      fetchRemoteUserPolls(),
    ]);

    if (remotePrefs?.clockFormat) {
      const merged = localStorageAdapter.savePreferences({ clockFormat: remotePrefs.clockFormat });
      setPreferences(merged);
    }

    setTeams(remoteTeams);
    setActiveTeamId((prev) =>
      prev && remoteTeams.some((t) => t.id === prev) ? prev : remoteTeams[0]?.id ?? null
    );
    setSchedules(remoteSchedules);
    setPolls(remotePolls);

    const teamIds = remoteTeams.map((t) => t.id);
    if (teamIds.length > 0) {
      const [remoteActivity, remoteRotations, remoteInvites] = await Promise.all([
        fetchRemoteTeamActivity(teamIds),
        fetchRemoteRotationHistory(teamIds),
        fetchRemoteWorkspaceMembers(teamIds),
      ]);
      setActivity(remoteActivity);
      setRotations(remoteRotations);
      setInvites(remoteInvites);
    } else {
      setActivity([]);
      setRotations([]);
      setInvites([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const ready = isSupabaseAvailable();
    setSupabaseReady(ready);

    const clearState = () => {
      setUser(null);
      setTeams([]);
      setActiveTeamId(null);
      setPolls([]);
      setSchedules([]);
      setActivity([]);
      setRotations([]);
      setInvites([]);
    };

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
            emailVerified: Boolean(sbUser.email_confirmed_at),
          });
          await hydrateWorkspace();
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
          emailVerified: Boolean(sbUser.email_confirmed_at),
        });
        hydrateWorkspace();
      } else {
        clearState();
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [hydrateWorkspace]);

  // Activate live realtime updates when signed in
  useEffect(() => {
    if (!supabaseReady || !user || !activeTeamId) return;
    return subscribeToTeamRealtime(activeTeamId, () => {
      hydrateWorkspace();
    });
  }, [supabaseReady, user, activeTeamId, hydrateWorkspace]);

  const exitSession = useCallback(async () => {
    await signOutSupabase();
    setUser(null);
    setTeams([]);
    setActiveTeamId(null);
    setPolls([]);
    setSchedules([]);
    setActivity([]);
    setRotations([]);
    setInvites([]);
  }, []);

  const updateClockFormat = useCallback(
    (fmt: ClockFormat) => {
      const next = localStorageAdapter.savePreferences({ clockFormat: fmt });
      setPreferences(next);
      if (user) {
        saveRemotePreferences({ clockFormat: fmt });
      }
    },
    [user]
  );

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
      if (!teamId || !message.trim() || !user) return;
      const created = await postRemoteTeamActivity({
        teamId,
        actorName: user.name || user.email || 'Member',
        actionType,
        message: message.trim(),
      });
      if (created) {
        setActivity((prev) => [created, ...prev]);
      }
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
      if (!teamId || !user) return;
      const created = await logRemoteRotationEntry({ teamId, ...entry });
      if (created) {
        setRotations((prev) => [created, ...prev]);
        const note = await postRemoteTeamActivity({
          teamId,
          actorName: user.name || user.email || 'Member',
          actionType: 'rotation_logged',
          message: `Logged "${entry.meetingTitle}" (${entry.burdensomeMemberName} took ${entry.localTimeLabel}).`,
        });
        if (note) setActivity((prev) => [note, ...prev]);
      }
    },
    [activeTeamId, teams, user]
  );

  const deleteRotation = useCallback(async (id: string) => {
    const ok = await deleteRemoteRotationEntry(id);
    if (ok) {
      setRotations((prev) => prev.filter((r) => r.id !== id));
    }
  }, []);

  const inviteMember = useCallback(
    async (email: string, role: WorkspaceMemberRecord['role']) => {
      const teamId = activeTeamId || teams[0]?.id;
      if (!teamId || !email.includes('@') || !user) return;
      const created = await inviteRemoteWorkspaceMember({ teamId, email, role });
      if (created) {
        setInvites((prev) => [created, ...prev.filter((i) => i.email !== created.email)]);
        const note = await postRemoteTeamActivity({
          teamId,
          actorName: user.name || user.email || 'Member',
          actionType: 'invite_sent',
          message: `Invited ${email.trim().toLowerCase()} as ${role}.`,
        });
        if (note) setActivity((prev) => [note, ...prev]);
      }
    },
    [activeTeamId, teams, user]
  );

  const removeInvite = useCallback(async (id: string) => {
    const ok = await removeRemoteWorkspaceMember(id);
    if (ok) {
      setInvites((prev) => prev.filter((i) => i.id !== id));
    }
  }, []);

  const syncToCloud = useCallback(async () => {
    if (!supabaseReady || !user) {
      return { ok: false, message: 'Sign in is required to sync workspace data.' };
    }
    const res = await syncLocalWorkspaceToCloud();
    if (!res.ok) return { ok: false, message: res.error || 'Sync failed.' };
    await hydrateWorkspace();
    trackDashboardEvent('cloud_sync', 'account');
    return {
      ok: true,
      message: `Imported ${res.teams} team(s), ${res.schedules} schedule(s), and ${res.drops} drop(s) to your account.`,
    };
  }, [supabaseReady, user, hydrateWorkspace]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null,
    [teams, activeTeamId]
  );

  const refreshAuthUser = useCallback(async (): Promise<boolean> => {
    const sbUser = await getActiveSupabaseUser();
    if (!sbUser) return false;
    const verified = Boolean(sbUser.email_confirmed_at);
    setUser({
      id: sbUser.id,
      email: sbUser.email || '',
      name:
        (sbUser.user_metadata?.full_name as string | undefined) ||
        (sbUser.email ? sbUser.email.split('@')[0] : 'Workspace Member'),
      emailVerified: verified,
    });
    return verified;
  }, []);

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
      hasLocalImportData,
      exitSession,
      setActiveTeamId,
      updateClockFormat,
      updateSnippetFormat,
      togglePinnedCity,
      refreshWorkspace: hydrateWorkspace,
      refreshAuthUser,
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
      hasLocalImportData,
      exitSession,
      updateClockFormat,
      updateSnippetFormat,
      togglePinnedCity,
      hydrateWorkspace,
      refreshAuthUser,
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
