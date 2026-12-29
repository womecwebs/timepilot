# Phase 7 Unified Monochrome Cockpit Redesign & Banner Cleanup Report

**Date:** December 29, 2026  
**Scope:** Complete Phase 7 rebuild across all **27 interactive tool surfaces**, removal of all `"AD"` / `"PARTNER"` / `"Partner link"` / `"Featured partners"` labels from affiliate banners (with zero replacement badge), dead dashboard link fixes, and establishment of the `/REPORT/` workflow.  
**Out of Scope:** Phase 8 (`IMPLEMENTATIONS/phase-08.md`) was intentionally **not** implemented.

---

## 1. Root Causes Identified in Audit

1. **Stacked & Dated Cards Inside Focus Mode:** Earlier Phase 7 upgrades stacked rounded light-theme `<Card>` elements vertically (`max-w-3xl`, `p-6`, `rounded-lg`), creating excessive scrolling inside desktop Focus Mode and visual mismatch with `/dashboard`.
2. **Theme Leakage Inside Dark Cockpit:** Shared components (`CitySearch`, `WeatherCard`, `PublicHolidays`, `LiveClock`, `ClockPinnedStrip`, `MarketsTicker`, `DstCountdownStrip`) relied on `bg-background` / `text-foreground`, causing bright white boxes inside the dark monochrome Focus Mode stage when global light mode was active.
3. **Bolted-On Specialist Panels on `/tools/[slug]`:** Dynamic scheduling routes stacked `<ToolSpecialistPanel />` on top of `<SchedulingWorkbench />` with duplicate headers instead of integrating them into one tabbed workspace.
4. **Prohibited Banner Labels:** Affiliate banners, the Focus Mode right sidebar wrapper, and the Travel Quick Picks popup displayed visible `"Ad"`, `"Partner"`, `"Partner link"`, and `"Featured partners"` labels.
5. **Broken `SaveToDashboardLink` Routes:**
   - `/time-difference` pointed to `/dashboard/difference` (non-existent) → fixed to **`/dashboard/converter`**.
   - `/business-hours` pointed to `/dashboard/hours` (non-existent) → fixed to **`/dashboard/clocks`**.
   - `/weather` pointed to `/dashboard/weather` (non-existent) → fixed to **`/dashboard/clocks`**.

---

## 2. Design System Applied

Created `/components/tool-cockpit.tsx` to unify every tool surface with `/dashboard`:
- Sharp geometry (`rounded-none`), dark monochrome canvas (`bg-neutral-950 text-white`), hairline dividers (`border-white/10`, `gap-px bg-white/10`).
- Compact horizontal chrome: `CockpitHeader`, `CockpitSubBar`, `CockpitTabs`, `CockpitFooterBar`, `CockpitFormatToggle`, `CockpitFieldLabel`.
- Standardized control tokens: `COCKPIT_INPUT_CLS`, `COCKPIT_SELECT_CLS`, `COCKPIT_BTN_PRIMARY`, `COCKPIT_BTN_GHOST`, `COCKPIT_CHIP_CLS`, `COCKPIT_CHIP_ACTIVE_CLS`.
- Added explicit `variant?: 'default' | 'cockpit'` props to shared widgets (`CitySearch`, `WeatherCard`, `PublicHolidays`, `LiveClock`, `ClockGrid`) so pages outside Focus Mode remain unaffected while Focus Mode tools render uniformly dark regardless of global theme toggle.

---

## 3. Affiliate Banner Cleanup (Zero Replacement Badges)

| File | Change |
|---|---|
| `/components/ad-units.tsx` | Removed all visible `"Ad"`, `"Partner"`, `"Partner link"` badges, separators, and bottom affiliate caption. Neutralized `aria-label` values to `"Travel booking offer"`, `"Travel booking banner"`, `"Compact travel banner"`, `"Travel offer card"`, `"Travel booking spotlight"`. Preserved `rel="noopener sponsored nofollow"`. |
| `/components/focus-tool-shell.tsx` | Removed `"Featured partners"` heading; updated `aria-label` to `"Travel booking options"`. Unified Focus Mode stage to `bg-neutral-950 text-white` with sharp light-black `340px` right sidebar. |
| `/components/travel-popup.tsx` | Changed header from `"Travel Quick Picks · Partner Links"` to `"Travel Quick Picks"`. |

Grep verification across `components/` and `app/` confirms **zero visible** `"AD"`, `"PARTNER"`, `"Partner link"`, or `"Featured partners"` labels remain.

---

## 4. All 27 Tool Surfaces Rebuilt

### A. 4 Dedicated Growth Tools (`/tools/*`)
- `/tools/discord-timestamp-generator` — Tabbed `CockpitFrame` (`All 7 Tags` | `Message Composer` | `Bulk Series`), quick chips, reverse Unix input, live Discord preview, templates.
- `/tools/creator-drop-planner` — Tabbed `CockpitFrame` (`Markets` | `Copy & Embed` | `Launch Card`), Reach Score `0–100`, audience presets, `1200×675` PNG export.
- `/tools/dst-mismatch-radar` — Tabbed `CockpitFrame` (`Mismatch Timeline` | `Call Drift Simulator` | `Switches & Dataset`), `2026–2028` toggle, annual `.ics`, CSV & JSON exports.
- `/tools/business-days-calculator` — Tabbed `CockpitFrame` (`Calendar Grid` | `Excluded Holidays` | `Contract Clause`), SLA chips, billable hours KPI, CSV export.

