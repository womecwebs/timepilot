# TimePilot — Living Remaining Items Checklist (`/LEFT`)

> **How to use this file**: Every item still pending, external, or deferred lives here.
> Whenever we complete an item in a future turn, check it off (`[x]`) with the completion date or remove it so nothing is ever missed or forgotten.

---

## 1. Custom Domain & Search Console Migration *(Planned: Next Month)*
- [ ] **Purchase custom root domain** (e.g., `timepilot.app` or `.com`).
- [ ] **Connect DNS & HTTPS** on your host (Netlify/Vercel) with `trailingSlash: false`.
- [ ] **Set `NEXT_PUBLIC_SITE_URL`** environment variable to the new root domain (auto-updates `canonicalUrl`, `sitemap.xml`, metadata, and JSON-LD).
- [ ] **Configure `301` permanent redirects** from `https://timepilots.netlify.app/*` → `https://<new-domain>/*`.
- [ ] **Update hardcoded fallback URLs** in `app/layout.tsx`, `public/llms.txt`, and `public/robots.txt`.
- [ ] **Verify Domain Property in Google Search Console**, submit new sitemap, and run Change of Address tool.

## 2. Live Supabase Auth, Database & Realtime Activation
- [x] **Create production Supabase project & run migrations 1–3** *(user confirmed)*.
- [ ] **Run optional follow-up migration 4** (`supabase/migrations/20261229000004_fix_rls_recursion.sql`) in Supabase SQL Editor to prevent recursive RLS policy errors for invited team members and enable owner deletion on rotation history.
- [ ] **Confirm env variables are set in every runtime** (both your hosting provider and this preview environment, since no Supabase env vars were detected inside the container shell during the automated check):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` *(safe for browser, respects RLS)*
  - `SUPABASE_SECRET_KEY` *(server-only — never expose to browser code)*
- [ ] **Configure Auth Redirect URLs & Google OAuth Provider** in Supabase Dashboard (`https://<domain>/dashboard`).
- [ ] **Run live end-to-end sign-in, password reset, multi-user invite acceptance & Realtime live sync test** between two separate browser accounts on `/dashboard/team`.
- [x] **Add `/api/polls/vote` server route** using server-only `SUPABASE_SECRET_KEY` with validation and rate limiting *(requires live env vars in runtime to persist votes)*.
- [x] **Add `/api/dst-alerts` opt-in & unsubscribe server route** writing to `public.dst_subscriptions` *(outbound email delivery & scheduled cron still pending)*.
- [ ] **Wire automated DST email/webhook delivery** reading verified `public.dst_subscriptions` rows (via Resend or Supabase Edge Function cron).

## 3. Staged Google Indexing Unlock *(Do NOT flip early!)*
- [ ] Monitor Google Search Console weekly until the current **287 canonical URLs** maintain **> 80% valid indexed coverage**.
- [ ] **Wave 1**: Flip `ENABLE_INDEX_COUNTRY_HUBS = true` in `lib/indexing-config.ts` (unlocks 13 country hubs).
- [ ] **Wave 2**: Flip `ENABLE_INDEX_AIRPORT_HUBS = true` in `lib/indexing-config.ts` (unlocks 60 IATA airport hubs).
- [ ] **Wave 3**: Promote Tier 2 city pairs selectively based strictly on real GSC query impressions.

## 4. Performance, Testing & Accessibility Polish
- [ ] **Convert large `public/images/*` assets to WebP/AVIF** (`< 120 KB` hero target) and migrate priority `<img>` slots to `<Image />` (or remove `unoptimized: true` if host supports image optimization) to eliminate remaining `@next/next/no-img-element` ESLint warnings.
- [ ] **Add CI Playwright browser E2E suite** testing console hydration warnings, Focus Mode scroll-lock/top-hover reveal/bottom arrow unlock, wide mega-menu hover, and mobile layout across all core routes.
- [ ] **Run Lighthouse CI & Axe accessibility audit** in both dark and light modes (verify `LCP < 2.0s`, `CLS < 0.05`, `INP < 150ms`).

## 5. Organic Distribution & Ecosystem Expansion
- [ ] **Submit TimePilot tools** to Product Hunt, Show HN, AlternativeTo, SaaSHub, GitHub `awesome-remote-work`, and `public-apis`.
- [ ] **Record 3 short 15–30s dark-mode demo clips** (Discord timestamps, 2027 DST mismatch weeks, Focus Mode 24h Scrubber).
- [x] **Create Manifest V3 browser extension starter (`/extension/`)** with pinned live clocks, 24h overlap scrubber, Discord `<t:UNIX:R>` copy, and right-click conversion menu *(store icon assets & Web Store / Firefox submission still pending)*.
- [x] **Build Slack & Discord `/timepilot` webhook routes** (`/api/integrations/discord`, `/api/integrations/slack`) with Ed25519 / HMAC-SHA256 verification *(requires registering app endpoints & setting server env secrets)*.
- [ ] **Internationalization (i18n)** once English GSC coverage exceeds `80%` (`/es`, `/fr`, `/de`, `/pt`, `/ja`, `/ar` RTL).

