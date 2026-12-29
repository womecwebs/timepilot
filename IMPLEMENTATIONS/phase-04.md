# Phase 4 Implementation Blueprint — Travel Moat, DST Mismatch Radar, Public API & Staged Hubs

> **Source Inputs**: `/NEW-FEATURES/01-social-media-and-market-research.md`, `/NEW-FEATURES/02-feature-roadmap-and-scaling-plan.md`, `/NEW-FEATURES/03-distribution-and-marketing-playbook.md`, and live codebase audit (December 2026).
> **Rollout Strategy**: **Index high-value interactive tools first; stage programmatic `/airport/*` and `/country/*` directory hubs behind `noindex, follow`** until Google Search Console indexed coverage exceeds **80%**.
> **Persistence Layer**: Stateless deterministic calculations + cached server API routes + `localStorage` trip plans (zero login required; schema ready for Phase 5 Supabase migration).

---

## 1. Strategic Objective

Phase 4 builds TimePilot's **defensible travel and developer moat** — earning organic editorial backlinks from travel communities, remote-work newsletters, and GitHub developers while driving high-intent travel affiliate conversions:

1. **Solve the Reddit jet-lag frustration**: Free, pragmatic day-by-day circadian schedule with **Trip Length realism** (*Short ≤ 4 days: stay anchored* vs *Long ≥ 5 days: gradual shift*), realistic cabin window-shade guidance, meal/caffeine cutoffs, and `.ics` calendar export.
2. **Eliminate multi-leg flight confusion**: Layover-aware **IATA airport arrival calculator** showing exact local layover durations and International Date Line day jumps.
3. **Capture massive March/April & October/November seasonal search spikes**: Dedicated **DST Mismatch Radar** highlighting the 2–3 week divergence windows across US, EU, UK, Australia, and New Zealand + recurring-meeting drift simulator.
4. **Earn developer authority & organic backlinks**: Real, cached, rate-limited **`/api/v1/*` REST API** with interactive docs and copyable `curl`/`fetch`/Python snippets.

---

## 2. Live Codebase Audit Findings (Travel, DST & API Gaps)

| Audited File | Exact Issue Spotted | Required Upgrade in Phase 4 |
|---|---|---|
| `lib/jet-lag-plan.ts` | `buildCircadianSchedule()` produces concise generic text blocks without chronotype, trip-length toggle, caffeine cutoff, meal timing, realistic cabin shade advice, or `.ics` event generation. | Expand with `chronotype` (`early`, `normal`, `late`), `tripLengthMode` (`short` vs `long`), explicit hourly timeline blocks (`seek_light`, `avoid_light`, `sleep`, `meal`, `caffeine_cutoff`), honest non-medical disclaimer, and `buildJetLagIcs()` export. |
| `components/scheduling-workbench.tsx` / `lib/scheduling-engine.ts` | `scoreMeetingTimes()` does not check live national public holidays when ranking meeting dates or warn when a country observes a non-Mon–Fri workweek (e.g., Sun–Thu in parts of the Middle East). | Add optional `holidaysByCountry` and `workweekOverrides` arguments (preserving backward compatibility) so meeting cards warn when a proposed date hits a national holiday. |
| `app/api/` | Only two internal proxy routes exist (`/api/holidays`, `/api/weather`); `app/api/holidays/route.ts` is minified onto 2 lines. No public versioned `/api/v1/*` endpoints exist. | Reformat `/api/holidays/route.ts` with clean error handling and ship `/api/v1/time`, `/api/v1/convert`, `/api/v1/overlap`, and `/api/v1/dst` with strict input validation, caching headers, and lightweight rate limiting. |
| `lib/timezone-data.ts` | Covers 58 cities — strong core, but missing direct IATA airport metadata and major layover hubs needed for `JFK → DXB → SIN` routing. | Create modular `lib/airports-data.ts` (starting with ~60–100 major international airports mapped cleanly to IANA zones, coordinates, city slugs, and terminal country codes) without bloating initial client JS bundles. |
| `lib/indexing-config.ts` | Clean Tier 1 / Tier 2 gating already manages city pairs (`281` URLs). Ready for staged hub flags. | Add explicit `ENABLE_INDEX_AIRPORT_HUBS = false` and `ENABLE_INDEX_COUNTRY_HUBS = false` feature flags so new directory hubs stay live (HTTP 200) with `noindex, follow` until promoted. |

