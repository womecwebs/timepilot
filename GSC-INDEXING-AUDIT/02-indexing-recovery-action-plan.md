# GSC Indexing Recovery & Organic Traffic Action Plan (Prep for Phase 2)

> **Goal**: Recover from **161 / 953 indexed (16.9%)** and **0.3% CTR** to **> 75% quality-indexed pages** and **2%+ CTR**, concentrating authority so TimePilot breaks out of position 47 before the **March 2027 DST search surge**.

---

## Strategy Shift: Fewer, Stronger, Truly Unique Pages

The Nov 14 collapse (`359 → 169` indexed, `2 → 187` `Crawled - currently not indexed`) proves Google **does not want 800–950 thin programmatic URLs** on a low-authority `.netlify.app` subdomain right now.

**Winning recovery formula**:
1. **Fix all technical, metadata, bug, and UX defects** *(done in Phase 1!)*.
2. **Prune & consolidate low-value URLs** in Phase 2 so Google only crawls & indexes high-value, differentiated pages.
3. **Deepen every remaining page** with unique data, real editorial insights, live holidays, and answer-first titles.
4. **Build real authority** (custom domain + embeddable widgets + social/community distribution) so Google happily expands your crawl budget over time.

---

## Phase 2 Execution Checklist (Step-by-Step)

### Step 1: Audit Exact Unindexed URLs Inside GSC (Owner Action — 15 min)
Because the exported CSVs contain date aggregates rather than raw URL lists, export the URL samples directly from GSC:
1. Go to **Indexing → Pages → Discovered - currently not indexed (591)** → click **EXPORT** → confirm which folders dominate (expected: `/time-difference/*`, `/jet-lag/*`, `/meeting-planner/*`).
2. Go to **Indexing → Pages → Crawled - currently not indexed (187)** → click **EXPORT** → sort by path prefix to see which templates Google actively dropped on Nov 14.
3. Go to **Indexing → Pages → Duplicate without user-selected canonical (13)** → click **EXPORT** → inspect the exact canonical mismatch Google picked for each of those 13 URLs.
4. Go to **Performance → Search results → Queries & Pages** (last 3 months) → export top queries sorted by **Impressions** to identify quick-win pages currently sitting at positions **8–25**.

### Step 2: Strategic Sitemap Pruning & Noindex Tiering (High Impact)
Temporarily focus crawl budget on **~180–250 flagship indexable pages** instead of 797:

| Section | Current in Sitemap | Recommended Phase 2 Action | Target Indexed |
|---|---:|---|---:|
| Homepage + Core Tool Hubs | 11 | Keep indexed, enrich copy + FAQs | **11** |
| Legal, Editorial, Directories, Guides Index | 15 | Keep indexed (`contact`, `widgets` enriched); optionally `noindex` thin utility pages only if needed (keep `methodology`/`editorial-policy` indexed for E-E-A-T) | **15** |
| Blog Posts | 6 *(fixed in P1)* | Keep indexed; expand to 12–15 high-intent DST/remote-work posts | **6+** |
| City Clocks (`/clock/[city]`) | 58 | **Keep ALL 58 indexed** — add unique editorial copy + full holiday data | **58** |
| Guides (`/guides/[slug]`) | 10 | Keep indexed — expand each guide from ~200w to **800–1,200w** with diagrams/tables | **10** |
| Remote Work (`/remote-work/[slug]`) | 8 | Keep indexed — consolidate any overlapping intent pages | **6–8** |
| Scheduling Tools (`/tools/[slug]`) | 12 | Merge near-duplicate prose; give each page unique workflow, calculator presets & FAQs | **8–12** |
| Time Difference Pairs | 381 | **Prune to top 60–100 highest-search pairs** (e.g. top 10 hubs bidirectional + 20 extra corridors). Set `noindex, follow` on low-demand long-tail pairs until authority grows. | **60–100** |
| Jet Lag Pairs | 210 | **Prune to top 30–50 iconic long-haul routes** (NYC↔LON, LON↔SYD, LAX↔TYO, etc.) and add route-specific flight hours + circadian timeline! | **30–50** |
| Meeting Planner Pairs | 90 | **Consolidate or enrich!** Either merge each pair into its `/time-difference/[c1]/[c2]` page via a prominent section (eliminating self-cannibalization!) OR cap at top **20–30 pairs** with **400+ words** & interactive schedule rotation. | **0–30** |
| **Total Phase 2 Target Sitemap** | **797** | **Lean, dense, high-trust, high-value** | **~200–270** |

