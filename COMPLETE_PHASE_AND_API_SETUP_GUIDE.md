# TimePilot — Complete Phases Roadmap & Step-by-Step API Keys Setup Guide

This guide walks you through **every phase of TimePilot (Phases 1–8)**, shows what is already built in code versus what needs external account setup, and gives exact **step-by-step instructions to get, add, and test every API key and secret** so everything works end to end.

> **Security Rule:** Never paste real secret keys (`sb_secret_...`, Discord keys, Slack signing secrets, Resend keys, or Stripe keys) into Git, source files, or any variable starting with `NEXT_PUBLIC_`. Only add secrets inside your hosting dashboard (Netlify / Vercel / AI Studio Secrets) or a local `.env.local` file that is ignored by Git.

---

## 1. All Phases Overview (What Is Built vs. What You Activate)

| Phase | Focus Area | Code Status | What You Need to Activate Externally |
| :--- | :--- | :--- | :--- |
| **Phase 1–4** | Core 58-city time engine, converters, city pages, SEO metadata, structured data, sitemap (`287` canonical URLs), `/api/weather`, `/api/holidays` | Complete | Nothing — weather & holidays use free public APIs with **zero API keys** |
| **Phase 5** | Public Developer API (`/api/v1/*`), scheduling tools (`/tools/*`), `/poll/[slug]`, affiliate disclosure & ads | Complete | Optional `NEXT_PUBLIC_SITE_URL` once you switch to a custom domain |
| **Phase 6** | Monochrome `/dashboard` cockpit, Supabase Auth + Collaboration SQL migration, `Cmd/Ctrl + K` palette, Focus Mode on tools, 2027 DST Guide, OG cards | Complete | Supabase env vars + migrations + Auth redirect URLs |
| **Phase 7** | Unified monochrome cockpit redesign across 27 tool surfaces, daily-habit pinned cities, DST Radar CSV/JSON export, OpenAPI spec, ad label cleanup | Complete | Nothing extra — works locally and syncs to Supabase once connected |
| **Phase 8** | Central poll voting API (`/api/polls/vote`), DST alerts API (`/api/dst-alerts`), Discord & Slack `/timepilot` bots, Manifest V3 browser extension (`/extension/`), affiliate brand-name cleanup | Code complete | Add Discord/Slack keys, run migration 4, confirm Supabase env vars, submit extension, custom domain cutover, GSC-gated indexing unlocks |

---

## 2. Master List of Every Environment Variable in TimePilot

These are **all** environment variables referenced anywhere in the TimePilot codebase:

| Variable Name | Visibility | Required For | Where You Get It |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URLs, sitemap, bot links, OG cards | Your live domain (e.g. `https://timepilot.app`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Dashboard login, team sync, polls, DST alerts | Supabase → Settings → API / Data API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (`sb_publishable_...`) | Browser Supabase client (enforces Row Level Security) | Supabase → Settings → API Keys |
| `SUPABASE_SECRET_KEY` | **Server-only** (`sb_secret_...`) | `/api/polls/vote` & `/api/dst-alerts` writes | Supabase → Settings → API Keys |
| `DISCORD_PUBLIC_KEY` | **Server-only** (64-char hex) | Verifies Discord `/timepilot` webhook signatures | Discord Developer Portal → General Information |
| `SLACK_SIGNING_SECRET` | **Server-only** | Verifies Slack `/timepilot` slash command signatures | Slack API → Basic Information → App Credentials |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (legacy fallback) | Only needed for older Supabase projects without `sb_publishable_...` | Leave empty if using `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** (legacy fallback) | Only needed for older Supabase projects without `sb_secret_...` | Leave empty if using `SUPABASE_SECRET_KEY` |
| `SEO_BASE_URL` | Local script only | `scripts/verify-seo.mjs` / crawlers | Defaults to `http://localhost:3000` |
| `SEO_REPORT_DIR` | Local script only | Where local SEO reports write | Defaults to `reports/seo` |

### Free APIs Already Working With Zero Keys
You do **not** need API keys for these:
- **Weather (`/api/weather`)**: Uses Open-Meteo (free, cached 15 minutes).
- **Public Holidays (`/api/holidays`)**: Uses Nager.Date (free, cached 24 hours server-side + 7 days in browser).
- **Timezone & DST Math (`/api/v1/*` and all tools)**: Uses Node.js/browser built-in IANA `Intl` timezone database (100% deterministic, zero network calls).

---

## 3. Step-by-Step: Getting & Adding Every Phase 8 & Core API Key

### Step A — Supabase (Auth, Dashboard Sync, Poll Votes & DST Alerts)

Supabase replaced old JWT `anon` / `service_role` keys with modern prefixed keys (`sb_publishable_...` and `sb_secret_...`). TimePilot already supports the modern keys first (with legacy fallback).

1. Sign in at **https://supabase.com/dashboard** and open your TimePilot project.
2. Open **Project Settings → API Keys** (sometimes labeled **API**).
3. Copy these three values:
   - **Project URL** (`https://xxxxxxxxxxxx.supabase.co`) → save as `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`) → save as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - **Secret key** (`sb_secret_...`) → save as `SUPABASE_SECRET_KEY`  
     *(Click reveal to copy once. Never prefix this key with `NEXT_PUBLIC_`.)*
