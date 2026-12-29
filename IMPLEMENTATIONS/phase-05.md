# Phase 5 Implementation Blueprint — Team Workspace, Retention, Distribution & Supabase Activation

> **Source Inputs**: `/NEW-FEATURES/01-social-media-and-market-research.md`, `/NEW-FEATURES/02-feature-roadmap-and-scaling-plan.md`, `/NEW-FEATURES/03-distribution-and-marketing-playbook.md`, and live codebase audit (December 2026).
> **Persistence Strategy**: **Local-first (`localStorage` + shareable URL hash)** by default so TimePilot stays 100% login-free; **Supabase Auth & PostgreSQL activation** ready via pre-built SQL migrations in `/supabase/migrations/` and the repository adapter interface — **zero UI rebuild required**.
> **Growth Target**: Scale from **100 → 30,000+ monthly active users** through viral share loops, backlink-earning embeds, browser extension discovery, and optional saved team workspaces.

---

## 1. Strategic Objective

Phase 5 turns TimePilot's Phase 3 daily-habit utilities and Phase 4 travel/API moat into a **compounding retention and growth engine** — giving remote teams persistent availability workspaces, async polls, offline PWA reliability, lightweight browser extension presence, and a clean opt-in cloud layer powered by Supabase when the owner is ready.

---

## 2. Live Codebase Audit Findings (Persistence & Growth Gaps)

| Audited Area | Current Friction Spotted | Upgrade in Phase 5 |
|---|---|---|
| `components/team-planner-client.tsx` | Stores `members` only in React `useState`; refreshing loses the entire team; no teammate names, custom work hours, custom workdays (Sun–Thu vs Mon–Fri), async handoff notes, or shareable URL hash. | Upgrade to persistent `localStorage` + compressed URL hash state behind the shared storage adapter; support full teammate profiles, custom workweeks, and copyable **Team Availability Card** (Notion, Linear, Slack, email signature). |
| `package.json` | `@supabase/supabase-js` (`^2.58.0`) is **already installed**, yet there is no `/supabase/migrations` folder, no RLS policies, no env placeholders, and no storage adapter contract. | Pre-built migrations & RLS policies are now prepared in `/supabase/migrations/`; Phase 5 wires `SupabaseAdapter` + Auth UI opt-in without rewriting any scheduling UI. |
| `app/manifest.ts` | Web manifest exists, but no service worker caching strategy or offline fallback exists for frequent flyers. | Add lightweight PWA offline shell for live local clocks, previously viewed city pages, and cached `localStorage` team setups. |
| `app/embed/*` & `/widgets` | Widgets exist cleanly (`noindex, follow`) for external sites, but lack a Creator Countdown embed mode and a crisp copy-embed customizer showcasing TimePilot's dark monochrome glass style. | Add Creator Countdown widget + attribution link builder (*"Every embedded clock passes a real editorial backlink"*). |
| OpenGraph Link Previews | Dynamic city pairs and shared meeting URLs rely on static text/hero images rather than showing the actual time comparison visually inside Slack/Discord/X link unfurls. | Generate dynamic `opengraph-image.tsx` preview cards (dark monochrome editorial layout with crisp `tabular-nums` clocks) for shared meeting links and Tier 1 pairs. |

---

## 3. Team Workspace, "My Availability" & Meeting Polls

### 3.1 Local-First Team Planner Upgrade (`/team-timezone-planner`)

- **Works instantly with zero account**:
  - Save multiple team rosters in `localStorage` (e.g., `"Core Product"`, `"Client A"`, `"Nomad Split Day"`).
  - Encode the active roster into a **short stateless URL hash** (`#t=...`) so anyone clicking the shared link immediately sees the exact team overlap — zero database required for launch!
  - Teammate attributes matching `/supabase/migrations/20261228000001_initial_schema.sql`:
    - `name` (optional display name)
    - `role` (e.g., Engineering, Design, Support)
    - `citySlug` + `ianaTimezone`
    - `workStart` / `workEnd` (e.g., `09:30`–`18:30`, half-hour supported)
    - `workdays` (e.g., `[1,2,3,4,5]` Mon–Fri or `[0,1,2,3,4]` Sun–Thu)
    - `handoffNote` (e.g., *"Prefers async Loom updates; live window 14:00–16:00 UTC"*)
- **1-Click "Team Availability Card" Export**:
  - Plain-text, Markdown (for Notion / GitHub / Linear), and Slack channel-topic summary.
  - Personal **"My Availability" link** for digital nomads and freelancers to drop into email signatures or LinkedIn bios.

### 3.2 Async Meeting Polls (Opt-In When Supabase Is Enabled)

