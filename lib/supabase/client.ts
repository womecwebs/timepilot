import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

function getSupabaseUrl(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url ? url.replace(/\/+$/, '') : undefined;
}

function getSupabasePublicKey(): string | undefined {
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  return key || undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublicKey());
}

/**
 * Lazy browser Supabase client.
 * Supports both modern `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (sb_publishable_...)
 * and legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` (JWT anon key).
 * Returns null cleanly when env vars are not yet configured so local-first mode
 * never logs errors or breaks guest scheduling workflows.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabasePublicKey();
  if (!url || !key) return null;
  if (cachedClient) return cachedClient;

  cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    }
  );
  return cachedClient;
}
