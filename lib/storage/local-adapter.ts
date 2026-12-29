import type {
  ClockFormat,
  CreatorDropRecord,
  MeetingPollRecord,
  PollChoice,
  PollVoteRecord,
  RotationEntryRecord,
  SavedScheduleRecord,
  SnippetFormat,
  TeamActivityRecord,
  TeamMemberRecord,
  TeamRecord,
  TimePilotStorageAdapter,
  UserPreferences,
  WorkspaceMemberRecord,
} from './types';

export const CLOCK_FORMAT_KEY = 'timepilot-clock-format';
const PREFS_KEY = 'timepilot-preferences';
const SCHEDULES_KEY = 'timepilot-saved-schedules';
const DROPS_KEY = 'timepilot-creator-drops';
const TEAMS_KEY = 'timepilot-teams';
const POLLS_KEY = 'timepilot-meeting-polls';
const ACTIVITY_KEY = 'timepilot-team-activity';
const ROTATION_KEY = 'timepilot-rotation-history';
const WORKSPACE_MEMBERS_KEY = 'timepilot-workspace-members';

const DEFAULT_PREFERENCES: UserPreferences = {
  clockFormat: '24h',
  preferredSnippetFormat: 'slack',
  pinnedCitySlugs: ['london', 'new-york', 'tokyo'],
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or privacy-mode storage errors cleanly.
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function generateShortSlug(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(5);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return Math.random().toString(36).slice(2, 10);
}

function isClockFormat(value: unknown): value is ClockFormat {
  return value === '12h' || value === '24h';
}

function isSnippetFormat(value: unknown): value is SnippetFormat {
  return value === 'slack' || value === 'discord' || value === 'email' || value === 'markdown';
}

// URL-safe base64 JSON helpers for stateless shareable links (#t=..., #p=...)
export function encodeSharePayload(payload: unknown): string {
  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeSharePayload<T>(encoded: string): T | null {
  try {
    if (!encoded) return null;
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function encodeTeamHash(team: Pick<TeamRecord, 'name' | 'notes' | 'members'>): string {
  const compact = {
    n: team.name.slice(0, 80),
    o: (team.notes || '').slice(0, 240),
    m: team.members.slice(0, 8).map((m) => ({
      n: m.name.slice(0, 60),
      r: m.role.slice(0, 40),
      c: m.citySlug,
      s: m.workStart,
      e: m.workEnd,
      d: m.workdays,
      h: (m.handoffNote || '').slice(0, 140),
    })),
  };
  return encodeSharePayload(compact);
}

export function decodeTeamHash(
  hashValue: string,
  lookupTimezone: (slug: string) => string | null
): { name: string; notes?: string; members: TeamMemberRecord[] } | null {
  const parsed = decodeSharePayload<{
    n?: string;
    o?: string;
    m?: Array<{
      n?: string;
      r?: string;
      c?: string;
      s?: string;
      e?: string;
      d?: number[];
      h?: string;
    }>;
  }>(hashValue);
  if (!parsed || !Array.isArray(parsed.m) || parsed.m.length === 0) return null;

  const members: TeamMemberRecord[] = [];
  parsed.m.slice(0, 8).forEach((item, idx) => {
    if (!item.c) return;
    const tz = lookupTimezone(item.c);
    if (!tz) return;
    members.push({
      id: `shared-${idx}-${item.c}`,
      name: (item.n || '').slice(0, 60),
      role: (item.r || 'Team member').slice(0, 40),
      citySlug: item.c,
      ianaTimezone: tz,
      workStart: /^\d{2}:\d{2}$/.test(item.s || '') ? item.s! : '09:00',
      workEnd: /^\d{2}:\d{2}$/.test(item.e || '') ? item.e! : '17:00',
      workdays: Array.isArray(item.d)
        ? item.d.filter((d) => typeof d === 'number' && d >= 0 && d <= 6)
        : [1, 2, 3, 4, 5],
      handoffNote: item.h ? item.h.slice(0, 140) : undefined,
    });
  });

  if (members.length === 0) return null;
  return {
    name: (parsed.n || 'Shared Team').slice(0, 80),
    notes: parsed.o ? parsed.o.slice(0, 240) : undefined,
    members,
  };
}

export function encodePollHash(poll: MeetingPollRecord): string {
  const compact = {
    s: poll.slug,
    t: poll.title.slice(0, 120),
    d: (poll.description || '').slice(0, 300),
    m: poll.durationMinutes,
    slots: poll.candidateSlots.slice(0, 8),
    exp: poll.expiresAt,
    votes: poll.votes.slice(0, 20).map((v) => ({
      n: v.voterName.slice(0, 60),
      tz: v.voterTimezone,
      c: v.choices,
      at: v.createdAt,
    })),
  };
  return encodeSharePayload(compact);
}

export function decodePollHash(hashValue: string): MeetingPollRecord | null {
  const parsed = decodeSharePayload<{
    s?: string;
    t?: string;
    d?: string;
    m?: number;
    slots?: string[];
    exp?: string;
    votes?: Array<{
      n?: string;
      tz?: string;
      c?: Record<string, PollChoice>;
      at?: string;
    }>;
  }>(hashValue);
  if (!parsed || !parsed.t || !Array.isArray(parsed.slots) || parsed.slots.length === 0) {
    return null;
  }
  const nowIso = new Date().toISOString();
  const validSlots = parsed.slots.filter((s) => typeof s === 'string' && !Number.isNaN(Date.parse(s)));
  if (validSlots.length === 0) return null;

  return {
    id: `shared-poll-${parsed.s || 'link'}`,
    slug: parsed.s || 'shared',
    title: parsed.t.slice(0, 120),
    description: parsed.d ? parsed.d.slice(0, 300) : undefined,
    durationMinutes: [15, 30, 45, 60, 90, 120, 180].includes(Number(parsed.m)) ? Number(parsed.m) : 60,
    candidateSlots: validSlots,
    status: 'open',
    expiresAt: parsed.exp || new Date(Date.now() + 30 * 86_400_000).toISOString(),
    votes: Array.isArray(parsed.votes)
      ? parsed.votes.map((v, idx) => ({
          id: `shared-vote-${idx}`,
          voterName: (v.n || 'Guest').slice(0, 60),
          voterTimezone: v.tz || 'UTC',
          choices: v.c && typeof v.c === 'object' ? v.c : {},
          createdAt: v.at || nowIso,
        }))
      : [],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export class LocalStorageAdapter implements TimePilotStorageAdapter {
  getPreferences(): UserPreferences {
    if (!canUseStorage()) return DEFAULT_PREFERENCES;
    const stored = readJson<Partial<UserPreferences>>(PREFS_KEY, {});
    let legacyFormat: ClockFormat | undefined;
    try {
      const rawFormat = window.localStorage.getItem(CLOCK_FORMAT_KEY);
      if (isClockFormat(rawFormat)) legacyFormat = rawFormat;
    } catch {
      // Ignore storage access errors.
    }

    return {
      clockFormat: isClockFormat(stored.clockFormat)
        ? stored.clockFormat
        : legacyFormat ?? DEFAULT_PREFERENCES.clockFormat,
      preferredSnippetFormat: isSnippetFormat(stored.preferredSnippetFormat)
        ? stored.preferredSnippetFormat
        : DEFAULT_PREFERENCES.preferredSnippetFormat,
      pinnedCitySlugs: Array.isArray(stored.pinnedCitySlugs)
        ? stored.pinnedCitySlugs.filter((item): item is string => typeof item === 'string').slice(0, 8)
        : DEFAULT_PREFERENCES.pinnedCitySlugs,
    };
  }

  savePreferences(patch: Partial<UserPreferences>): UserPreferences {
    const next: UserPreferences = { ...this.getPreferences(), ...patch };
    writeJson(PREFS_KEY, next);
    if (canUseStorage() && patch.clockFormat && isClockFormat(patch.clockFormat)) {
      try {
        window.localStorage.setItem(CLOCK_FORMAT_KEY, patch.clockFormat);
      } catch {
        // Ignore storage errors.
      }
    }
    return next;
  }

  listSavedSchedules(): SavedScheduleRecord[] {
    const list = readJson<SavedScheduleRecord[]>(SCHEDULES_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  saveSchedule(
    record: Omit<SavedScheduleRecord, 'id' | 'updatedAt'> & { id?: string }
  ): SavedScheduleRecord {
    const list = this.listSavedSchedules();
    const id = record.id || generateId();
    const saved: SavedScheduleRecord = {
      ...record,
      id,
      updatedAt: new Date().toISOString(),
    };
    const next = [saved, ...list.filter((item) => item.id !== id)].slice(0, 20);
    writeJson(SCHEDULES_KEY, next);
    return saved;
  }

  deleteSchedule(id: string): void {
    const next = this.listSavedSchedules().filter((item) => item.id !== id);
    writeJson(SCHEDULES_KEY, next);
  }

  listCreatorDrops(): CreatorDropRecord[] {
    const list = readJson<CreatorDropRecord[]>(DROPS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  saveCreatorDrop(
    record: Omit<CreatorDropRecord, 'id' | 'updatedAt'> & { id?: string }
  ): CreatorDropRecord {
    const list = this.listCreatorDrops();
    const id = record.id || generateId();
    const saved: CreatorDropRecord = {
      ...record,
      id,
      updatedAt: new Date().toISOString(),
    };
    const next = [saved, ...list.filter((item) => item.id !== id)].slice(0, 20);
    writeJson(DROPS_KEY, next);
    return saved;
  }

  deleteCreatorDrop(id: string): void {
    const next = this.listCreatorDrops().filter((item) => item.id !== id);
    writeJson(DROPS_KEY, next);
  }

  listTeams(): TeamRecord[] {
    const list = readJson<TeamRecord[]>(TEAMS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  saveTeam(
    record: Omit<TeamRecord, 'id' | 'shareSlug' | 'updatedAt'> & {
      id?: string;
      shareSlug?: string;
    }
  ): TeamRecord {
    const list = this.listTeams();
    const id = record.id || generateId();
    const existing = list.find((item) => item.id === id);
    const saved: TeamRecord = {
      ...record,
      id,
      shareSlug: record.shareSlug || existing?.shareSlug || generateShortSlug(),
      updatedAt: new Date().toISOString(),
    };
    const next = [saved, ...list.filter((item) => item.id !== id)].slice(0, 15);
    writeJson(TEAMS_KEY, next);
    return saved;
  }

  deleteTeam(id: string): void {
    const next = this.listTeams().filter((item) => item.id !== id);
    writeJson(TEAMS_KEY, next);
  }

  listPolls(): MeetingPollRecord[] {
    const list = readJson<MeetingPollRecord[]>(POLLS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  getPoll(slug: string): MeetingPollRecord | null {
    return this.listPolls().find((p) => p.slug === slug) ?? null;
  }

  createPoll(
    record: Omit<MeetingPollRecord, 'id' | 'slug' | 'votes' | 'createdAt' | 'updatedAt' | 'status'> & {
      id?: string;
      slug?: string;
      votes?: PollVoteRecord[];
      status?: MeetingPollRecord['status'];
    }
  ): MeetingPollRecord {
    const list = this.listPolls();
    const nowIso = new Date().toISOString();
    const slug = record.slug || generateShortSlug();
    const existing = list.find((p) => p.slug === slug);
    const created: MeetingPollRecord = {
      id: record.id || existing?.id || generateId(),
      slug,
      title: record.title,
      description: record.description,
      durationMinutes: record.durationMinutes,
      candidateSlots: record.candidateSlots,
      status: record.status || 'open',
      finalizedSlot: record.finalizedSlot,
      expiresAt: record.expiresAt,
      votes: record.votes || existing?.votes || [],
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
    };
    const next = [created, ...list.filter((p) => p.slug !== slug)].slice(0, 25);
    writeJson(POLLS_KEY, next);
    return created;
  }

  submitPollVote(
    slug: string,
    vote: Omit<PollVoteRecord, 'id' | 'createdAt'>
  ): MeetingPollRecord | null {
    const list = this.listPolls();
    const target = list.find((p) => p.slug === slug);
    if (!target || target.status !== 'open') return null;

    const newVote: PollVoteRecord = {
      ...vote,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated: MeetingPollRecord = {
      ...target,
      votes: [...target.votes.filter((v) => v.voterName.toLowerCase() !== vote.voterName.toLowerCase()), newVote],
      updatedAt: new Date().toISOString(),
    };
    writeJson(
      POLLS_KEY,
      [updated, ...list.filter((p) => p.slug !== slug)]
    );
    return updated;
  }

  deletePoll(slug: string): void {
    const next = this.listPolls().filter((p) => p.slug !== slug);
    writeJson(POLLS_KEY, next);
  }

  listTeamActivity(teamId?: string): TeamActivityRecord[] {
    const list = readJson<TeamActivityRecord[]>(ACTIVITY_KEY, []);
    const safe = Array.isArray(list) ? list : [];
    return teamId ? safe.filter((item) => item.teamId === teamId) : safe;
  }

  addTeamActivity(record: Omit<TeamActivityRecord, 'id' | 'createdAt'>): TeamActivityRecord {
    const list = this.listTeamActivity();
    const created: TeamActivityRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    writeJson(ACTIVITY_KEY, [created, ...list].slice(0, 60));
    return created;
  }

  listRotationHistory(teamId?: string): RotationEntryRecord[] {
    const list = readJson<RotationEntryRecord[]>(ROTATION_KEY, []);
    const safe = Array.isArray(list) ? list : [];
    return teamId ? safe.filter((item) => item.teamId === teamId) : safe;
  }

  addRotationEntry(record: Omit<RotationEntryRecord, 'id' | 'createdAt'>): RotationEntryRecord {
    const list = this.listRotationHistory();
    const created: RotationEntryRecord = {
      ...record,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    writeJson(ROTATION_KEY, [created, ...list].slice(0, 50));
    return created;
  }

  deleteRotationEntry(id: string): void {
    writeJson(
      ROTATION_KEY,
      this.listRotationHistory().filter((item) => item.id !== id)
    );
  }

  listWorkspaceMembers(teamId?: string): WorkspaceMemberRecord[] {
    const list = readJson<WorkspaceMemberRecord[]>(WORKSPACE_MEMBERS_KEY, []);
    const safe = Array.isArray(list) ? list : [];
    return teamId ? safe.filter((item) => item.teamId === teamId) : safe;
  }

  inviteWorkspaceMember(
    record: Omit<WorkspaceMemberRecord, 'id' | 'createdAt' | 'status'> & {
      status?: WorkspaceMemberRecord['status'];
    }
  ): WorkspaceMemberRecord {
    const list = this.listWorkspaceMembers();
    const normalizedEmail = record.email.trim().toLowerCase();
    const existing = list.find(
      (item) => item.teamId === record.teamId && item.email.toLowerCase() === normalizedEmail
    );
    const saved: WorkspaceMemberRecord = {
      id: existing?.id || generateId(),
      teamId: record.teamId,
      email: normalizedEmail,
      role: record.role,
      status: record.status || 'pending',
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    writeJson(
      WORKSPACE_MEMBERS_KEY,
      [saved, ...list.filter((item) => item.id !== saved.id)].slice(0, 40)
    );
    return saved;
  }

  removeWorkspaceMember(id: string): void {
    writeJson(
      WORKSPACE_MEMBERS_KEY,
      this.listWorkspaceMembers().filter((item) => item.id !== id)
    );
  }
}

export const localStorageAdapter = new LocalStorageAdapter();
