# Phase 8 Implementation Plan — Live Cloud Ecosystem, Distribution, SEO Hub Expansion & Monetization

> **Source Research**: `NEW-FEATURES/04-deep-tool-audit-and-growth-research.md`
> **Prerequisites**: Phase 7 completed + **Custom Root Domain** purchased (check `/LEFT/REMAINING.md`) + **Production Supabase Project** created.
> **Goal**: Transform TimePilot from a best-in-class web toolkit into a **persistent, cross-platform daily habit ecosystem** (live Supabase collaboration, browser extension, Slack/Discord bot, custom domain authority, staged Google hub unlocks, performance excellence, multi-language reach, and UX-safe monetization).

---

## Success Criteria
1. Custom root domain live with HTTPS, `301` redirects from `timepilots.netlify.app/*`, verified GSC Domain Property, and Change of Address submitted.
2. Live Supabase Auth + Database + Realtime running on **modern `sb_publishable_...` / `sb_secret_...` keys** with multi-user `/dashboard/team` sync verified across two real accounts.
3. `/poll/[slug]` votes persist centrally in PostgreSQL (with server-side rate limiting & validation).
4. Wave 1 Country Hubs (13 pages) and Wave 2 Airport Hubs (60 pages) unlocked **only after** GSC shows > 80% valid indexed coverage on the core `287` URLs.
5. Browser extension MVP + Slack/Discord `/timepilot` bot MVP live or packaged for store/repo release.
6. Performance & accessibility gates green (`LCP < 2.0s`, `CLS < 0.05`, `INP < 150ms`, zero Playwright hydration errors).

---

## Track 8.1 — Custom Domain Cutover & Search Console Migration *(Next Month)*

- [ ] Purchase root domain (e.g., `timepilot.app` or `.com`).
- [ ] Connect DNS & HTTPS with `trailingSlash: false`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to `https://<new-domain>` in hosting environment.
- [ ] Configure server/CDN **`301` permanent redirects** from `https://timepilots.netlify.app/:splat` → `https://<new-domain>/:splat`.
- [ ] Update hardcoded fallback origins in `app/layout.tsx`, `public/llms.txt`, `public/robots.txt`, and `public/openapi.json`.
- [ ] Verify Domain Property in Google Search Console, submit `/sitemap.xml`, and execute **Change of Address**.
- [ ] Check off Section 1 in `/LEFT/REMAINING.md`.

---

## Track 8.2 — Live Supabase Activation (Modern Publishable & Secret Keys)

> **Important**: Supabase replaced legacy JWT `anon`/`service_role` keys with prefixed **`sb_publishable_...`** and **`sb_secret_...`** keys. This codebase already supports `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (with fallback to `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

- [ ] Create production Supabase project.
- [ ] Run migrations **in exact order**:
  1. `supabase/migrations/20261228000001_initial_schema.sql`
  2. `supabase/migrations/20261228000002_rls_policies.sql`
  3. `supabase/migrations/20261229000003_dashboard_collaboration.sql`
- [ ] Add hosting environment variables (**never commit real values**):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...` — safe for browser, enforces RLS)
  - `SUPABASE_SECRET_KEY` (`sb_secret_...` — **server-only**, NEVER prefix with `NEXT_PUBLIC_`)
- [ ] Configure Supabase Auth Redirect URLs (`https://<domain>/dashboard`) + Magic Link email template + Google OAuth provider.
- [ ] Build server-side `/api/polls/vote` route using `SUPABASE_SECRET_KEY` **only** for validated, rate-limited central `/poll/[slug]` writes (keeping anon reads scoped strictly via RLS).
- [ ] Build server-side **double opt-in DST Alert** endpoint + scheduled Edge Function/cron reading verified `public.dst_subscriptions` rows and emailing 7 days before transitions.
- [ ] Test real two-account Realtime updates (handoff notes, member edits, invites, rotation history) inside `/dashboard/team`.
- [ ] Check off Section 2 in `/LEFT/REMAINING.md`.

---

## Track 8.3 — Staged Google Indexing Unlock *(Strict GSC Gate!)*

> **Do NOT flip these flags early.** Wait until Google Search Console reports **> 80% valid indexed coverage** across the existing `287` canonical URLs.

- [ ] **Wave 1**: Set `ENABLE_INDEX_COUNTRY_HUBS = true` in `/lib/indexing-config.ts` → unlocks **13 Country Hubs** (`287` → `300` URLs). Monitor impressions & crawl stats for 3–4 weeks.
- [ ] **Wave 2**: Set `ENABLE_INDEX_AIRPORT_HUBS = true` in `/lib/indexing-config.ts` → unlocks **60 IATA Airport Hubs** (`300` → `360` URLs).
- [ ] **Wave 3**: Promote Tier 2 city-pair routes selectively based strictly on actual GSC search impressions (never dump thousands of unvetted permutations).
- [ ] Expand dataset thoughtfully from 58 → 120–200 cities only as each city gets complete metadata (holidays, airports, calling codes, daylight notes, unique local copy).
- [ ] Check off Section 3 in `/LEFT/REMAINING.md`.