- **User flow**:
  1. Organizer picks 3–5 candidate slots from the Phase 3 Time Scrubber and sets a poll title + expiration date.
  2. Creates a shareable link (`/poll/[slug]`) backed by `meeting_polls` and `poll_votes`.
  3. Respondents vote `Yes / Maybe / No` **in their own detected timezone — no account required!**
  4. Organizer sees live ranked consensus and clicks **Confirm & Export `.ics` / Google Calendar**.
- **Privacy & Indexing**: Keep `/poll/*` strictly `robots: { index: false, follow: false }` so private team polls never appear in Google search results.

---

## 4. Zero-Rebuild Supabase Activation Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     TIMEPILOT UI COMPONENTS (UNCHANGED)                      │
│   TeamPlannerClient · SchedulingWorkbench · CreatorDropPlanner · PollView    │
└──────────────────────────────────┬───────────────────────────────────────────┘
                                   │ calls typed interface
                                   ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                    lib/storage/types.ts  (Stable Contract)                   │
│   saveTeam · listTeams · deleteTeam · saveSchedule · saveCreatorDrop         │
│   getPreferences · savePreferences · createPoll · submitVote                 │
└──────────────────┬───────────────────────────────────────┬───────────────────┘
                   │ Default (Now, Zero Login)             │ Opt-In (Phase 5)
                   ▼                                       ▼
┌─────────────────────────────────────┐  ┌─────────────────────────────────────┐
│   lib/storage/local-adapter.ts      │  │   lib/storage/supabase-adapter.ts   │
│   • localStorage persistence        │  │   • Uses @supabase/supabase-js      │
│   • URL hash import/export          │  │   • Respects RLS policies           │
│   • Instant guest usability         │  │   • One-click guest->cloud sync     │
└─────────────────────────────────────┘  └─────────────────────────────────────┘
                                                           │
                                                           ▼
                                         ┌─────────────────────────────────────┐
                                         │  Supabase PostgreSQL + Auth         │
                                         │  (Pre-built in /supabase/migrations)│
                                         │  profiles, teams, team_members,     │
                                         │  saved_schedules, meeting_polls,    │
                                         │  poll_votes, creator_drops,         │
                                         │  dst_subscriptions, api_keys        │
                                         └─────────────────────────────────────┘
```

### Activation Steps (When Ready to Connect a Real Supabase Project)

1. Create a Supabase project and copy the **Project URL** and **Anon / Publishable Key** into your deployment environment variables (listed cleanly in `.env.example` — **never** commit secret service-role keys to git or prefix them with `NEXT_PUBLIC_`).
2. Apply both prepared SQL migration files in order:
   - `supabase/migrations/20261228000001_initial_schema.sql`
   - `supabase/migrations/20261228000002_rls_policies.sql`
3. Enable desired Auth providers inside Supabase (Email Magic Link recommended first for lowest friction; optional Google/GitHub OAuth later).
4. Add `lib/storage/supabase-adapter.ts` implementing the Phase 3 contract + `lib/supabase/client.ts` (browser client) and `lib/supabase/server.ts` (server client).
5. Add an optional `"Sign in to sync across devices"` button inside the Team Planner toolbar — **never gate core calculators or converters behind login!**
6. On first sign-in, offer a one-click prompt to migrate existing `localStorage` teams & saved schedules cleanly into PostgreSQL.

> **Security Checklist**: All tables enforce Row Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`). `api_keys` stores **SHA-256 hashes only** (`key_hash`), never raw keys. `poll_votes` validates poll expiration and allows guest voting only on open public polls.

---

## 5. Retention, Ecosystem & Distribution Layer

### 5.1 Progressive Web App (PWA) Offline Mode
- Extend `app/manifest.ts` with proper icons, `theme_color: "#0a0a0a"`, `background_color: "#0a0a0a"`, and `display: "standalone"`.
- Cache static app shell, timezone database math, and recently viewed city clocks so travelers on airplanes can still convert arrival times offline.
- Respect the `15% mobile sticky cap` — trigger install prompts gently only after repeat engagement (never on first page load).

### 5.2 Dynamic OpenGraph Preview Cards (`opengraph-image.tsx`)
- Generate crisp **1200×630 dark-first editorial unfurl cards** when links are pasted in Slack, Discord, X, LinkedIn, or WhatsApp:
  - City clocks: `Tokyo · 22:14 JST · UTC+9`
  - Shared meeting links: Side-by-side proposed slot + DST notice
  - Creator drop links: Event title + host UTC/local time
- High leverage: Turns every pasted TimePilot link into a clean visual billboard!

### 5.3 Lightweight Browser Extension (Chrome / Edge / Firefox)
- Companion popup extension (minimal Manifest V3 bundle) showing:
  - Pinned 3–6 city live clocks
  - Mini 24h scrub bar synced with `localStorage` / optional Supabase account
  - Quick Discord `<t:UNIX:R>` timestamp copy button
  - Direct link back to full TimePilot tools.
