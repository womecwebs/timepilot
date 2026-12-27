# Feature Roadmap, Daily-Use Product Design & Scaling Plan

> **Objective**: Turn TimePilot from a one-off SEO lookup site into a **daily-use habit product** that remote teams, Discord/YouTube creators, digital nomads, and frequent flyers bookmark, share in group chats, and embed on their websites.

---

## 1. Core Daily-Use Features (Built Around Real User Pain Points)

### Feature 1 — Interactive 24-Hour Visual "Time Scrubber" *(Killer Daily Habit)*
- **What it does**: A smooth, touch-friendly horizontal 24-hour timeline bar showing all selected cities stacked vertically. Users drag a single vertical hairline cursor left/right to scrub through the day and watch every city's clock, day/night shading, business window, and date badge (`+1 day` / `-1 day`) update instantaneously.
- **Why people love it**: Matches World Time Buddy's #1 feature with a modern, clean, ad-free design + mobile swipe support.
- **Smart extras**:
  - Color-coded bands: **Green** (workday), **Amber** (awake/flexible), **Slate/Indigo** (sleep).
  - Toggle `12h / 24h` persisted in `localStorage`.
  - Highlight exact **Holiday Warnings** on the selected date (`⚠️ Bank Holiday in London`).

### Feature 2 — 1-Click "Write My Message" Snippet Exporter *(Viral Sharing Loop)*
- **What it does**: Below any scheduled time or scrubber selection, generate ready-to-paste snippets with one click:
  - **Slack / Teams Format**: `Proposed sync: Thu Mar 18 · 9:00 AM NYC (EDT) / 1:00 PM London (GMT) / 10:00 PM Tokyo (JST)`
  - **Discord Format**: `Proposed sync: <t:1773838800:F> (<t:1773838800:R>)`
  - **Email / Plain Text** with DST drift note (*"Note: US & UK are in DST mismatch this week — London is 4h ahead instead of 5h!"*)
  - **Google Calendar / Outlook / `.ics`** invite download.
- **Growth effect**: Every pasted Slack/Discord message can optionally carry a subtle, non-spammy share link (`timepilot.../p/...`) back to the live interactive view.

### Feature 3 — Discord Timestamp & Creator Drop Planner (`/tools/discord-timestamp-generator` & `/tools/creator-drop-planner`)
- **What it does**:
  - Pick date, time, and city (or paste any Unix timestamp) → live preview + 1-click copy for **all 7 Discord formats** (`:t`, `:T`, `:d`, `:D`, `:f`, `:F`, `:R`).
  - **Creator Mode**: Shows the exact drop time for a YouTube Premiere, Twitch/Kick stream, TikTok Live, or Instagram drop across **Top 10 Global Audience Regions** + generates a shareable **visual countdown page** and ready-to-paste pinned comment!
- **Why it explodes**: Huge evergreen search demand + intense repeat weekly use by streamers, mods, gaming guilds, and SaaS launch teams.

### Feature 4 — Pragmatic Circadian Jet Lag Schedule Builder (`.ics` Export)
- **What it does**: Upgrades the jet-lag calculator into a **day-by-day adjustment plan**:
  - Inputs: Departure city, arrival city, departure date/time, flight duration, **chronotype** (early bird / normal / night owl), and **trip length** (*Short ≤ 4 days: minimize shifting* vs *Long ≥ 5 days: gradual shift*).
  - Outputs: Visual daily blocks for **Seek Bright Light**, **Avoid Bright Light / Shades**, **Ideal Sleep Window**, **Meal Timing**, **Caffeine Cutoff** — with **realistic cabin tips** (solving the Reddit complaint about window shades!).
  - **1-click export** to Google Calendar / Apple Calendar `.ics` so travelers follow the plan mid-trip.

### Feature 5 — Live "My Team" & "My Availability" Shareable Page *(No Account Needed)*
- **What it does**:
  - Upgrade `/team-timezone-planner` into a persistent workspace stored in `localStorage` AND encodable into a single short URL hash (no backend needed at launch!).
  - Add teammate **name, role, city, custom work hours, workdays** (e.g., Sun–Thu for Dubai/Doha/Tel Aviv), and async handoff notes.
  - Export a **"Team Availability Card"** for Notion, Linear, Slack channel descriptions, or email signatures.

### Feature 6 — Natural-Language Omnibox Query Parser
- **What it does**: Upgrade `GlobalSearch` so typing natural phrases immediately resolves inline:
  - `"3pm EST to Tokyo"`
  - `"10:30 London in SF on Friday"`
  - `"2 weeks from now in Sydney"`
  - `"JFK to SIN 18h"`
- **Why people love it**: Turns TimePilot into a zero-friction command palette power users keep open in a pinned tab.