## 6. Monetization & Future Revenue Tier *(Trigger: 15K–30K+ MAU)*
- [ ] **Review GA4 `affiliate_click` & `tool_action` reports** after 30–60 days to prune low-CTR slots and promote top partners.
- [ ] **Test one monochrome Sponsored Partner slot** in the right sidebar once monthly traffic exceeds 15K.
- [ ] **Launch optional TimePilot Pro ($5–$9/mo) / Team ($19/mo)** with Stripe billing (unlimited cloud teams, automated DST alerts, higher `/api/v1/*` rate limits via hashed `api_keys`, white-label ad-free embeds).

---

## Completed in Phase 6 (December 2026) — Reference Only
- [x] Monochrome glass cockpit **`/dashboard`** mirroring all 10 core tools (public SEO URLs kept live & canonical).
- [x] Real Supabase Auth (Magic Link, Email/Password, Google OAuth-ready) + **Local Sandbox Preview**.
- [x] Phase 6 Collaboration SQL migration (`workspace_members`, `team_activity`, `rotation_history` + RLS + Realtime).
- [x] Live **Team Handoff Feed**, **Meeting Rotation Fairness Tracker**, and **Collaborator Invite Manager**.
- [x] Wide 4-column **hover Tools mega-dropdown** in global navbar.
- [x] Global **`Cmd/Ctrl + K` Command Palette** with instant natural-language conversion & saved team jump.
- [x] **Desktop scroll-triggered Focus Mode** on non-dashboard tool pages (hidden navbar with top-hover reveal, pinned banner, viewport tool fit, affiliate-only right sidebar, bottom blur arrow unlock, dark Related Tools cards above footer).
- [x] Seasonal **2027 US vs Europe DST Mismatch Guide** (`/guides/us-vs-europe-dst-mismatch-2027`) + generated artwork.
- [x] Dynamic **`1200×630` OpenGraph card** (`/opengraph-image`).
- [x] `SoftwareApplication` JSON-LD on dynamic scheduling tools & updated `public/llms.txt`.
- [x] 7-day `localStorage` cache for `/api/holidays` inside `PublicHolidays`.
- [x] Contextual affiliate intent matcher (`getContextualOffers`) & typed GA4 attribution helpers.
- [x] Automated Node accuracy test harness (`scripts/test-accuracy.mjs` — 7/7 DST/offset/Date-Line assertions).

## Completed in Phase 7 & Auth Hardening (December 2026) — Reference Only
- [x] Removed all demo/sandbox bypasses and all API key / env var statements from dashboard UI; added password reset flow, strict authenticated remote hydration, and explicit one-click browser data import on Settings.
- [x] Added follow-up migration `supabase/migrations/20261229000004_fix_rls_recursion.sql` fixing recursive workspace member RLS policy.
- [x] Added **light-dark monochrome scrollbars** globally across Focus Mode tool pages and `/dashboard`, plus **desktop collapsible left sidebar** (`localStorage`-persisted icon rail).
- [x] **Track 7.1**: Shared SSR-safe habit layer (`lib/user-pins.ts`), `RecentPairsStrip`, `SaveToDashboardLink`, and `SoftwareAppJsonLd`.
- [x] **Track 7.2**: Upgraded `/tools/discord-timestamp-generator`, `/tools/creator-drop-planner`, `/tools/dst-mismatch-radar` (with 2027–2028 CSV/JSON exports), and `/tools/business-days-calculator`.
- [x] **Track 7.3**: Differentiated all 12 dynamic `/tools/[slug]` pages via `ToolSpecialistPanel`.
- [x] **Track 7.4**: Upgraded all 10 flagship root tool pages (`/clock`, `/time-converter`, `/time-difference`, `/meeting-planner`, `/business-hours`, `/team-timezone-planner`, `/jet-lag-calculator`, `/arrival-time-calculator`, `/weather`, `/daylight-saving-time`) with daily-habit upgrades and `SoftwareApplication` JSON-LD.
- [x] **Track 7.5**: Added OpenAPI 3.1 spec (`public/openapi.json`), upgraded `Cmd/Ctrl + K` Command Palette copy actions, and added `/widgets` size presets, platform tabs, and attribution toggle.
- [x] Expanded `scripts/test-accuracy.mjs` to 10/10 assertions.

## Completed in Phase 7 Redesign & Banner Cleanup (December 2026) — Reference Only
- [x] Removed all visible `"AD"`, `"PARTNER"`, `"Partner link"`, and `"Featured partners"` labels from `components/ad-units.tsx`, `components/focus-tool-shell.tsx`, and `components/travel-popup.tsx` with **no replacement label badge**.
- [x] Created shared monochrome cockpit UI primitives (`components/tool-cockpit.tsx`) and added dark `cockpit` variants to `CitySearch`, `WeatherCard`, `PublicHolidays`, `LiveClock`, and `ClockGrid`.
- [x] Rebuilt all **27 interactive tool surfaces** (10 flagship root tools + 4 dedicated growth tools + 12 unified dynamic `/tools/[slug]` pages + `/widgets`) into a compact, tabbed dark monochrome cockpit matching `/dashboard` inside Focus Mode.
- [x] Fixed broken `SaveToDashboardLink` routes on `/time-difference` (`/dashboard/converter`), `/business-hours` (`/dashboard/clocks`), and `/weather` (`/dashboard/clocks`).
- [x] Created `/REPORT/` folder and published `/REPORT/phase-07-redesign-report.md` (ongoing workflow: write a report after every completed implementation).

