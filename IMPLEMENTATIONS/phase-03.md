# Phase 3 Implementation Blueprint — Daily-Habit Utilities, Tool Upgrades & Viral Copy Loops

> **Source Inputs**: `/NEW-FEATURES/01-social-media-and-market-research.md`, `/NEW-FEATURES/02-feature-roadmap-and-scaling-plan.md`, `/NEW-FEATURES/03-distribution-and-marketing-playbook.md`, and live codebase audit (December 2026).
> **Rollout Strategy**: **Index high-intent daily-habit tools first**; preserve all **281 existing Phase 2 canonical sitemap URLs** (`dynamicParams = false`, `trailingSlash: false`). Zero breaking changes to live routes or existing monetization placements.
> **Persistence Layer**: `localStorage` + stateless shareable URL query/hash strings behind a clean repository adapter interface (zero signup required; ready for Phase 5 Supabase upgrade).

---

## 1. Strategic Objective

Phase 3 converts TimePilot from a one-off search lookup site into a **daily-use habit utility** that remote workers, Discord/YouTube creators, and freelancers bookmark and share inside group chats. It directly resolves the top three Reddit/Discord complaints:

1. **World Time Buddy fatigue** — legacy Excel-like UI and clutter → replaced by a crisp, dark-first, touch-friendly **24-Hour Visual Time Scrubber**.
2. **The "Let's meet at..." copy-paste friction** — manual transcription across 4 cities → solved by a **1-Click "Write My Message" Snippet Exporter**.
3. **Global announcement confusion** (`"8 PM EST"`) → solved by a best-in-class **Discord Timestamp Generator** and **Creator Drop Planner**.

---

## 2. Live Codebase Audit Findings (Fix Before / Alongside Phase 3 Features)

During the pre-Phase 3 audit of the live tool pages, the following real defects and upgrade opportunities were identified:

| Audited File | Exact Issue Spotted | Required Upgrade in Phase 3 |
|---|---|---|
| `components/scheduling-workbench.tsx` | Minified onto 4 lines; rigid whole-hour click cells only; raw emoji legend (`🟩 🟨 ⬜`); no draggable cursor; no `12h/24h` toggle; no snippet exporter; no DST drift alert; hardcoded `https://timepilots.netlify.app` embed fallback. | Decompose into clean, readable TypeScript modules; replace button grid with the interactive 24-hour Time Scrubber; use accessible color + text-label bands (`Business`, `Awake`, `Sleep`); read base URL from `SITE_URL`; add Snippet Exporter & DST Warning Banner. |
| `app/tools/[slug]/page.tsx` | Uses `prose prose-slate dark:prose-invert` even though **`@tailwindcss/typography` is not installed** in `package.json` — so guide prose and `<ol>` steps render unstyled. Breadcrumb links to `/tools/meeting-time-calculator` instead of a `/tools` hub. | Replace `prose` classes with explicit editorial Tailwind typography (matching `components/markdown-body.tsx` and `components/article-shell.tsx`). Create `/tools` index hub and update breadcrumbs cleanly. |
| `components/tool-specialist-panel.tsx` | Minified single-line JSX; holiday comparison hardcodes only **9 countries** (`US, GB, JP, AU, DE, GR, IN, CA, FR`) instead of all **42 countries** in `lib/country-info.ts`; offset diff prints `"1 hours"` (no singular grammar or `:30` formatting polish). | Format cleanly; wire `countries` dynamically from `lib/country-info.ts`; fix pluralization and fractional offset formatting (`+5h 30m`); link DST diagnostics to the Phase 4 DST Radar once shipped. |
| `components/global-search.tsx` | Naive substring matching (`label.toLowerCase().includes(...)`) only; cannot parse time phrases or IATA airport routes. | Upgrade into a **Natural-Language Omnibox** resolving queries like `"3pm EST to Tokyo"`, `"10:30 London in SF"`, and `"JFK to SIN 18h"` inline above page-navigation matches. |
| `lib/scheduling-engine.ts` | Evaluates stored business hours & sleep bands accurately (including half-hour zones), but lacks helper checks for upcoming DST mismatch weeks and per-participant `12h/24h` formatting. | Add `detectDstDriftWarning()`, `formatTimePreference(hour, minute, mode)`, and structured `SnippetPayload` builders without altering existing exported signatures used by live pages. |
| `app/sitemap.ts` | Hardcoded `lastModified` strings (`'2026-07-20'`, `'2026-12-27'`) on `guides`, `remoteWorkPages`, and `schedulingTools`. | Pull real `dateModified` fields dynamically from each data module (already added to `guides` and `blogPosts`). |

---

## 3. Brand Design Assets Allocated to Phase 3

