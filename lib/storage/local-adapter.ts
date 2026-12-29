import type {
  ClockFormat,
  CreatorDropRecord,
  SavedScheduleRecord,
  SnippetFormat,
  TimePilotStorageAdapter,
  UserPreferences,
} from './types';

export const CLOCK_FORMAT_KEY = 'timepilot-clock-format';
const PREFS_KEY = 'timepilot-preferences';
const SCHEDULES_KEY = 'timepilot-saved-schedules';
const DROPS_KEY = 'timepilot-creator-drops';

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

function isClockFormat(value: unknown): value is ClockFormat {
  return value === '12h' || value === '24h';
}

function isSnippetFormat(value: unknown): value is SnippetFormat {
  return value === 'slack' || value === 'discord' || value === 'email' || value === 'markdown';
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
}

export const localStorageAdapter = new LocalStorageAdapter();
