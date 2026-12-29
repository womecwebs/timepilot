# Phase 7 Implementation Plan — Individual Tool Differentiation, Instant Value & Backlink Engines

> **Source Research**: `NEW-FEATURES/04-deep-tool-audit-and-growth-research.md`
> **Goal**: Turn every single TimePilot tool from a generic utility into a **purpose-built, unmistakable, daily-habit destination** that satisfies exact search intent, eliminates duplicate-engine cannibalization, converts one-time Google visitors into repeat users, and earns passive organic backlinks — **without altering or breaking the Focus Mode layout, light-black right sidebar, `DarkRelatedToolsGrid`, monochrome dark theme, or `287` canonical sitemap URLs.**
>
> **SEO Guardrail**: Do **not** change existing indexed URLs, do **not** add unvetted programmatic permutations to `sitemap.ts`, and keep `/dashboard`, `/poll`, `/airport`, and `/country` indexing gates untouched in Phase 7.

---

## Success Criteria
1. Zero tool pages land on blank/empty inputs (`null`) — every calculator renders an immediate, accurate result on first paint (hydration-safe).
2. All 12 dynamic `/tools/[slug]` pages display **distinct, intent-specific primary controls & outputs** (no copy-paste feel).
3. Shared `localStorage` **"My Pinned Cities & Recents"** utility pre-populates repeat workflows across `/clock`, `/time-converter`, `/time-difference`, `/meeting-planner`, and `/tools/meeting-time-calculator`.
4. Shareable **PNG graphic generators** (Creator Drop card + Jet Lag airplane-mode cheat-sheet) work 100% client-side on `<canvas>` with zero server cost.
5. Every dedicated tool page includes valid **`SoftwareApplication` JSON-LD** (`featureList` + free `Offer`).
6. Public **OpenAPI 3.1 spec** (`/public/openapi.json`) is live and linked from `/tools/time-api-playground`.
7. `npm run build`, `npm run lint`, `scripts/test-accuracy.mjs`, and `scripts/verify-seo.mjs` pass cleanly.

---

## Track 7.1 — Shared Habit & Memory Layer *(100% Client-Side, Hydration-Safe)*

### Files to Create / Modify
- **Create** `/lib/user-pins.ts`:
  - Typed `localStorage` store (`tp_pinned_cities_v1`, `tp_recent_pairs_v1`, `tp_recent_templates_v1`).
  - Helper functions: `getPinnedCitySlugs()`, `togglePinnedCity(slug)`, `recordRecentPair(fromSlug, toSlug)`, `getRecentPairs(limit = 5)`.
  - Safe SSR defaults (never read `localStorage` during render; always read inside `useEffect`).
- **Create** `/components/recent-pairs-strip.tsx`:
  - Compact monochrome 1-line strip showing pinned/recent city pairs right beneath calculator inputs (`London ↔ New York · Dubai ↔ Singapore · Tokyo ↔ LA`).
- **Create** `/components/save-to-dashboard-link.tsx`:
  - Subtle monochrome ghost link (`Save to Dashboard →`) beside **Copy / Share** buttons linking straight to the mirrored `/dashboard/*` tool.

---

## Track 7.2 — Dedicated High-Growth Tool Upgrades (`/tools/*`)

### 1. Discord Timestamp Generator (`/tools/discord-timestamp-generator` + `components/discord-timestamp-client.tsx`)
- [ ] Add **Bulk Event Series Generator**: enter start date/time + interval (`Daily`, `Weekly`, `Biweekly`) + count (`2–8`) → outputs copyable Markdown block with every event's `<t:UNIX:F>` + `<t:UNIX:R>`.
- [ ] Add **Live Discord Message Composer Preview**: dark Discord-style message bubble with live formatting preview (`**bold**`, `@everyone` toggle, event title + dynamic timestamps).
- [ ] Add **Quick Time Chips**: `+15m`, `+1h`, `Tonight 8pm`, `Tomorrow 9am`, `Next Fri 8pm`, `Weekend`.
- [ ] Add **Saved Local Templates**: save/load up to 5 recurring server announcement templates in `localStorage`.
- [ ] Add `SoftwareApplication` JSON-LD to `app/tools/discord-timestamp-generator/page.tsx`.