> **Why this works**: Going from 161/953 (`16.9%`) indexed to ~220/250 (`88%`) indexed completely resets Google's site-quality perception, unlocking higher average positions for your core pages — *then* you can scale back up to 500–2,000+ pages from a position of strength.

### Step 3: Fix All 13 "Duplicate without user-selected canonical" Issues
- Enforce canonical URLs consistently with **absolute `https://` URLs**, no trailing-slash mismatch (`trailingSlash: false`), and redirect `www.` / `http:` → primary host.
- Ensure query-parameter share URLs (`?cities=...`, `?from=...`, `?to=...`, `?date=...`) keep their canonical pointing to the **clean base path** (no query params).
- Distinguish **directed vs. symmetric pair intent** cleanly: make `/time-difference/new-york/london` genuinely written from New York's perspective (or canonicalize one direction when identical).

### Step 4: Answer-First CTR Optimization (Fix 0.3% CTR → 2%+)
Rewrite dynamic titles/descriptions to answer the query **inside the title**:
- *Before*: `Time Difference between London and New York - TimePilot | TimePilot`
- *After*: `London to New York Time Difference (5 Hours Behind) | TimePilot`
- *Before*: `Current Time in Tokyo, Japan - Tokyo Time Zone | TimePilot`
- *After*: `Current Time in Tokyo Right Now — JST (UTC+9) | TimePilot`
- *Before*: `Jet Lag Calculator: London to Tokyo - TimePilot | TimePilot`
- *After*: `Jet Lag: London to Tokyo (+9h East, Recovery Plan) | TimePilot`

### Step 5: Custom Domain Migration (Strongly Recommended)
Moving off `timepilots.netlify.app` to a dedicated custom domain (e.g., `timepilot.app`, `timepilot.io`, or `usetimepilot.com`):
- Eliminates shared-subdomain trust penalties & improves brand CTR significantly.
- Aligns domain with email (`hello@timepilot.io`) and branding.
- Execute cleanly with **301 redirects** from every old URL, `NEXT_PUBLIC_SITE_URL` env var update, and **Change of Address** tool inside Google Search Console.

### Step 6: Build Real External Signals & Submit Validation
1. Verify `robots.txt`, clean `sitemap.xml`, and zero soft 404s.
2. In GSC, click **Validate Fix** on:
   - `Duplicate without user-selected canonical`
   - `Crawled - currently not indexed` (after enriching/pruning)
3. Use **URL Inspection → Request Indexing** sparingly on your top 10–15 updated pillar pages (`/`, `/clock`, `/time-converter`, `/tools/meeting-time-calculator`, top city pages, and top 5 time-difference pairs).
4. Execute external backlink/traffic drivers from `NEW-FEATURES/03-distribution-and-marketing-playbook.md` (free embeddable widgets, Discord timestamp generator posts, Reddit helpful tool shares, Product Hunt launch).

---

## Success Metrics to Track Weekly (Next 90 Days)

| KPI | Current Baseline (Dec 2026) | 30-Day Target | 90-Day Target (Post-Mar DST) |
|---|---:|---:|---:|
| Index Coverage Ratio | **16.9%** (161 / 953) | **> 55%** | **> 80%** |
| Crawled - Currently Not Indexed | **187** | **< 40** | **< 15** |
| Discovered - Currently Not Indexed | **591** | **< 150** | **< 30** |
| Average CTR | **0.3%** | **1.0%+** | **2.5%+** |
| Average Position | **47.2** | **< 30** | **< 18** |
| Monthly Organic Clicks | **~20 / mo** | **150+ / mo** | **1,000+ / mo** |