All assets live in `/public/images/features/` (16:9 dark-first architectural editorial photography, zero text baked in, Leica 35mm neutral-obsidian aesthetic). Always render with `referrerPolicy="no-referrer"`, descriptive `alt` text, and a measured dark scrim (`bg-gradient-to-t from-neutral-950 via-black/70 to-black/40`) when overlaid with white text.

| Asset Path | Feature / Placement | Visual Direction |
|---|---|---|
| `/images/features/time-scrubber.jpg` | `/tools` Hub Hero + `/tools/meeting-time-calculator` visual preview / OG card | Dark charcoal desk with anodized laptop and matte black analog clock under warm tungsten rim light. |
| `/images/features/creator-studio.jpg` | `/tools/discord-timestamp-generator` & `/tools/creator-drop-planner` Hero + OG card | Moody dark broadcast studio desk, matte black condenser mic, warm neutral monitor backlighting. |

> **Design Rule**: Keep `rounded-none` sharp dark-glass styling for affiliate ad slots, `rounded-lg` light-dark surfaces (`bg-neutral-100/90 dark:bg-neutral-900/90`) for sticky editorial/tool sidebars, `tabular-nums` on every clock/offset/Unix timestamp, and unboxed `·`-separated metadata (zero static pill clutter).

---

## 4. Feature Specifications & Architecture

### 4.1 Interactive 24-Hour Visual "Time Scrubber"

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  [12h | 24h]   Date: 2026-03-18   Duration: [60 min v]   [+ Add City]       │
├──────────────────────────────────────────────────────────────────────────────┤
│  ▲ DST Note: US & UK clocks are mismatched this week (London +4h, not +5h)   │
├──────────────────────────────────────────────────────────────────────────────┤
│  UTC Timeline:  00   03   06   09   12   | 14:00 |   18   21   24            │
│                                          ▼                                   │
│  New York (EDT) [▓▓▓▓▓░░░░░░|████████████|████░░░░░░░]  10:00 AM  Thu  Work  │
│  London   (GMT) [▓▓░░░░░░░██|████████████|██░░░░░▓▓▓▓]   2:00 PM  Thu  Work  │
│  Tokyo    (JST) [██████████▓|▓▓▓▓▓▓▓▓▓▓▓▓|░░░░░░█████]  11:00 PM  Thu  Sleep │
│                              ▲ draggable hairline                            │
├──────────────────────────────────────────────────────────────────────────────┤
│  Legend:  ■ Business   ■ Awake / Flexible   ■ Sleep   (text + pattern)       │
├──────────────────────────────────────────────────────────────────────────────┤
│  [Copy Slack] [Copy Discord] [Copy Email] [Google Cal] [.ICS] [Share Link]   │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Key Capabilities**:
  - Single draggable vertical hairline cursor supporting **pointer drag, touch scrub, click-to-jump, and keyboard arrows** (`Left/Right` = ±30 min, `Shift+Left/Right` = ±60 min, `Home/End` = 00:00/23:30 UTC).
  - Stacked city rows with **30-minute visual resolution** (essential for India `UTC+05:30`, Nepal `UTC+05:45`, Adelaide `UTC+09:30`, Newfoundland `UTC-03:30`).
  - Persistent `12h / 24h` toggle stored in `localStorage` (`timepilot-clock-format`).
  - Day rollover badges (`+1 day` / `-1 day`) rendered cleanly inline whenever a city crosses midnight relative to the reference city.
  - **Accessible dual-channel band styling** (never color alone): color + subtle border/label (`Business`, `Awake`, `Sleep`).
  - Inline holiday check placeholder hook (wired live in Phase 4 to `/api/holidays` with zero layout shift).
  - **Responsive Mobile Layout**: On `<768px`, enable horizontal momentum scroll inside the timeline container while pinning the city label column (`sticky left-0`) and keeping the touch cursor target `>= 44px` tall.

### 4.2 1-Click "Write My Message" Snippet Exporter

- Positioned directly beneath the Time Scrubber selection (`aria-live="polite"` confirmation via `sonner` toast).
- **Four instant copy formats** (tabs or compact segmented control):
  1. **Slack / Teams**:
     `Proposed sync: Thu, Mar 18 · 10:00–11:00 AM New York (EDT) / 2:00–3:00 PM London (GMT) / 11:00 PM–12:00 AM Tokyo (JST)`
  2. **Discord (Dynamic Unix Tag)**:
     `Proposed sync: <t:1773842400:F> (<t:1773842400:R>)`
  3. **Email / Plain Text** (includes automatic DST drift note when detected):
     ```
     Hi team,
     Does this window work for our 60-minute sync on Thu, Mar 18?
     - New York: 10:00–11:00 AM EDT (UTC-4)
     - London: 2:00–3:00 PM GMT (UTC+0)
     - Tokyo: 11:00 PM–12:00 AM JST (+1 day, UTC+9)
     Note: US & UK are currently in a DST mismatch week (4h gap instead of 5h).
     Live view: https://timepilots.netlify.app/tools/meeting-time-calculator?cities=...
     ```
  4. **Markdown Table** (for Notion, Linear, GitHub issues, and RFCs).