## Completed in Phase 8 & Affiliate Cleanup (January 2027) — Reference Only
- [x] Removed visible affiliate brand names (`Expedia`, `Kiwi.com`, `Viator`, `Villiers Jets`, `Amazon`) from all affiliate cards and banners while preserving destination links (`lib/affiliate-links.ts`, `components/ad-units.tsx`, `components/affiliate-cards.tsx`).
- [x] Added validated, rate-limited server API routes `/app/api/polls/vote/route.ts` and `/app/api/dst-alerts/route.ts` using server-only Supabase REST credentials (`503` when unconfigured, zero mock success).
- [x] Added shared command processor `lib/bot-commands.ts` plus signature-verified `/app/api/integrations/discord/route.ts` (Ed25519) and `/app/api/integrations/slack/route.ts` (HMAC-SHA256 + replay check) webhooks.
- [x] Added self-contained Manifest V3 browser extension starter in `/extension/` (`manifest.json`, `popup.html`, `popup.css`, `popup.js`, `background.js`, `README.md`).
- [x] Added blank server-only `DISCORD_PUBLIC_KEY` and `SLACK_SIGNING_SECRET` placeholders to `.env.example`.
- [x] Preserved strict GSC indexing gates (`ENABLE_INDEX_COUNTRY_HUBS` and `ENABLE_INDEX_AIRPORT_HUBS` untouched; `287` canonical URLs preserved).
- [x] Published `/REPORT/phase-08-implementation-report.md`.
- [x] Created `/COMPLETE_PHASE_AND_API_SETUP_GUIDE.md` covering Phases 1–8 and step-by-step setup/testing for every API key and environment variable.
- [x] Removed Focus Mode and the right sidebar from `/clock` and redesigned it as a scrollable flagship horology studio (`components/world-clock-studio.tsx`).
- [x] Published `/REPORT/world-clock-redesign-and-setup-guide-report.md`.

## Completed in GSC Audit, Affiliate Compliance & Auth Fix (January 2027) — Reference Only
- [x] Removed **Magic Link** tab/button from `/dashboard` auth gate (`components/dashboard/dashboard-auth-gate.tsx`); defaulted to `Sign In`, added `Confirm password`, show/hide password toggle, and clearer email/password signup feedback (`lib/storage/supabase-adapter.ts`).
- [x] Audited all affiliate cards/banners: confirmed zero rendered `"Expedia"`, `"Kiwi.com"`, `"Viator"`, `"Villiers"`, `"Amazon"`, or `"· Ad"` strings in `components/`; identified stale Netlify deploy as why old labels remained visible.
- [x] Added required verbatim Amazon Associates disclosure (`"As an Amazon Associate I earn from qualifying purchases."`) to `app/affiliate-disclosure/page.tsx` and `components/affiliate-rotating-banner.tsx`; fixed typo (`required use` → `required to use`) and stabilized `Last updated` to `January 2027`.
- [x] Fixed **48 broken `/meeting-planner/...` 404 internal links** on `/clock/[city]` pages (`components/city-scheduling-suite.tsx`) and guarded dynamic pair links in `/time-difference`, `/time-converter`, and `/embed/meeting-overlap` with `isTier1MeetingPair` / `isTier1TimeDiffPair`.
- [x] Switched `app/layout.tsx` `metadataBase` and `openGraph.url` to use `SITE_URL` from `@/lib/seo-config`, and added honest static `lastModified` (`2027-01-01`) to `/clock` and `/affiliate-disclosure` in `app/sitemap.ts`.
- [x] Published `/REPORT/gsc-indexing-and-traffic-audit-2027-01-01.md` and `/REPORT/affiliate-compliance-and-auth-fix-report.md`.
- [x] Restored all valid non-Tier-1 city-pair URLs (`dynamicParams = true` + self-pair guard) across `meeting-planner`, `jet-lag`, and `time-difference` dynamic routes so the 3 GSC `404` URLs and 3 broken duplicate-canonical pair URLs return `200 OK` with self-canonical + `noindex, follow` (`verify-seo.mjs` stays at 287 canonical URLs).
- [x] Published `/REPORT/gsc-404-and-duplicate-canonical-fix-report.md`.
- [x] Added in-dashboard **Verify your email address** banner (`components/dashboard/dashboard-shell.tsx`) with **Resend email** + **I've verified** refresh controls, plus resend button on signup screen (`components/dashboard/dashboard-auth-gate.tsx`) and `/REPORT/supabase-email-and-google-auth-branding-guide.md`.
- [ ] **Manual Next Step**: In Supabase, decide on `Confirm email` (OFF for instant dashboard access + banner, or ON with Custom SMTP), replace email templates/SMTP sender with **TimePilot**, and finish Google OAuth Branding + Verification.