---

## 3. Brand Design Assets Allocated to Phase 4

All assets are ready in `/public/images/features/` (16:9 dark-first architectural editorial photography).

| Asset Path | Feature / Placement | Visual Direction |
|---|---|---|
| `/images/features/circadian-cabin.jpg` | `/jet-lag-calculator` Hero upgrade + Circadian `.ics` Schedule social card | Quiet dark long-haul cabin window looking out to a crisp amber sunrise above charcoal clouds. |
| `/images/features/dst-radar.jpg` | `/tools/dst-mismatch-radar` & `/daylight-saving-time` Hero upgrade | Dramatic monochrome modernist glass clock tower under split twilight light and deep shadow. |
| `/images/features/airport-hub.jpg` | `/arrival-time-calculator` multi-leg upgrade + staged `/airport/[code]` & `/country/[slug]` hub headers | Nocturnal modernist airport terminal glass concourse overlooking dark wet tarmac and amber runway lines. |
| `/images/features/developer-api.jpg` | `/tools/time-api-playground` & `/docs/api` Hero + OpenGraph card | Precision matte black anodized aluminum horology plates with brushed silver dial ring on dark slate. |

---

## 4. Feature Specifications & Architecture

### 4.1 Pragmatic Circadian Jet Lag `.ics` Scheduler

```
Inputs:
  Departure City · Arrival City · Departure Date/Time · Flight Duration
  Chronotype: [Early Bird | Normal | Night Owl]
  Trip Length: [Short (<= 4 days): stay anchored | Long (>= 5 days): gradual shift]
                    │
                    ▼
Engine (lib/jet-lag-plan.ts):
  1. Computes signed IANA offset diff + east/west direction + great-circle distance
  2. Respects trip-length rule: short trips avoid disruptive 7-day pre-shifts
  3. Generates realistic day-by-day blocks (Pre-Flight -> Flight -> Recovery Days)
  4. Adds cabin reality notes ("If shades are locked down, use bright screen / eyeshades")
                    │
                    ▼
Outputs:
  • Visual horizontal timeline per day (Seek Light · Avoid Light · Sleep · Meals · Caffeine Cutoff)
  • Honest medical/safety notice (non-clinical lifestyle guidance; caution on melatonin timing)
  • 1-Click Export: Download .ics calendar file (Google / Apple / Outlook Calendar ready)
  • Contextual inline affiliate slot (quiet monochrome dark-glass flight/hotel/gear banner)
```

- **Upgrades Existing Route**: Enhances `/jet-lag-calculator` directly and optionally powers the top 40 Tier 1 `/jet-lag/[city1]/[city2]` routes with an interactive "Build My Calendar Plan" link pre-filled via query params.

### 4.2 Multi-Leg / Layover Arrival Calculator

- **Upgrades `/arrival-time-calculator`**:
  - Supports **1 to 3 flight legs** (e.g., `JFK → DXB → SIN` or `LHR → DOH → SYD`).
  - Accepts **IATA airport codes** (`JFK`, `LHR`, `CDG`, `FRA`, `AMS`, `DXB`, `DOH`, `SIN`, `NRT`, `HND`, `SYD`, `LAX`, `SFO`, `ORD`, `YYZ`, `HKG`, `ICN`, `BKK`, `BOM`, `DEL`, etc.) or city names.
  - Per-leg cards display:
    - Departure local time + timezone offset
    - Airborne block duration
    - Arrival local time + explicit **`+1 day` / `+2 days` / `-1 day`** rollover indicator
    - **Automatic layover duration** computed from UTC timestamps (impossible to get wrong across DST or the International Date Line!)
    - Total door-to-door journey duration.
  - Clear safety callout if a layover looks tight (`< 90 min` international connection warning).
  - Shareable URL state + printable/copyable itinerary snippet for Slack/email/family chats.

### 4.3 DST Mismatch Radar & Annual Transition Calendar (`/tools/dst-mismatch-radar`)