### 2. Creator Drop Planner (`/tools/creator-drop-planner` + `components/creator-drop-client.tsx`)
- [ ] Add **Audience Reach Score (0–100)** computed from weighted viewer markets with editable preset focus (`Global English`, `Americas-Heavy`, `EU-Heavy`, `APAC/Anime`, `Product Hunt 00:01 PT`).
- [ ] Add **Client-Side PNG Launch Card Export (`1200×675`)**: crisp monochrome `<canvas>` card showing event title, platform, countdown date, and **Top 6 local audience times** with a subtle corner TimePilot wordmark.
- [ ] Add **YouTube Pinned Comment + Embed Countdown Snippet** copy tabs.
- [ ] Add `SoftwareApplication` JSON-LD to `app/tools/creator-drop-planner/page.tsx`.

### 3. DST Mismatch Radar (`/tools/dst-mismatch-radar` + `components/dst-radar-client.tsx`)
- [ ] Add **Multi-Year Selector (`2026` / `2027` / `2028`)** driving all dates & mismatch gap bars dynamically via runtime IANA lookup.
- [ ] Add **Recurring Call Drift Simulator**: pick base city, weekday, local hour (`e.g., Mon 10:00 New York`) + participant cities → displays exact **week-by-week local time shifts** highlighting every drifted week in amber.
- [ ] Add **Live Status Banner**: *"ACTIVE MISMATCH THIS WEEK"* vs *"Next mismatch begins in X days"*.
- [ ] Add **Copyable Slack/Email Heads-Up Alert** + **Download Full Annual `.ics` Feed** containing every major US/UK/EU/AU/EG transition reminder.
- [ ] Add `SoftwareApplication` JSON-LD to `app/tools/dst-mismatch-radar/page.tsx`.

### 4. Business Days Calculator (`/tools/business-days-calculator` + `components/business-days-client.tsx`)
- [ ] Add **SLA Deadline Quick Chips**: `Net 15`, `Net 30`, `Net 60`, `Net 90`.
- [ ] Add **Mini Visual Calendar Breakdown Grid** marking working days, local weekends (Sat–Sun or Fri–Sat), and fetched national holidays.
- [ ] Add **Billable Hours Summary** (`22 business days × 8h/day = 176 billable hours`) with editable daily hours (`6 / 7 / 7.5 / 8`).
- [ ] Add **Copy Contract Clause** + **Download Excluded-Dates CSV** export.
- [ ] Add `SoftwareApplication` JSON-LD to `app/tools/business-days-calculator/page.tsx`.

---

## Track 7.3 — Differentiate All 12 Dynamic `/tools/[slug]` Pages

Upgrade `/components/tool-specialist-panel.tsx` (and promote key specialist controls cleanly inside Focus Mode via `/app/tools/[slug]/page.tsx`) so **every slug delivers a unique primary workflow**:

| Slug | New Unique Module to Build |
|---|---|
| `meeting-time-calculator` | Quick team presets (`US+EU`, `US+IN`, `EU+JP`, `Follow-the-Sun`), `15m / 30m` snap toggle, inline holiday alert badge on scrubber date |
| `business-hours-calculator` | Live **"Is It Open Right Now?"** board with lunch-break toggle (`12:00–13:00`) and countdown to next open/close bell |
| `utc-offset-calculator` | **ISO-8601 / RFC-2822 / Military Time / SQL `TIMESTAMPTZ`** instant copy matrix + historical offset inspector (`1990–2035`) |
| `timezone-difference-calculator` | **1-to-Many Comparison Matrix** (1 base city vs up to 6 targets showing exact `±HH:MM` delta & DST mismatch flag) |
| `event-time-planner` | **Event Invitation Builder** generating Google / Outlook / Apple `.ics` Add-to-Calendar links + Luma/LinkedIn blurb |
| `conference-planner` | **Multi-Session Agenda Converter** (3–10 talks entered in host time → attendee-timezone schedule table + Markdown/HTML export) |
| `shift-planner` | **24h Coverage Gap Detector** highlighting uncovered hours + 8h/12h EMEA/AMER/APAC rotation templates |
| `call-scheduler` | **Call Etiquette & Calling Code Card** (`+44`, `+1`, `+81`, `+971`), politeness score, and `tel:` + invite copy |
| `freelancer-time-planner` | **Weekly Live Retainer Hours & Client EOD Cutoff** calculator + copyable email-signature working-hours snippet |
| `world-holiday-calendar` | **Multi-Country Year Holiday Heatmap** (2–6 countries merged) highlighting long weekends & mutual closed days + `.ics` |
| `dst-checker` | **Single-City DST Lookup Card** with exact switch countdown + *"No-DST Safe Countries"* filter |
| `time-api-playground` | Interactive endpoint tester (`/time`, `/convert`, `/overlap`, `/dst`) + latency badge + `curl` / `fetch` / `Python` / `Go` / `Rust` tabs + OpenAPI 3.1 download link |

