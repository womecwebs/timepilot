# Live Signup Unavailable Diagnosis & Netlify Fix Guide

**Date:** January 1, 2027  
**Observed On:** `https://timepilots.netlify.app/dashboard`  
**Message Shown:** `"Cloud sign-in is not active on this preview server yet..."`

---

## 1. Exact Root Cause

That message only appears when `isSupabaseConfigured()` returns **`false`** inside the compiled browser JavaScript on `timepilots.netlify.app`.

Next.js bakes `NEXT_PUBLIC_*` environment variables into the browser bundle **during the build (`npx next build`)**, not after deploy. So on **Netlify**, one of these three things happened:

1. **Missing variables or typo in variable names on Netlify** *(remember: `.env.local` and AI Studio secrets are NOT shared with Netlify)*. They must be spelled **exactly**:
   - `NEXT_PUBLIC_SUPABASE_URL` *(example: `https://<project-ref>.supabase.co`)*
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` *(starts with `sb_publishable_...`, safe for browser)*
   - `SUPABASE_SECRET_KEY` *(server-only — starts with `sb_secret_...`, never prefix with `NEXT_PUBLIC_`)*
2. **Netlify Scope excludes `Builds`:** In Netlify Environment Variables, make sure **`Builds`** is checked (not just `Functions` or `Runtime`) — otherwise Next.js cannot inline `NEXT_PUBLIC_*` into client pages during `npx next build`.
3. **Vars were added after the last deploy:** Changes to env vars do NOT take effect until you run **Deploys → Trigger deploy → Clear cache and deploy site**.

*(Also check **Supabase Dashboard → Authentication → URL Configuration**: set Site URL to `https://timepilots.netlify.app` and add `https://timepilots.netlify.app/dashboard` to Redirect URLs so signup confirmation links work immediately!)*

---

## 2. Step-by-Step Fix in Netlify (Takes ~3 Minutes)

1. Open **Supabase Dashboard → Project Settings → API Keys** and copy:
   - Project URL (`https://...supabase.co`)
   - Publishable key (`sb_publishable_...`)
   - Secret key (`sb_secret_...`)
2. Open **Netlify → Your TimePilot Site → Site configuration → Environment variables**.
3. Verify/add these **exact 3 keys** (case-sensitive, no extra spaces, no quotes):
   - `NEXT_PUBLIC_SUPABASE_URL` → Scopes: **All scopes** (must include **Builds**)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → Scopes: **All scopes** (must include **Builds**)
   - `SUPABASE_SECRET_KEY` → Scopes: **Functions / Runtime** (server-only)
4. Go to **Deploys → Trigger deploy → Clear cache and deploy site**.
5. After it publishes, open `https://timepilots.netlify.app/dashboard` in an Incognito tab and create your account (note: since your previous password appeared in the screenshot, pick a fresh password).
6. In **Supabase → Authentication → URL Configuration**:
   - **Site URL:** `https://timepilots.netlify.app`
   - **Redirect URLs:** `https://timepilots.netlify.app/dashboard` and `https://timepilots.netlify.app/dashboard/settings`

---

## 3. Code Improvements Applied Today

- **`lib/supabase/client.ts`**: Trims leading/trailing whitespace and trailing slashes on `NEXT_PUBLIC_SUPABASE_URL` and the public key so copied spaces never break client creation.
- **`components/dashboard/dashboard-auth-gate.tsx`**: Replaced the misleading `"preview server"` message with a neutral message (`"Cloud sign-in is temporarily unavailable right now. Please try again shortly."`) and tightened vertical spacing so the **Create Account** form fits cleanly above the fold.