- **Why It Matters**: Massive predictable traffic surges every **March, April, October, and November**.
- **Core Modules**:
  1. **Annual Danger Windows Timeline**: Horizontal 12-month visual strip highlighting the exact weeks when **North America, Europe/UK, Australia, and New Zealand** shift on *different* Sundays.
  2. **Exact Transition Countdown Cards**: Next clock shift date, direction (`+1h Spring Forward` / `-1h Fall Back`), and gap shift across major corridors (US ↔ UK, US ↔ EU, UK ↔ Sydney, US ↔ Brazil/Asia non-DST).
  3. **"Does My Recurring Meeting Shift?" Simulator**: Pick two or more cities, weekday, and regular local time → shows exact local times **before, during the mismatch window, and after** all regions finish transitioning.
  4. **1-Click `.ics` Reminder Subscription**: Downloads a calendar reminder event set 48 hours before the next mismatch week (*"US/UK offset shifts temporarily to 4h this Sunday"*).
- Also cross-links cleanly from `/daylight-saving-time` and Phase 3's Time Scrubber DST warning banner.

### 4.4 Public Holidays in Scheduler + International Business Days Calculator

- **Scheduler Holiday Integration**:
  - Client fetches `/api/holidays?country=XX&year=YYYY` (cached 24h on server + in-memory session cache) for each unique country among active participants.
  - Displays a quiet inline warning bar when the chosen date falls on a public holiday (`National Holiday: Good Friday in United Kingdom, Germany`).
  - Zero blocking loading states — renders the schedule immediately and hydrates holiday notes asynchronously without CLS shift (reserved subtle line height).
- **International Business Days Calculator (`/tools/business-days-calculator`)**:
  - Core keywords: `business days calculator`, `working days between dates [country]`, `add business days excluding holidays`.
  - Two modes: **Between Two Dates** and **Add / Subtract N Working Days**.
  - Respects **country-specific weekend definitions** (Sat–Sun vs Fri–Sat for select Middle Eastern markets, sourced from `lib/country-info.ts`).
  - Lists every excluded **weekend day count** and **exact named national holidays** skipped.
  - Supports comparing **two countries side-by-side** (*"Shared business days between US and Japan"* — gold for contract deadlines and remote payroll!).

### 4.5 Public Timezone & Overlap REST API (`/api/v1/*`)

```
Client / Dev / GitHub App
         │
         ▼  GET /api/v1/{endpoint} (Cache-Control + Lightweight Rate Limit)
┌──────────────────────────────────────────────────────────────────────┐
│  /api/v1/time?tz=Asia/Tokyo                                          │
│    → { iana, utcOffset, offsetMinutes, localIso, isDst, unix }       │
│                                                                      │
│  /api/v1/convert?from=America/New_York&to=Asia/Tokyo&at=ISO_OR_UNIX  │
│    → { source, target, differenceHours, dayDelta }                   │
│                                                                      │
│  /api/v1/overlap?cities=london,new-york,mumbai&date=2026-03-18       │
│    → { bestSlots: [...], dstMismatchWarning: ... }                   │
│                                                                      │
│  /api/v1/dst?tz=Europe/London&year=2026                              │
│    → { observesDst, transitions: [{ date, fromOffset, toOffset }] }  │
└──────────────────────────────────────────────────────────────────────┘
```

- **Hardening & Abuse Prevention**:
  - Strictly validate all inputs with `zod` (already installed in `package.json`!); validate IANA timezones via `Intl.DateTimeFormat` try/catch.
  - Send `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400` on deterministic date-based queries (`/dst`, past `/convert`, `/overlap`) and `s-maxage=30` on live `/time`.
  - Add permissive CORS (`Access-Control-Allow-Origin: *`) for GET read-only developer utility requests + lightweight sliding-window rate-limit headers (`X-RateLimit-Remaining`) with clean `429` JSON response.
  - Never expose any private server keys or Supabase service-role credentials.
- **Interactive API Docs (`/tools/time-api-playground` upgrade)**:
  - Live request builder, response JSON viewer (`tabular-nums`, monospace), and 1-click copyable `curl`, JavaScript `fetch`, and Python `requests` snippets.
  - Also prepares the schema (`api_keys` table in Supabase migrations) for optional authenticated higher-quota tiers in Phase 5.