- **Calendar & Share Actions**: Keep Google Calendar link, Outlook Web link, `.ics` download, and `Share URL` right beside copy buttons.
- **Analytics Events** (via existing `lib/analytics.ts`): `snippet_copy` (`format: 'slack' | 'discord' | 'email' | 'markdown'`), `scrubber_drag`, `clock_format_toggle`.

### 4.3 Discord Timestamp Generator (`/tools/discord-timestamp-generator`)

- **Core Target Keywords**: `discord timestamp generator`, `unix timestamp converter`, `discord relative time tag`.
- **Interactive Controls**:
  - Date picker, time picker (`12h/24h` aware), and city/IANA timezone selector (defaults to user's detected local zone).
  - Reverse input: **paste any raw Unix timestamp** (seconds or milliseconds) to decode it immediately into local + UTC wall time.
  - **All 7 official Discord format rows** rendered with live ticking preview and individual 1-click Copy buttons:
    - `:t` Short Time (`14:30`)
    - `:T` Long Time (`14:30:00`)
    - `:d` Short Date (`18/03/2026`)
    - `:D` Long Date (`18 March 2026`)
    - `:f` Short Date/Time (`18 March 2026 14:30`)
    - `:F` Long Date/Time (`Wednesday, 18 March 2026 14:30`)
    - `:R` Relative (`in 3 hours`, updates every second client-side)
  - **"Copy Announcement Block"**: Ready-to-paste event message combining `:F`, `:R`, and an optional subtle TimePilot live link.
  - Zero login, zero blocking popup; include a crisp dark editorial FAQ section (how Discord renders tags per viewer, Unix seconds vs ms, daylight saving safety) + `FAQPage` & `BreadcrumbList` JSON-LD schemas.

### 4.4 Creator Drop Planner (`/tools/creator-drop-planner`)

- **Core Target Keywords**: `youtube premiere time zone converter`, `twitch stream schedule time zone`, `global launch time card`.
- **Interactive Controls**:
  - Event Title input (e.g., `"Episode 42 Premiere"` or `"v2.0 Launch Stream"`), Platform selector (`YouTube Premiere`, `Twitch`, `Kick`, `TikTok Live`, `Product Launch`), Date, Time, and Host City.
  - **Top 10 Global Audience Markets Table** (auto-computed with `tabular-nums`, day-rollover indicator, and morning/afternoon/evening/late-night readability label):
    - Los Angeles, New York, São Paulo, London, Berlin, Dubai, Mumbai, Manila, Tokyo, Sydney (customizable via add/remove).
  - **Live Countdown Display** (days / hours / minutes / seconds to exact UTC instant).
  - **1-Click Copy Blocks**:
    - YouTube / Podcast Description block
    - Discord announcement (`<t:UNIX:F> · <t:UNIX:R>`)
    - X / Instagram / TikTok caption block
  - **Shareable Countdown URL**: Stateless URL query params (`?title=...&at=UNIX&host=...`) so clicking the link opens a clean live countdown card in the viewer's own timezone!
  - **Monetization Placement**: Match Phase 2 rules — `AdLeaderboard728x90` below tool header, `AdSkyscraper300x600` in sticky sidebar, `AdBanner320x100` before FAQ.

### 4.5 Natural-Language Omnibox Query Parser (`components/global-search.tsx`)

- **Pure client-side deterministic parser** (`lib/query-parser.ts`, zero external API cost, `<5ms` latency).
- Supported query patterns:
  - Time conversions: `"3pm EST to Tokyo"`, `"10:30 London in SF"`, `"14:00 UTC to Mumbai"`
  - Relative offsets: `"2 weeks from now in Sydney"`, `"tomorrow 9am Berlin in NYC"`
  - Flight / IATA shorthand: `"JFK to SIN 18h"`, `"LHR to NRT"` (routes directly to Arrival / Jet Lag calculator with pre-filled params!)
  - Direct city / tool / guide navigation (preserves all existing instant matches).
- Displays a **highlighted instant answer row** at the top of the dropdown with `Enter` to open the exact pre-filled converter or pair page, and `Esc` to dismiss.
- Ambiguous abbreviation guardrail: When a user types `"CST"` or `"IST"`, show a concise inline clarification note (`IST could mean India UTC+5:30 or Ireland UTC+1`) instead of guessing silently.

### 4.6 Dedicated Tools Hub (`/tools`)

- **New indexable hub page** fixing the missing `/tools` parent breadcrumb spotted in the audit.
- Full-width hero using `/images/features/time-scrubber.jpg`.
- Organizes all calculators cleanly into 3 scan-friendly sections:
  1. **Daily Scheduling & Scrubber** (Time Scrubber, Meeting Planner, Business Hours, Team Planner, Call Scheduler, Freelancer Planner)
  2. **Creators & Communities** (Discord Timestamp Generator, Creator Drop Planner, Event Time Planner, Conference Planner)
  3. **Standards, Conversion & Travel** (UTC Offset, Timezone Difference, Shift Planner, World Holidays, Arrival, Jet Lag)
- Uses the exact dark-first editorial typography and single-level card borders (zero nested card sandwiches).

---

## 5. SEO, Indexing & Performance Guardrails

- **Tier 1 Sitemap Expansion (New Tools First)**:
  - Add strictly **3 new high-intent canonical URLs** to `app/sitemap.ts` (bringing total from `281` → `284` canonical URLs):
    1. `/tools`
    2. `/tools/discord-timestamp-generator`
    3. `/tools/creator-drop-planner`
  - Update `scripts/verify-seo.mjs` expected total to `284` only when Phase 3 code ships.
  - Keep **all 281 existing Phase 2 URLs untouched**, preserving `trailingSlash: false`, canonical links, `FAQPage` / `BreadcrumbList` / `WebApplication` JSON-LD schemas, and `dynamicParams = false`.
- **Keep `public/llms.txt` synced** with `/tools`, `/tools/discord-timestamp-generator`, and `/tools/creator-drop-planner`.
- **Core Web Vitals Budget**:
  - `LCP < 2.0s` (lazy-load below-fold images; keep Time Scrubber pure CSS/DOM with zero heavy canvas libraries).
  - `CLS < 0.05` (fixed heights for timeline rows, ad containers, and countdown numerals using `tabular-nums`).
  - `INP < 150ms` (throttle pointer scrub updates via `requestAnimationFrame` if dragging >6 cities).
- **Monetization Integrity**: Retain sharp (`rounded-none`) dark-glass monochrome ad units, pure `bg-background` disclaimer above footer, and the existing once-per-session 10s bottom-right popup. Never place interstitials inside tool interactions.

---

## 6. Storage-Adapter Preparation (Zero Rebuild for Phase 5 Supabase)

While Phase 3 stays 100% login-free, define a thin TypeScript interface (`lib/storage/types.ts` + `lib/storage/local-adapter.ts`) so newly saved presets (preferred clock format, recent Discord formats, pinned cities, saved snippet preferences) write through one seam:
- `getPreferences()` / `savePreferences()`
- `listSavedSchedules()` / `saveSchedule()` / `deleteSchedule()`
- `listCreatorDrops()` / `saveCreatorDrop()`
- In Phase 5, adding `supabase-adapter.ts` implements this exact same interface with zero changes to UI components!

---

## 7. Acceptance Criteria & Verification Checklist

- [ ] `/components/scheduling-workbench.tsx` decomposed and formatted cleanly (no minified single-line files).
- [ ] Draggable 24h Time Scrubber supports pointer drag, touch scrub, keyboard arrows, half-hour zones (`UTC+05:30`, `UTC+05:45`), `12h/24h` toggle persisted in `localStorage`, DST mismatch banner, and day rollover labels.
- [ ] 1-Click Snippet Exporter copies valid Slack, Discord (`<t:UNIX:F>`), Email (with DST note), and Markdown table strings with toast confirmation.
- [ ] `/tools/discord-timestamp-generator` previews all 7 Discord formats with live ticking `:R` relative time and reverse Unix decoding.
- [ ] `/tools/creator-drop-planner` previews Top 10 audience cities, live countdown, copyable platform blocks, and stateless share URL.
- [ ] `GlobalSearch` resolves natural-language time queries and IATA flight shorthand inline without external API calls.
- [ ] `/tools` hub exists; all 12 `/tools/[slug]` pages replace broken `prose` classes with clean editorial Tailwind styles; Holiday Comparison supports all 42 countries.
- [ ] Unit tests (Vitest or Node test runner) validate `query-parser`, Discord Unix tag math, DST mismatch detection, and half-hour slot rounding.
- [ ] `next build`, `next lint`, and `node scripts/verify-seo.mjs` pass cleanly with `284` canonical URLs.
