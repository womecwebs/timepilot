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
- [ ] **Create production Supabase project**.
- [ ] **Run SQL migrations in order**:
  1. `supabase/migrations/20261228000001_initial_schema.sql`
  2. `supabase/migrations/20261228000002_rls_policies.sql`
  3. `supabase/migrations/20261229000003_dashboard_collaboration.sql`
- [ ] **Add env variables** to hosting environment:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...` — safe for browser, respects RLS; replaces legacy `anon` key)
  - `SUPABASE_SECRET_KEY` (`sb_secret_...` — **server-only**, never prefix with `NEXT_PUBLIC_`; replaces legacy `service_role` key)
- [ ] **Configure Auth Redirect URLs & Google OAuth Provider** in Supabase Dashboard (`https://<domain>/dashboard`).
- [ ] **Test real multi-user invite acceptance & Realtime live sync** between two separate browser accounts on `/dashboard/team`.
- [ ] **Switch `/poll/[slug]` writes to Supabase** once live keys are connected so guest votes persist centrally without needing updated `#p=` links.
- [ ] **Wire automated DST email/webhook alerts** reading from `public.dst_subscriptions` (via Resend or Supabase Edge Function cron).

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
- [ ] **Ship Manifest V3 Chrome/Edge/Firefox Extension** (pinned team clocks + mini scrub + Discord `<t:UNIX:R>` button).
- [ ] **Build official Slack / Discord `/timepilot` bot** posting live timezone conversions & DST warnings.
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