### B. 12 Dynamic Specialist Routes (`/tools/[slug]`)
- Created `/components/unified-tool-cockpit.tsx` to merge each slug's specialist module (`ToolSpecialistPanel`) and `SchedulingWorkbench` (`embedded`) into **one** tabbed `CockpitFrame`.
- Updated `/app/tools/[slug]/page.tsx` to render `<UnifiedToolCockpit />`.
- Restyled `TimeScrubberBar`, `SnippetExporter`, and all 12 specialist panels into sharp flat monochrome.

### C. 10 Flagship Root Tools
- `/clock` — Server Component preserved; `ClockPinnedStrip` + `ClockGrid variant="cockpit"` inside dark hairline shell with solar bars and fullscreen Wall Mode.
- `/time-converter` — Compact tabbed `CockpitFrame` (`Converter` | `Overlap & Context`), instant live conversion, quick chips, extra 3rd/4th city compare, DST gap/ambiguity warnings, dark `WeatherCard` & `PublicHolidays`.
- `/time-difference` — Compact tabbed `CockpitFrame` (`Compare` | `12-Month Gap`), KPI strip, polite calling window, 24h overlap bars, seasonal DST shift grid. Dashboard link fixed to `/dashboard/converter`.
- `/meeting-planner` — Compact tabbed `CockpitFrame` (`24h Timeline` | `Top Suggestions`), inline participant chips, priority weighting, Copy Top 3, Send Top 3 to Poll.
- `/business-hours` — Unified `CockpitFrame` with integrated monochrome `MarketsTicker`, Open/Sun–Thu/No-DST/Closing filters, hairline office grid. Dashboard link fixed to `/dashboard/clocks`.
- `/team-timezone-planner` — Rebuilt `TeamPlannerClient` as tabbed `CockpitFrame` (`Roster` | `UTC Timeline` | `Top Windows` | `Export Card`), saved rosters, hash sharing, templates, online count, PNG roster export, async poll launch.
- `/jet-lag-calculator` — Compact tabbed `CockpitFrame` (`Route & Plan` | `Day-by-Day` | `Tips & Wellness`), outbound/return toggle, chronotype/trip-length strategy, in-flight cue, `.ics` & dark mobile PNG cheat-sheet.
- `/arrival-time-calculator` — Compact tabbed `CockpitFrame` (`Itinerary Builder` | `Arrival Timeline`), Depart/Arrive reverse mode, `60/90/180m` buffers, Flip Return, tight connection alert, copy/share URL, `.ics` export.
- `/weather` — Unified `CockpitFrame` with dark `CitySearch` and `WeatherCard` side-by-side comparison and daylight delta footer. Dashboard link fixed to `/dashboard/clocks`.
- `/daylight-saving-time` — Unified monochrome `DstCountdownStrip` (`Next 4 Changes` | `Countries Index`) plus hairline dark regional DST and No-DST schedules.

### D. Widget Studio
- `/widgets` (`components/widget-customizer-client.tsx`) — Unified `CockpitFrame` with `Overlap Card` / `Countdown` / `Mini Scheduler` tabs, size presets, platform embed tabs, and attribution toggle.

---

## 5. Preserved Guardrails & Remaining User Checks

- Desktop Focus Mode lock, top-hover navbar reveal, bottom blur unlock bar, light-black sharp right sidebar (`340px`), `DarkRelatedToolsGrid`, light-dark monochrome scrollbars, collapsible desktop dashboard sidebar, zero demo/sandbox mode, and zero API key UI copy in `/dashboard`.
- Exact **`287`** canonical sitemap URLs preserved (`/dashboard`, `/poll`, `/airport`, `/country` remain excluded).
- **Pending external/user-side checks (tracked in `/LEFT/REMAINING.md`):**
  - Run optional migration `supabase/migrations/20261229000004_fix_rls_recursion.sql` in Supabase SQL Editor if not yet applied.
  - Complete live Supabase auth + Realtime smoke test across two browser accounts once env vars are active in every runtime.
  - Custom root domain purchase & Search Console migration (planned next month).

---

## 6. Verification

All final verification checks passed on December 29, 2026:
- **Production build (`compile_applet`)**: Succeeded cleanly with zero TypeScript or bundler errors.
- **ESLint (`lint_applet`)**: Passed with zero errors (only pre-existing `@next/next/no-img-element` warnings tracked in `/LEFT/REMAINING.md`).
- **Accuracy test suite (`node scripts/test-accuracy.mjs`)**: Passed **10/10** DST, UTC offset, and Date-Line assertions.
- **SEO verification (`node scripts/verify-seo.mjs`)**: Passed — sitemap preserved at exactly **287** canonical URLs.
- **Banner label sweep**: Zero visible `"AD"`, `"PARTNER"`, `"Partner link"`, or `"Featured partners"` strings remain in rendered UI (only an invisible JSX comment remains in `components/blog-list-client.tsx`).
- **Dashboard route & security sweep**: Zero broken `/dashboard/hours`, `/dashboard/difference`, or `/dashboard/weather` links; zero `sandbox`, `demo mode`, `API key`, or `SUPABASE_SECRET_KEY` references in `app/dashboard/` or `components/dashboard/`.
