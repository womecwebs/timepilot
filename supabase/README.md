# TimePilot — Future Supabase Setup & Zero-Rebuild Migration Guide

> **Current Status**: **Prepared — Not Yet Connected.**
> TimePilot runs 100% login-free today using `localStorage` and stateless shareable URLs. When you are ready to enable accounts, cross-device team sync, async meeting polls, DST email alerts, and authenticated API keys in **Phase 5**, follow the steps below — no UI pages need to be rebuilt.

## Why No Rebuild Will Be Needed

1. `@supabase/supabase-js` (`^2.58.0`) is **already installed** in `package.json`.
2. All Phase 3–5 features write through a clean persistence seam (`LocalStorageAdapter` → `SupabaseAdapter`).
3. Both versioned SQL migrations in `supabase/migrations/` are ready to run cleanly against a fresh Supabase PostgreSQL instance.

## Migration Files

| Order | File | What It Creates |
|---|---|---|
| 1 | `migrations/20261228000001_initial_schema.sql` | `profiles` (+ signup trigger), `teams`, `team_members` (with custom work hours & Sun–Thu workdays), `saved_schedules`, `meeting_polls`, `poll_votes`, `creator_drops`, `dst_subscriptions`, and hashed `api_keys`. |
| 2 | `migrations/20261228000002_rls_policies.sql` | Hardened Row Level Security (RLS) policies enforcing least-privilege ownership, public share-link reads, and open guest poll voting. |

## Environment Variables (Add When Activating)

Fill these in `.env.local` (or your hosting provider's environment settings) — **never commit real keys**:

```bash
NEXT_PUBLIC_SUPABASE_URL=
# Settings -> API Keys -> Publishable key (starts with sb_publishable_...)
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Server-only secret key (starts with sb_secret_... — NEVER prefix with NEXT_PUBLIC_)
SUPABASE_SECRET_KEY=

# Legacy fallback (older projects using JWT anon/service_role keys)
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE_KEY=
```

## Activation Steps

1. Create a Supabase project (or self-host Supabase).
2. Run both SQL migrations in order via Supabase CLI (`supabase db push`) or the SQL Editor inside your Supabase dashboard.
3. Configure Auth providers (start with Email Magic Link for lowest friction; optional Google/GitHub later) and set redirect URLs to your live domain.
4. Implement `lib/storage/supabase-adapter.ts` matching the exact contract from Phase 3 (`lib/storage/types.ts`).
5. Add an optional **"Sign in to sync across devices"** button inside `/team-timezone-planner` — keep all public calculators and converters completely free and login-free!
6. Offer a one-click prompt on first sign-in to migrate existing `localStorage` teams & presets into PostgreSQL.

## Security Rules

- Always store **SHA-256 hashes** (`key_hash`) in `api_keys`, never plaintext tokens.
- Keep `SUPABASE_SECRET_KEY` (`sb_secret_...`, or legacy `SUPABASE_SERVICE_ROLE_KEY`) strictly inside server-side API routes or Edge Functions (never prefixed with `NEXT_PUBLIC_` and never exposed to browser JS).
- Double-check anonymous `poll_votes` rate limiting in your Next.js API route or Edge Function before launching high-traffic public polls.
- Note on unverified guest `dst_subscriptions`: route guest email signups through a server-side double opt-in endpoint using the service role key so `verified_at` is confirmed before sending alerts.
