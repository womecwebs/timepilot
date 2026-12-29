import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

function getSupabasePublicKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && getSupabasePublicKey());
}

/**
 * Lazy browser Supabase client.
 * Supports both modern `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (sb_publishable_...)
 * and legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` (JWT anon key).
 * Returns null cleanly when env vars are not yet configured so local-first mode
 * never logs errors or breaks guest scheduling workflows.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedClient) return cachedClient;

  cachedClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    getSupabasePublicKey()!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    }
  );
  return cachedClient;
}