---

## Track 7.4 — Flagship Standalone Tool Upgrades (Root Routes)

- [ ] **`/clock`**: Pinned **My Cities** top strip (`localStorage` synced), solar day/night progress bar on each card, `12h/24h + Seconds` toggle, `/` keyboard focus, and **Fullscreen Wall/TV Clock Mode** button.
- [ ] **`/time-converter`**: Hydration-safe **pre-loaded default pair** (detected local city ↔ London/New York), quick chips (`Now`, `+1h`, `+3h`, `Tomorrow 9am`), **+ Add 3rd/4th Target City**, **Recent Conversions** strip, and `?q=3pm+nyc+to+tokyo` natural-language URL support!
- [ ] **`/time-difference`**: Pre-loaded default pair + **12-Month Gap Variation Strip** (visually showing 5h vs 4h DST gap weeks) + compact polite-call window strip.
- [ ] **`/meeting-planner`**: Priority weight toggle (`Equal Fairness` / `Protect Early Birds` / `Client-First`), **Copy Top 3 Options** button, **Send Top 3 to Poll (`/poll`)** shortcut, and holiday warning row.
- [ ] **`/business-hours`**: Filter chips (`Open Now`, `Sun–Thu`, `No DST`, `Closing Soon`) + **Major Financial Markets Live Ticker** (NYSE, LSE, Euronext, TSE, ASX, DFM open/closed countdowns).
- [ ] **`/team-timezone-planner`**: Live **"Online Right Now"** summary strip, starter templates (`US–EU SaaS`, `Follow-the-Sun`, `APAC–AMER`), **PNG Roster Card Export**, and subtle `Open in Team Dashboard →` link.
- [ ] **`/jet-lag-calculator`**: **Round-Trip Return Toggle**, **Downloadable Dark Mobile Cheat-Sheet PNG** (airplane-mode ready!), and enhanced in-flight sleep overlay tied to departure hour.
- [ ] **`/arrival-time-calculator`**: **Reverse Mode** (*"Arrive by X → when must I depart?"*), buffer presets (`Domestic 60m` / `Intl 90m` / `Self-Transfer 180m`), **Download `.ics` Flight Itinerary**, and Return-Leg duplicate button.
- [ ] **`/weather`**: **2-City Side-by-Side Compare**, concise packing/comfort cue derived from Open-Meteo 7-day data, and **Daylight Duration Delta** between both cities.
- [ ] **`/daylight-saving-time`**: Live **Next 4 Global Clock Changes Countdown** row, country filter (`Observes DST` / `Never Changes`), and year switcher (`2026` / `2027` / `2028`).

---

## Track 7.5 — Command Palette, OpenAPI Spec & Backlink Assets

- [ ] Upgrade `/components/command-palette.tsx` so natural-language results display **1-click Copy** buttons (time sentence + Discord `<t:UNIX:F>`) right inside the palette.
- [ ] Create `/public/openapi.json` (valid OpenAPI 3.1 spec documenting `/api/v1/time`, `/api/v1/convert`, `/api/v1/overlap`, `/api/v1/dst`).
- [ ] Upgrade `/widgets` with size presets (`Compact` / `Wide` / `Sidebar`), Notion/WordPress/Webflow copy tabs, and optional subtle monochrome *"Time by TimePilot"* attribution link.
- [ ] Add `SoftwareApplication` JSON-LD across `/clock`, `/time-converter`, `/time-difference`, `/meeting-planner`, `/business-hours`, `/team-timezone-planner`, `/jet-lag-calculator`, `/arrival-time-calculator`, `/weather`, `/daylight-saving-time`.
- [ ] Add new **2027–2028 Global DST Mismatch Dataset** downloadable CSV/JSON block inside `/tools/dst-mismatch-radar` for journalist/HR citations.

---

## Phase 7 Verification Checklist
- [ ] Clear `.next` → co-execute `compile_applet` + `lint_applet` (zero errors).
- [ ] Run `node scripts/test-accuracy.mjs` (expand to test bulk Discord tags, reverse arrival math, multi-year 2027–2028 DST shifts).
- [ ] Run `node scripts/verify-seo.mjs` and verify `sitemap.xml` stays at **`287`** canonical URLs with zero accidental index leaks.
- [ ] Check desktop Focus Mode, light-black right sidebar (`bg-neutral-900/90` in dark mode / `bg-neutral-100/90` in light mode), and `DarkRelatedToolsGrid` on all updated tools.
- [ ] Update `/LEFT/REMAINING.md` checking off completed items.
