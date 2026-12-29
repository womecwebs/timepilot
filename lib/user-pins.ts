/**
 * Shared client-side habit & memory layer for TimePilot (SSR-safe).
 * Never read during initial render — call inside useEffect or event handlers.
 */

export const PINNED_CITIES_KEY = 'tp_pinned_cities_v1';
export const RECENT_PAIRS_KEY = 'tp_recent_pairs_v1';
export const RECENT_TEMPLATES_KEY = 'tp_recent_templates_v1';

export interface RecentPair {
  fromSlug: string;
  toSlug: string;
  updatedAt: number;
}

export interface SavedTemplate {
  id: string;
  name: string;
  body: string;
  meta?: Record<string, string | number | boolean>;
  createdAt: number;
}

const DEFAULT_PINNED_CITIES = ['london', 'new-york', 'dubai', 'tokyo'];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getPinnedCitySlugs(): string[] {
  const saved = safeRead<string[]>(PINNED_CITIES_KEY, []);
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_PINNED_CITIES.slice();
  return saved.filter((s) => typeof s === 'string').slice(0, 8);
}

export function togglePinnedCity(slug: string): string[] {
  const current = getPinnedCitySlugs();
  const exists = current.includes(slug);
  const next = exists
    ? current.filter((item) => item !== slug)
    : [slug, ...current].slice(0, 8);
  safeWrite(PINNED_CITIES_KEY, next);
  return next;
}

export function getRecentPairs(limit = 5): RecentPair[] {
  const saved = safeRead<RecentPair[]>(RECENT_PAIRS_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((p) => p && typeof p.fromSlug === 'string' && typeof p.toSlug === 'string')
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .slice(0, limit);
}

export function recordRecentPair(fromSlug: string, toSlug: string): RecentPair[] {
  if (!fromSlug || !toSlug || fromSlug === toSlug) return getRecentPairs(5);
  const current = getRecentPairs(10).filter(
    (p) => !(p.fromSlug === fromSlug && p.toSlug === toSlug)
  );
  const next = [{ fromSlug, toSlug, updatedAt: Date.now() }, ...current].slice(0, 6);
  safeWrite(RECENT_PAIRS_KEY, next);
  return next;
}

export function getSavedTemplates(scope?: string): SavedTemplate[] {
  const all = safeRead<SavedTemplate[]>(RECENT_TEMPLATES_KEY, []);
  if (!Array.isArray(all)) return [];
  return scope ? all.filter((t) => t.meta?.scope === scope) : all;
}

export function saveTemplate(
  template: Omit<SavedTemplate, 'id' | 'createdAt'>,
  maxPerScope = 5
): SavedTemplate[] {
  const scope = String(template.meta?.scope || 'general');
  const existing = getSavedTemplates();
  const sameScope = existing.filter((t) => String(t.meta?.scope || 'general') === scope);
  const others = existing.filter((t) => String(t.meta?.scope || 'general') !== scope);
  const entry: SavedTemplate = {
    id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: template.name.trim().slice(0, 80) || 'Saved template',
    body: template.body.slice(0, 1200),
    meta: { ...(template.meta || {}), scope },
    createdAt: Date.now(),
  };
  const updatedScope = [entry, ...sameScope].slice(0, maxPerScope);
  safeWrite(RECENT_TEMPLATES_KEY, [...updatedScope, ...others].slice(0, 20));
  return updatedScope;
}

export function deleteTemplate(id: string, scope?: string): SavedTemplate[] {
  const next = getSavedTemplates().filter((t) => t.id !== id);
  safeWrite(RECENT_TEMPLATES_KEY, next);
  return scope ? next.filter((t) => t.meta?.scope === scope) : next;
}