---

## Track 8.4 — Distribution & Daily-Habit Ecosystem

### 1. Browser Extension (Manifest V3 — Chrome / Edge / Firefox)
- [ ] Create `/extension/` workspace package with:
  - Compact monochrome dark popup showing **3–6 pinned live clocks** (synced with user's TimePilot presets or local storage).
  - Mini 24-hour overlap scrubber bar.
  - 1-click **Copy Discord `<t:UNIX:R>`** button.
  - Context menu action: highlight any time text on a webpage → *"Convert in TimePilot"*.
- [ ] Package & submit to Chrome Web Store and Firefox Add-ons.

### 2. Slack & Discord `/timepilot` Bot MVP
- [ ] Create `/api/integrations/discord` and `/api/integrations/slack` server routes (signature-verified using server env secrets only — **zero hardcoded keys**!).
- [ ] Commands:
  - `/timepilot convert 3pm est to london, tokyo`
  - `/timepilot dst us uk`
  - `/timepilot drop "Launch Stream" 2027-03-14 16:00 utc`
- [ ] Reply with clean structured embeds + optional share link back to the live interactive TimePilot page.

### 3. Organic Launch & High-DR Backlink Submissions
- [ ] Submit `/tools/time-api-playground` + `/public/openapi.json` to GitHub `public-apis`, `awesome-remote-work`, and developer directories.
- [ ] Launch on **Product Hunt**, **Show HN**, **AlternativeTo** (tag as World Time Buddy / Timeanddate alternative), and **SaaSHub**.
- [ ] Record 3 crisp 15–30s dark-mode demo clips:
  1. Discord Timestamp Bulk Series & Live Preview
  2. 2027 US vs EU DST Mismatch Drift Simulator
  3. Focus Mode 24h Scrubber + Monochrome `/dashboard` Cockpit
- [ ] Check off Section 5 in `/LEFT/REMAINING.md`.

---

## Track 8.5 — Performance, QA & Accessibility Hardening

- [ ] Convert large images in `public/images/**` to **WebP/AVIF** (`< 120 KB` hero target).
- [ ] Migrate remaining priority `<img>` elements to `<Image />` (or configure host-supported optimization) to clear `@next/next/no-img-element` warnings.
- [ ] Add **Playwright E2E CI suite** verifying:
  - Zero console hydration mismatch warnings on SSR routes.
  - Desktop Focus Mode scroll lock, top-edge hover navbar reveal, bottom blur arrow unlock, and `Escape` unlock.
  - Light-black right sidebar alignment & zero horizontal overflow at `1024px`, `1280px`, `1440px`, and `390px` mobile.
  - Wide 4-column Tools mega-dropdown hover navigation.
  - `/dashboard` Local Sandbox flow + `Cmd/Ctrl + K` palette.
- [ ] Run Lighthouse CI + Axe dark/light contrast audit (`LCP < 2.0s`, `CLS < 0.05`, `INP < 150ms`).
- [ ] Check off Section 4 in `/LEFT/REMAINING.md`.

---

## Track 8.6 — Internationalization (i18n) & Monetization Tier *(Trigger: 15K–30K+ MAU)*

- [ ] **i18n Rollout** *(after English GSC coverage > 80%)*:
  - Add `/es`, `/fr`, `/de`, `/pt`, `/ja`, and **`/ar` (full RTL)** with `hreflang` alternates.
  - Prioritize Middle East / Gulf Arabic pages around Sun–Thu business weeks & Dubai/Riyadh/Cairo conversion intent (low competition, high B2B value!).
- [ ] **GA4 Attribution Review** (after 30–60 days):
  - Review `affiliate_click`, `tool_action`, and `dashboard_event` conversions; prune low-CTR placements and elevate best-converting travel/remote-work partners.
- [ ] **Sponsored Monochrome Partner Slot** *(trigger: 15K+ MAU)*:
  - Test 1 clean native dark-glass sponsored slot inside the right Focus Mode sidebar.
- [ ] **TimePilot Pro ($5–$9/mo) & Team ($19/mo)** *(trigger: 30K+ MAU)*:
  - Integrate Stripe billing via server-side webhooks.
  - Pro/Team perks: ad-free white-label embeds, unlimited cloud teams, automated email/Slack DST alerts, higher `/api/v1/*` quotas via SHA-256 hashed `api_keys`, optional Google/Outlook read-only Free/Busy overlay.
- [ ] Check off Section 6 in `/LEFT/REMAINING.md`.

---

## Security & Privacy Rules Carried Forward
- Store **SHA-256 hashes** only in `public.api_keys` — never plaintext API tokens.
- Keep `SUPABASE_SECRET_KEY`, Slack signing secrets, Discord public/bot tokens, Resend keys, and Stripe secrets strictly in server-side env vars (**never `NEXT_PUBLIC_`**).
- Validate and rate-limit every public POST endpoint (`/api/polls/vote`, DST alert opt-in, bot webhooks).
- Never use `dangerouslySetInnerHTML` on user-provided poll/team/activity text.