- Drives steady daily branded searches and high-trust backlinks from `chromewebstore.google.com`.

### 5.4 Slack & Discord DST Alert Bots (Phase 5 Stretch / Pro Layer)
- Slash command `/timepilot 3pm EST` or `/overlap london tokyo new-york`
- Automated bi-annual **DST Mismatch Warning** posted to subscribed channels 7 days before US/EU/UK/AU clock transitions (powered by `dst_subscriptions` table).

### 5.5 Internationalization (i18n) Expansion Plan
- Stage localization *after* Phase 2–4 English indexing exceeds 80%:
  - Priority locales: `es` (Spanish), `fr` (French), `de` (German), `pt` (Portuguese), `ja` (Japanese), `ar` (Arabic — RTL testing required).
  - Always implement proper `hreflang` bidirectional tags and localized IANA city names via `Intl.DisplayNames`.

---

## 6. 90-Day Distribution & Authority Playbook (From `03-distribution-and-marketing-playbook.md`)

| Window | Product Milestone | Distribution Action | Target Outcome |
|---|---|---|---|
| **Days 1–30** | Phase 3 live (`Time Scrubber`, `Snippet Exporter`, `Discord Timestamps`, `Creator Drop Planner`) | Submit to **AlternativeTo, SaaSHub, GitHub awesome-remote-work**; seed genuine helpful answers in `r/remotework`, `r/digitalnomad`, `r/discordapp`; migrate off `netlify.app` when domain budget allows. | 5–10 referring domains; GSC validation moving green. |
| **Days 31–60** | Phase 4 live (`Jet Lag .ics`, `Multi-Leg Arrival`, `DST Radar`, `Business Days`, `/api/v1/*`) | Launch **Product Hunt** + **Show HN** + `r/InternetIsBeautiful` + `r/travel` (20s demo GIFs, zero popups); publish 10 YouTube Shorts / Reels / TikToks. | 20+ referring domains; 1,000–3,000 monthly visitors. |
| **Days 61–90** | Phase 5 live (`Team Availability`, `PWA`, `Dynamic OG`, optional `Supabase` sync) | Full **March/October DST awareness push** on Reddit, LinkedIn, & remote-work newsletters offering free embeddable clock widgets; publish Chrome extension. | 40+ referring domains; **3,000–10,000+ monthly visitors**; promote staged hubs only once GSC indexed ratio > 80%. |

### North Star Metrics Dashboard
1. **Returning Users (%)** — target **> 25%** (validates daily-habit utility).
2. **Viral Action Events** (`scrubber_drag`, `snippet_copy`, `discord_copy`, `scheduler_ics`, `team_share`) — measures copy-paste & embed loops.
3. **Referring Domains & Active Widget Embeds** — #1 driver to unlock full Google indexing.
4. **GSC Indexed Ratio & CTR** — weekly check until indexed **> 80%** and CTR **> 2%**.
5. **Contextual Affiliate CTR** — non-intrusive dark-glass inline cards on travel, jet-lag, arrival, and city pages (never blocking tools).

### Optional Freemium Monetization Ladder *(Never Paywall Core Calculators)*
- **Free Forever**: All clocks, converters, 24h Time Scrubber, Discord timestamps, Creator Drop planner, Jet Lag `.ics`, DST Radar, public API free tier, and local-first team planner.
- **Optional Pro ($5–$9/mo once traffic hits 30K+/mo)**: Saved multi-team cloud workspaces, Slack/Discord automated DST alerts, white-label ad-free embeds, higher API rate limits, and custom vanity availability URLs.

---

## 7. Acceptance Criteria & Verification Checklist

- [ ] `/team-timezone-planner` persists rosters in `localStorage` and shareable URL hashes with custom work hours, workdays (Mon–Fri & Sun–Thu), and async handoff notes.
- [ ] One-click Team Availability Card exports cleanly for Slack, Notion/Markdown, and email signatures.
- [ ] Supabase SQL migrations (`/supabase/migrations/*`) apply cleanly on a fresh PostgreSQL instance with zero errors and verified Row Level Security policies.
- [ ] Switching from `LocalStorageAdapter` to `SupabaseAdapter` requires zero rewrites to UI components; guest-to-cloud migration imports existing local teams safely.
- [ ] Private routes (`/poll/*`, account settings) emit `noindex, nofollow`; core public tools remain fast, accessible, and ad-safe (`LCP < 2.0s`, `CLS < 0.05`, `INP < 150ms`).
- [ ] PWA manifest & offline fallback work reliably; dynamic OG cards render crisp `tabular-nums` previews in social link debuggers.
- [ ] Distribution assets align with all 6 dark-first editorial visuals in `/public/images/features/`.
