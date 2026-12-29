/**
 * Persistence adapter contract for TimePilot.
 *
 * Phase 3 runs 100% locally via LocalStorageAdapter (zero login required).
 * Phase 5 can drop in a SupabaseAdapter implementing this exact interface
 * backed by /supabase/migrations/* without rebuilding UI components.
 */

export type ClockFormat = '12h' | '24h';
export type SnippetFormat = 'slack' | 'discord' | 'email' | 'markdown';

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

export interface TimePilotStorageAdapter {
  getPreferences(): UserPreferences;
  savePreferences(patch: Partial<UserPreferences>): UserPreferences;
  listSavedSchedules(): SavedScheduleRecord[];
  saveSchedule(record: Omit<SavedScheduleRecord, 'id' | 'updatedAt'> & { id?: string }): SavedScheduleRecord;
  deleteSchedule(id: string): void;
  listCreatorDrops(): CreatorDropRecord[];
  saveCreatorDrop(record: Omit<CreatorDropRecord, 'id' | 'updatedAt'> & { id?: string }): CreatorDropRecord;
  deleteCreatorDrop(id: string): void;
}