### Feature 7 — DST Mismatch Radar & Annual Transition Calendar
- **What it does**: Dedicated interactive view highlighting the exact **2–3 week danger windows** every year when the US, Europe, Australia, and New Zealand switch clocks on *different* Sundays — with a one-click **"Check if my recurring meeting shifts"** simulator + `.ics` calendar reminder subscription (`"Remind me when US/UK offset changes"`).

### Feature 8 — Public Holidays Inside the Scheduler + International Business Days Calculator
- **What it does**:
  - Integrate live Nager.Date holiday checks directly inside `scoreMeetingTimes()` so meeting cards warn when a proposed date hits a national holiday in any participant's country.
  - Add `/tools/business-days-calculator` computing working days between two dates while respecting **country-specific weekends** (e.g., Fri–Sat vs Sat–Sun) and **national holidays**.

### Feature 9 — Airport / IATA Code Pages (`/airport/[code]`) & Country Hubs (`/country/[slug]`)
- **What it does**: Expand city dataset from **58 → 200+ cities & major airports** (JFK, LHR, DXB, SIN, NRT, LAX, CDG, FRA, AMS, BKK, SYD, etc.) and build rich `/country/[slug]` hubs for multi-timezone countries (US, Canada, Australia, Brazil, Russia, Indonesia, Mexico).
- **SEO advantage**: Captures high-intent travel & geo queries while creating a clean `Home → Country → City → Airport` internal linking pyramid.

### Feature 10 — Real Public Timezone & Overlap API (`/api/v1/*`)
- **What it does**: Turn `/tools/time-api-playground` into a real, cached, rate-limited REST API (`/api/v1/time`, `/api/v1/convert`, `/api/v1/overlap`, `/api/v1/dst`) with interactive docs and copyable `curl`/`fetch`/Python snippets.
- **Growth effect**: Massive developer goodwill, GitHub references, and high-authority organic backlinks!

---

## 2. Scaling Architecture (From 100 → 100,000+ Monthly Users)

| Stage | Monthly Users | Tech & Infra | Persistence | Monetization (UX-Safe!) |
|---|---:|---|---|---|
| **Stage 1: Launch & Recovery** *(Now – Month 3)* | 100 – 5K | Next.js standalone + custom domain (`timepilot.app` / `.io`) + Cloudflare CDN caching | `localStorage` + stateless share URLs | Non-intrusive inline travel affiliate cards (zero blocking popups!) |
| **Stage 2: Habit & Virality** *(Month 3 – 9)* | 5K – 30K | Expand to 200 cities, real `/api/v1/*`, PWA offline mode, browser extension (Chrome/Edge) | Optional **Firebase Firestore** (or Cloud SQL) for saved teams & meeting polls | Inline sponsor slots + contextual jet-lag/travel affiliates + "Buy Me a Coffee" / Pro widget |
| **Stage 3: Team SaaS Layer** *(Month 9 – 18)* | 30K – 150K+ | Edge-cached API, multi-language i18n (`es`, `fr`, `de`, `pt`, `ja`, `ar`), Slack/Discord bots | Authenticated team workspaces (saved rosters, recurring DST alerts, voting polls) | **Freemium Pro ($5–$9/mo)**: white-label embeds, custom domains, Slack/Discord DST alerts, higher API quotas |

### Engineering Scaling Rules
- **Never auto-index low-value permutations** — keep `dynamicParams = false` and only promote pairs into `sitemap.ts` when they have real search volume + unique content.
- **Zero blocking interstitials** — protect Core Web Vitals (`LCP < 2.0s`, `CLS < 0.05`, `INP < 150ms`).
- **Automated regression tests** (Vitest) covering DST spring-forward/fall-back, half-hour/quarter-hour zones (`Asia/Kolkata`, `Asia/Kathmandu`), Southern Hemisphere DST (`Australia/Sydney`), and Egypt/Cairo rules.
- **Dynamic OG image cards** generated per shared link so every URL pasted into Slack/Discord/X becomes a mini billboard.

---

## 3. Recommended Build Sequence

1. **Now (Done in Phase 1)**: Fix all SEO bugs, double-branding, 4 broken blog posts, country holidays (42/42), jet-lag bug, half-hour bugs, non-blocking travel card, live interactive team planner.
2. **Phase 2**: GSC indexing recovery — prune/tier sitemap, enrich top city & guide pages, answer-first CTR titles, custom domain move.
3. **Phase 3**: Daily-habit features — **24h Visual Time Scrubber**, **1-Click Slack/Discord/Email Snippet Exporter**, and **Discord Timestamp & Creator Drop Planner**.
4. **Phase 4**: Travel & Developer moat — **Circadian Jet Lag `.ics` Scheduler**, **Multi-leg Airport Arrival Calculator**, **Public `/api/v1/*`**, and **Country/Airport Hubs**.
5. **Phase 5**: Retention & Distribution — **PWA offline mode**, **Chrome extension**, **Slack/Discord bot**, and optional saved team polls/workspaces.