4. Open **SQL Editor → New Query** and run **all 4 migrations in exact order** (if you already ran 1–3, run #4 now):
   1. `supabase/migrations/20261228000001_initial_schema.sql`
   2. `supabase/migrations/20261228000002_rls_policies.sql`
   3. `supabase/migrations/20261229000003_dashboard_collaboration.sql`
   4. `supabase/migrations/20261229000004_fix_rls_recursion.sql` *(fixes team-member policy recursion and lets owners delete rotation history)*
5. Configure **Authentication → URL Configuration**:
   - **Site URL**: `https://<your-domain>` (for now `https://timepilots.netlify.app` or your custom domain)
   - **Redirect URLs**: Add both:
     - `https://<your-domain>/dashboard`
     - `http://localhost:3000/dashboard` *(for local testing)*
6. *(Optional)* Enable Google Sign-In under **Authentication → Providers → Google**:
   - Create an OAuth Client ID in Google Cloud Console (`APIs & Services → Credentials`).
   - Authorized Redirect URI = the exact callback URL shown inside Supabase's Google provider panel (`https://<project-ref>.supabase.co/auth/v1/callback`).
   - Paste Google Client ID & Secret into Supabase (not into TimePilot's env vars).

---

### Step B — Discord `/timepilot` Bot (`DISCORD_PUBLIC_KEY`)

1. Go to **https://discord.com/developers/applications** and click **New Application**.
2. Name it **TimePilot** and click **Create**.
3. On **General Information**, find **Public Key** (a 64-character hex string).
4. Copy it and add it to your hosting environment as:
   ```env
   DISCORD_PUBLIC_KEY=your_64_char_hex_public_key_here
   ```
5. **Redeploy your app FIRST** so `/api/integrations/discord` can verify Discord's startup handshake.
6. Back in Discord Developer Portal → **General Information**, set **Interactions Endpoint URL** to:
   ```text
   https://<your-domain>/api/integrations/discord
   ```
   Click **Save Changes**. Discord will immediately send a signed `PING` request; if the key matches, it turns green and saves cleanly.
7. Register the `/timepilot` slash command under your Discord application (either via a one-time curl call to Discord's API using your Bot Token locally, or via Discord's command dashboard) with three subcommands:
   - `convert` (option: `query`, string — e.g. `3pm EST to Tokyo`)
   - `dst` (option: `query`, string — e.g. `us uk`)
   - `drop` (option: `query`, string — e.g. `"Launch Stream" 2027-03-14 16:00 utc`)
8. **Supported Discord commands once live:**
   - `/timepilot convert 3pm EST to Tokyo`
   - `/timepilot dst us uk`
   - `/timepilot drop "Launch Stream" 2027-03-14 16:00 utc`

> You do **not** need to store a Discord Bot Token inside TimePilot for slash command replies — only `DISCORD_PUBLIC_KEY` is required by `/api/integrations/discord`.

---

### Step C — Slack `/timepilot` Bot (`SLACK_SIGNING_SECRET`)

1. Go to **https://api.slack.com/apps** and click **Create New App → From scratch**.
2. Name it **TimePilot**, choose your Slack workspace, and click **Create App**.
3. Open **Basic Information → App Credentials**.
4. Copy **Signing Secret** (click **Show**) and add it to your hosting environment as:
   ```env
   SLACK_SIGNING_SECRET=your_slack_signing_secret_here
   ```
5. **Redeploy your app** so the live server loads `SLACK_SIGNING_SECRET`.
6. Open **Features → Slash Commands → Create New Command**:
   - **Command**: `/timepilot`
   - **Request URL**: `https://<your-domain>/api/integrations/slack`
   - **Short Description**: `Convert times, check DST mismatches, and generate event drops`
   - **Usage Hint**: `convert 3pm EST to Tokyo | dst us uk | drop "Launch" 2027-03-14 16:00 utc`
   Click **Save**.
7. Open **Settings → Install App → Install to Workspace** and approve permissions.
8. Test in any Slack channel:
   - `/timepilot convert 3pm EST to Tokyo`
   - `/timepilot dst us uk`
   - `/timepilot drop "Launch Stream" 2027-03-14 16:00 utc`

---

### Step D — Where to Add Your Environment Variables

#### Option 1: Netlify (current host for `timepilots.netlify.app`)
1. Open Netlify Dashboard → select your TimePilot site.
2. Go to **Site configuration → Environment variables → Add a variable**.
3. Add each key one by one (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `DISCORD_PUBLIC_KEY`, `SLACK_SIGNING_SECRET`).
4. Set Scope to **All scopes** (or Production + Deploy Previews).
5. Trigger **Deploys → Trigger deploy → Clear cache and deploy site** (required so `NEXT_PUBLIC_*` values bake into the client build).

#### Option 2: Vercel
1. Open Vercel Project → **Settings → Environment Variables**.
2. Add the same variable names for **Production** and **Preview**.
3. Click **Redeploy** from the **Deployments** tab.

#### Option 3: AI Studio Build Preview
1. Open **Settings → Secrets** (or environment variables panel) inside AI Studio.
2. Add the same variable names so server routes and browser sign-in work inside the preview.

#### Option 4: Local Development
Create `.env.local` in the project root (already ignored by `.gitignore`):
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
DISCORD_PUBLIC_KEY=...
SLACK_SIGNING_SECRET=...
```

---

## 4. Implementing the Remaining Phase 8 Tracks Step by Step

### Track 8.1 — Custom Root Domain Cutover
1. Purchase your domain (e.g., `timepilot.app` or `.com`).
2. Point DNS to your host (Netlify or Vercel) with HTTPS enabled and `trailingSlash: false`.
3. Update `NEXT_PUBLIC_SITE_URL=https://<new-domain>` in your host env vars and redeploy.
4. Configure permanent **`301` redirects** from `https://timepilots.netlify.app/*` → `https://<new-domain>/:splat`.
   - On Netlify, add to `public/_redirects`:
     ```text
     https://timepilots.netlify.app/*  https://your-new-domain.com/:splat  301!
     ```
5. Update hardcoded fallback URLs in:
   - `app/layout.tsx` (`metadataBase`, `openGraph.url`)
   - `public/llms.txt`
   - `public/robots.txt`
   - `extension/background.js` & `extension/popup.html`
6. In **Google Search Console**, verify the new Domain Property, submit `https://<new-domain>/sitemap.xml`, and run **Settings → Change of Address**.

### Track 8.3 — Staged Google Indexing Unlock *(Wait Until GSC > 80%!)*
Do **not** change these flags early. Only after Google Search Console shows **> 80% valid indexed coverage** across the core `287` canonical URLs:
1. **Wave 1**: Open `lib/indexing-config.ts` and change `ENABLE_INDEX_COUNTRY_HUBS = true` → unlocks **13 Country Hubs** (`287` → `300` URLs). Watch GSC for 3–4 weeks.
2. **Wave 2**: Change `ENABLE_INDEX_AIRPORT_HUBS = true` → unlocks **60 Airport Hubs** (`300` → `360` URLs).
3. **Wave 3**: Promote Tier 2 city pairs selectively based only on real GSC impressions.

### Track 8.4 — Browser Extension (`/extension/`)
1. **Test locally today**: Open `chrome://extensions` → enable **Developer mode** → click **Load unpacked** → pick the `/extension` folder.
2. **Before store submission**:
   - Add monochrome PNG icons (`16x16`, `48x48`, `128x128`) in `/extension/icons/` and declare `"icons"` inside `extension/manifest.json`.
   - Update `https://timepilots.netlify.app` URLs after your custom domain cutover.
   - Zip the `/extension` folder and submit to the **Chrome Web Store** and **Firefox Add-ons (AMO)**.

### Track 8.4 — Outbound Email for Double Opt-In DST Alerts *(Optional Future Add-On)*
`/api/dst-alerts` already validates and saves subscriptions into `public.dst_subscriptions`. To actually email users 7 days before clock changes:
1. Create a free account at **https://resend.com**, verify your sending domain, and save `RESEND_API_KEY` as a **server-only** env var.
2. Create a scheduled Supabase Edge Function or host cron job that runs daily, queries verified rows (`verified_at is not null and unsubscribed_at is null`), checks transitions in the next `lead_days`, and sends reminders via Resend.

### Track 8.5 & 8.6 — Performance, Launch, i18n & Monetization
- Convert large images in `public/images/**` to **WebP/AVIF** (`< 120 KB`).
- Submit `/tools/time-api-playground` and `/public/openapi.json` to `public-apis`, `awesome-remote-work`, Product Hunt, Show HN, AlternativeTo, and SaaSHub.
- Add Playwright E2E tests covering SSR hydration, desktop & mobile layout, `/dashboard` auth, and `Cmd/Ctrl + K` palette.
- Once English GSC coverage exceeds 80%, roll out `/es`, `/fr`, `/de`, `/pt`, `/ja`, and `/ar` (RTL) with `hreflang`.
- Once traffic reaches **15K–30K+ MAU**, optionally wire Stripe billing (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` — **server-only**) for TimePilot Pro & Team.

---

## 5. How to Verify Every API Key Works (Live Smoke Tests)

Replace `<DOMAIN>` with your live domain (or `http://localhost:3000`):

```bash
# 1. Weather & Holidays (should return 200 JSON with zero keys)
curl -i "https://<DOMAIN>/api/weather?lat=51.5&lon=-0.12&timezone=Europe/London"
curl -i "https://<DOMAIN>/api/holidays?country=GB&year=2027"

# 2. Poll Voting API (503 = Supabase keys missing; 400/404 = Supabase keys loaded & validating!)
curl -i -X POST "https://<DOMAIN>/api/polls/vote" \
  -H "Content-Type: application/json" \
  -d '{"slug":"nonexistent-test","voterName":"Test","voterTimezone":"UTC","choices":{"2027-01-01T12:00:00Z":"yes"}}'

# 3. DST Alerts API (503 = Supabase keys missing; 400 = validation active; 201 = saved to DB)
curl -i -X POST "https://<DOMAIN>/api/dst-alerts" \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid-email","cityPair":["london","new-york"],"leadDays":7}'

# 4. Discord Webhook (503 = DISCORD_PUBLIC_KEY missing; 401 = key loaded & rejecting unsigned request!)
curl -i -X POST "https://<DOMAIN>/api/integrations/discord" \
  -H "Content-Type: application/json" \
  -d '{"type":1}'

# 5. Slack Webhook (503 = SLACK_SIGNING_SECRET missing; 401 = secret loaded & rejecting unsigned request!)
curl -i -X POST "https://<DOMAIN>/api/integrations/slack" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'text=help'
```

### Troubleshooting Cheat Sheet

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| API route returns **`503`** | Env var is blank or you did not redeploy after adding it | Double-check exact spelling, remove quotes/spaces, and trigger a fresh deploy |
| Discord endpoint save fails with **`401`** | `DISCORD_PUBLIC_KEY` does not match the app's Public Key, or wasn't deployed yet | Copy exact 64-char hex Public Key, save env var, redeploy, then click Save in Discord |
| Slack replies `dispatch_failed` or **`401`** | `SLACK_SIGNING_SECRET` mismatch or server clock skew | Copy Signing Secret from Basic Information → App Credentials, redeploy |
| Team members see RLS recursion errors | Migration 4 not run yet | Run `supabase/migrations/20261229000004_fix_rls_recursion.sql` in Supabase SQL Editor |
| Sign-in button does nothing in browser | `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` missing at **build time** | Add both variables and run a full rebuild/redeploy |
| Google OAuth redirects to localhost | Redirect URL missing in Supabase | Add `https://<your-domain>/dashboard` in Supabase → Authentication → URL Configuration |

---

## 6. Final Go-Live Checklist
- [ ] Migrations `1`, `2`, `3`, and `4` executed in Supabase SQL Editor.
- [ ] `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` added & site redeployed.
- [ ] Two real accounts tested on `/dashboard/team` (invites, handoff notes, rotation history, Realtime updates).
- [ ] `DISCORD_PUBLIC_KEY` added, Discord `PING` verified, and `/timepilot` slash command registered.
- [ ] `SLACK_SIGNING_SECRET` added, Slack `/timepilot` command verified in a real channel.
- [ ] `curl` smoke tests return `401`/`400`/`404` (NOT `503`).
- [ ] Browser extension tested unpacked from `/extension/`.
- [ ] Custom domain, `301` redirects, and Google Search Console Change of Address completed.
- [ ] Keep `ENABLE_INDEX_COUNTRY_HUBS` & `ENABLE_INDEX_AIRPORT_HUBS` as `false` until GSC > 80% indexed.