### 4.6 Staged Airport (`/airport/[code]`) & Country (`/country/[slug]`) Hubs

- **Data Expansion**:
  - Build `lib/airports-data.ts` (initial 60–100 major global IATA airports with coordinates, IANA zone, city slug mapping, and terminal country code) and `lib/country-hubs.ts` (focusing first on multi-timezone nations: United States, Canada, Australia, Brazil, Indonesia, Mexico, plus high-traffic single-zone hubs).
- **Strict SEO Gating (Matches Confirmed Strategy)**:
  - Render pages cleanly as live HTTP 200 utility pages linked from Arrival Calculator and city pages.
  - **Default to `robots: { index: false, follow: true }`** via `ENABLE_INDEX_AIRPORT_HUBS = false` and `ENABLE_INDEX_COUNTRY_HUBS = false` in `lib/indexing-config.ts`.
  - Do **NOT** add them to `sitemap.ts` until GSC indexed ratio exceeds **80%** and the custom domain migration is complete.
  - Internal link pyramid once promoted: `Home → /country/[slug] → /clock/[city] → /airport/[code]`.

---

## 5. SEO, Indexing & Monetization Guardrails

- **New Tier 1 Sitemap URLs in Phase 4** (strictly high-intent interactive tools — staged directory hubs excluded!):
  1. `/tools/dst-mismatch-radar`
  2. `/tools/business-days-calculator`
  *(Brings total canonical sitemap from `284` → `286` URLs — zero thin programmatic bloat!)*
- Update `app/tools/time-api-playground` (already in the 12 `/tools/[slug]` pages) in place to power the real `/api/v1/*` docs without duplicating URLs.
- Keep `robots.txt` allowing public pages while excluding `/api/` (or keeping `/api/v1/` discoverable only via docs, not crawled as HTML).
- Monetization: Place quiet monochrome dark-glass travel affiliate banners contextually inside Jet Lag (hotels/flights/gear) and Multi-Leg Arrival results (airport transfers/flights), plus keep the pure `bg-background` disclaimer above the footer.

---

## 6. Automated Regression Test Matrix

Add a focused deterministic test suite (Vitest or Node built-in `node:test`) covering tricky global timezone edge cases before releasing Phase 4:

- US vs EU/UK **March & October DST mismatch weeks** (`America/New_York` vs `Europe/London`).
- Southern Hemisphere **inverted DST** (`Australia/Sydney`, `Pacific/Auckland`).
- **Half-hour & quarter-hour zones** (`Asia/Kolkata` `UTC+05:30`, `Asia/Kathmandu` `UTC+05:45`, `Australia/Adelaide` `UTC+09:30/+10:30`).
- **Egypt / Cairo** DST rule (`Africa/Cairo`).
- **International Date Line jumps** (`SFO → NRT`, `NRT → LAX`, `APIA → HNL`).
- **Multi-leg layover math** across DST transition mid-flight.
- **Business days calculation** respecting Fri–Sat vs Sat–Sun weekends and national holidays.

---

## 7. Acceptance Criteria & Verification Checklist

- [ ] Jet Lag calculator produces differentiated short-trip vs long-trip circadian schedules with chronotype, meal/caffeine cutoffs, cabin tips, non-medical notice, and valid downloadable `.ics` file.
- [ ] Arrival calculator handles 1–3 legs by IATA code or city with exact UTC-computed layover durations and `+1/-1` day indicators.
- [ ] `/tools/dst-mismatch-radar` renders annual divergence windows, recurring-meeting drift simulator, and downloadable `.ics` reminder.
- [ ] `/tools/business-days-calculator` accurately handles Sat–Sun / Fri–Sat weekends and named national holidays across two countries.
- [ ] `GET /api/v1/time`, `/convert`, `/overlap`, and `/dst` return validated JSON with proper cache headers, CORS, and `400`/`429` error handling.
- [ ] Staged `/airport/[code]` and `/country/[slug]` hubs remain live HTTP 200 with `noindex, follow` (controlled by `lib/indexing-config.ts` flags) and are **excluded** from `sitemap.ts`.
- [ ] Regression test suite passes 100%; `next build`, `next lint`, and `node scripts/verify-seo.mjs` pass cleanly (`286` canonical URLs).
