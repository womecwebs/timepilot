/**
 * Persistence adapter contract for TimePilot.
 *
 * Local-first by default via LocalStorageAdapter (zero login required).
 * SupabaseStorageAdapter implements this exact interface backed by
 * /supabase/migrations/* so cloud sync activates with zero UI rewrites.
 */

export type ClockFormat = '12h' | '24h';
export type SnippetFormat = 'slack' | 'discord' | 'email' | 'markdown';
export type PollChoice = 'yes' | 'maybe' | 'no';

export interface UserPreferences {
  clockFormat: ClockFormat;
  preferredSnippetFormat: SnippetFormat;
  pinnedCitySlugs: string[];
}

export interface SavedScheduleRecord {
  id: string;
  title: string;
  citySlugs: string[];
  targetDate: string; // YYYY-MM-DD
  durationMinutes: number;
  selectedUtcMinutes: number | null;
  preferredSnippetFormat: SnippetFormat;
  updatedAt: string;
}

export interface CreatorDropRecord {
  id: string;
  title: string;
  platform: 'youtube' | 'twitch' | 'kick' | 'tiktok' | 'instagram' | 'launch' | 'other';
  eventUnix: number;
  hostCitySlug: string;
  audienceCitySlugs: string[];
  note?: string;
  updatedAt: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  citySlug: string;
  ianaTimezone: string;
  workStart: string; // HH:MM
  workEnd: string; // HH:MM
  workdays: number[]; // 0=Sun..6=Sat
  handoffNote?: string;
}

export interface TeamRecord {
  id: string;
  name: string;
  shareSlug: string;
  notes?: string;
  members: TeamMemberRecord[];
  updatedAt: string;
}

export interface PollVoteRecord {
  id: string;
  voterName: string;
  voterTimezone: string;
  choices: Record<string, PollChoice>; // ISO UTC timestamp -> choice
  createdAt: string;
}

export interface MeetingPollRecord {
  id: string;
  slug: string;
  title: string;
  description?: string;
  durationMinutes: number;
  candidateSlots: string[]; // ISO UTC timestamps
  status: 'open' | 'closed' | 'finalized';
  finalizedSlot?: string;
  expiresAt: string;
  votes: PollVoteRecord[];
  createdAt: string;
  updatedAt: string;
}

export type TeamActivityType =
  | 'handoff_note'
  | 'member_updated'
  | 'team_saved'
  | 'poll_created'
  | 'poll_finalized'
  | 'rotation_logged'
  | 'invite_sent';

export interface TeamActivityRecord {
  id: string;
  teamId: string;
  actorName: string;
  actionType: TeamActivityType;
  message: string;
  createdAt: string;
}

export interface RotationEntryRecord {
  id: string;
  teamId: string;
  meetingTitle: string;
  meetingDate: string; // YYYY-MM-DD
  burdensomeCitySlug: string;
  burdensomeMemberName: string;
  localTimeLabel: string;
  createdAt: string;
}

export interface WorkspaceMemberRecord {
  id: string;
  teamId: string;
  email: string;
  role: 'owner' | 'editor' | 'viewer';
  status: 'pending' | 'active' | 'revoked';
  createdAt: string;
}

export interface TimePilotStorageAdapter {
  getPreferences(): UserPreferences;
  savePreferences(patch: Partial<UserPreferences>): UserPreferences;

  listSavedSchedules(): SavedScheduleRecord[];
  saveSchedule(
    record: Omit<SavedScheduleRecord, 'id' | 'updatedAt'> & { id?: string }
  ): SavedScheduleRecord;
  deleteSchedule(id: string): void;

  listCreatorDrops(): CreatorDropRecord[];
  saveCreatorDrop(
    record: Omit<CreatorDropRecord, 'id' | 'updatedAt'> & { id?: string }
  ): CreatorDropRecord;
  deleteCreatorDrop(id: string): void;

  listTeams(): TeamRecord[];
  saveTeam(
    record: Omit<TeamRecord, 'id' | 'shareSlug' | 'updatedAt'> & { id?: string; shareSlug?: string }
  ): TeamRecord;
  deleteTeam(id: string): void;

  listPolls(): MeetingPollRecord[];
  getPoll(slug: string): MeetingPollRecord | null;
  createPoll(
    record: Omit<MeetingPollRecord, 'id' | 'slug' | 'votes' | 'createdAt' | 'updatedAt' | 'status'> & {
      id?: string;
      slug?: string;
      votes?: PollVoteRecord[];
      status?: MeetingPollRecord['status'];
    }
  ): MeetingPollRecord;
  submitPollVote(
    slug: string,
    vote: Omit<PollVoteRecord, 'id' | 'createdAt'>
  ): MeetingPollRecord | null;
  deletePoll(slug: string): void;

  listTeamActivity(teamId?: string): TeamActivityRecord[];
  addTeamActivity(
    record: Omit<TeamActivityRecord, 'id' | 'createdAt'>
  ): TeamActivityRecord;

  listRotationHistory(teamId?: string): RotationEntryRecord[];
  addRotationEntry(
    record: Omit<RotationEntryRecord, 'id' | 'createdAt'>
  ): RotationEntryRecord;
  deleteRotationEntry(id: string): void;

  listWorkspaceMembers(teamId?: string): WorkspaceMemberRecord[];
  inviteWorkspaceMember(
    record: Omit<WorkspaceMemberRecord, 'id' | 'createdAt' | 'status'> & {
      status?: WorkspaceMemberRecord['status'];
    }
  ): WorkspaceMemberRecord;
  removeWorkspaceMember(id: string): void;
}
