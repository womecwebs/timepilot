# Google Search Console Indexing & Traffic Forensic Audit

**Date:** January 1, 2027  
**Property:** `https://timepilots.netlify.app/`  
**Data Sources Analyzed:**
- GSC *Page indexing* screenshot (`last update: 2026-12-28`)
- GSC *Why pages aren't indexed* screenshot (`2026-12-28`)
- `Coverage-2027-01-01` CSV (`2026-10-03` → `2026-12-28`)
- `Coverage-Validation-2027-01-01` CSV (`192` `Crawled - currently not indexed` URLs)
- `Coverage-Drilldown-2027-01-01` CSV (`2026-12-26` → `2026-12-28`)
- `Performance-on-Search-2027-01-01` CSV (`2026-07-06` → `2026-12-30`)
- Full codebase audit across all **287** sitemap URLs and **681** pre-rendered city-pair routes

---

## 1. Executive Summary — Why Traffic & Indexing Dropped

Two major things happened — and the data gives us **clear smoking-gun proof**:

1. **Your latest code fixes are almost certainly NOT live on `timepilots.netlify.app` yet (or Google hasn't recrawled it).**
   - In GSC, **`Excluded by 'noindex' tag` shows only `1` page** — even though **520** Tier 2 city-pair pages in the repository are coded with `robots: { index: false, follow: true }`.
   - At the same time, you reported still seeing **`"· Expedia · Ad"`** on affiliate cards, even though **zero** brand names or `"· Ad"` labels exist anywhere in `components/` or rendered `lib/affiliate-links.ts` fields.
   - **Both signals point to the same conclusion:** Netlify is serving an older build (or cached deploy) and/or Google hasn't recrawled your updated pages yet.

2. **681 templated city-pair pages on a new `*.netlify.app` subdomain triggered Google's quality & crawl-budget pruning.**
   - Out of **192** URLs in `Crawled - currently not indexed`:
     - **171 (89.1%)** are Tier 2 `noindex` city-pair pages (most last crawled **`2026-07-08`** — 161 of 192 haven't been revisited in over 5 months).
     - **15 (7.8%)** are Tier 1 city-pair pages (including `/meeting-planner/london/new-york`).
     - **6 (3.1%)** are high-value editorial/clock pages dragged down by site-wide dilution:
       - `/guides/countries-without-daylight-saving-time` (`2026-07-22`)
       - `/guides/what-is-daylight-saving-time` (`2026-07-21`)
       - `/guides/why-time-zones-exist` (`2026-07-21`)
       - `/clock/melbourne` (`2026-07-08`)
       - `/blog/how-to-beat-jet-lag-guide` (`2026-07-08`)
       - `/blog/best-tools-for-remote-teams` (`2026-07-08`)

3. **Real code bug found & fixed today — 48 broken internal links on `/clock/[city]` pages!**
   - `components/city-scheduling-suite.tsx` was linking ALL **58** city clock pages to `/meeting-planner/${city.citySlug}/${peers[0].citySlug}`.
   - Because `/meeting-planner/[city1]/[city2]` only pre-renders `cities.slice(0, 10)` (top 10 cities), **48 of the 58 city pages** (including `/clock/melbourne`, `/clock/berlin`, `/clock/toronto`, `/clock/chicago`, `/clock/bangkok`, `/clock/seoul`, etc.) had a **broken 404 internal link** — and top-10 cities could link to `noindex` Tier 2 pairs.
   - We also found and fixed the same unguarded link pattern in `/time-difference`, `/time-converter`, and `/embed/meeting-overlap`.

---

## 2. Exact GSC Numbers & Timeline

### Page Indexing Coverage (`2026-10-04` → `2026-12-28`)
| Date | Indexed | Not Indexed | Event / Observation |
| --- | ---: | ---: | --- |
| `2026-10-04` | **370** | 589 | Peak indexed count in window |
| `2026-10-20` | 358 | 601 | Stable plateau |
| `2026-11-14` | **169** | **786** | **Cliff #1: -190 indexed pages overnight** (matches 192 `Crawled - currently not indexed`) |
| `2026-11-28` | **161** | 791 | **Cliff #2: -14 indexed pages** |
| `2026-12-18` | 163 | 790 | Brief uptick |
| `2026-12-19` | 161 | 792 | Slow bleed begins |
| `2026-12-22` | 159 | 794 | -2 indexed |
| `2026-12-26` | **157** | **797** | Drilldown shows `0 → 1` page newly flagged |
| `2026-12-28` | **157** | **797** | Current total (~954 known URLs; **16.5% indexed**) |

### Why Pages Aren't Indexed (`797` Total on `2026-12-28`)
| Reason | Source | Validation | Pages | Meaning |
| --- | --- | --- | ---: | --- |
| **Discovered - currently not indexed** | Google systems | Not Started | **589** | Google knows the URLs (from earlier sitemaps/links) but hasn't allocated crawl budget to fetch them. |
| **Crawled - currently not indexed** | Google systems | Started | **192** | 186 pair pages (`73` jet-lag, `60` meeting-planner, `53` time-difference) + `3` guides + `2` blog + `1` clock (`melbourne`). |
| **Duplicate without user-selected canonical** | Website | Started | **11** | Likely mirrored/older URL variants (`trailing slash` or older deploy routes). Inspect the exact 11 URLs in GSC. |
| **Not found (404)** | Website | Not Started | **3** | Likely from broken internal `/meeting-planner/[city]/london` links (fixed today!) or removed URLs. Inspect in GSC. |
| **Excluded by 'noindex' tag** | Website | Not Started | **1** | **Smoking gun:** Only 1 of 520 Tier 2 `noindex` pages has been recorded — confirming recrawl/deploy lag. |
| **Alternate page with proper canonical tag** | Website | Not Started | **1** | Benign canonical consolidation. |

### Search Performance Trend (`2026-07` → `2026-12-30`)
| Period | Days | Clicks | Impressions | Avg Impr/Day | Avg Position |
| --- | ---: | ---: | ---: | ---: | ---: |
| July 2026 | 26 | 3 | 6,897 | **265.3** | 56.3 |
| August 2026 | 31 | 7 | 4,073 | 131.4 | 61.6 |
| September 2026 | 30 | 28 | 3,691 | 123.0 | 29.0 |
| October 2026 | 31 | 20 | 3,725 | 120.2 | 34.6 |
| November 2026 | 30 | 28 | 7,932 | **264.4** | 45.9 |
| **Dec 1–15, 2026** | 15 | **17** | **3,496** | **233.1** | **41.2** |
| **Dec 16–30, 2026** | 15 | **4** | **977** | **65.1 (-72%)** | **20.7 (improved 20+ spots!)** |

### Why Did Average Position **IMPROVE** From `41.2` → `20.7` While Impressions Fell 72%?
That pattern is textbook **low-value URL pruning**:
- Before Dec 16, Google was showing hundreds of deep city-pair pages at positions **40–70** (generating lots of impressions, almost zero clicks).
- On Dec 16, those weak long-tail impressions disappeared, leaving your **stronger core pages** — which naturally rank much higher (**pos `9.1`–`28.5`**).
- This is **normal during recovery** when pruning thin programmatic pages on a low-authority subdomain, **and** note that `timepilots.netlify.app` is still carrying `520` pre-rendered `noindex` pages until Google recrawls them.

---

## 3. Audit of the 287 Canonical Sitemap URLs

| Group | Count | Indexable | Notes |
| --- | ---: | --- | --- |
| Homepage + 10 Flagship Tools | 11 | Yes | Keep all 11 |
| Static Pages + 3 Curated Pair Directories | 15 | Yes | Keep all 15 |
| Blog Posts | 6 | Yes | **2 stuck** (`how-to-beat-jet-lag-guide`, `best-tools-for-remote-teams`) |
| Guides | 10 | Yes | **3 stuck** (`countries-without-dst`, `what-is-dst`, `why-time-zones-exist`) |
| Remote Work Pages | 8 | Yes | Keep |
| `/tools` Hub + 4 Dedicated + 12 Dynamic Tools | 17 | Yes | Keep |
| City Clock Pages | 58 | Yes | **1 stuck** (`clock/melbourne`) — had a broken 404 link fixed today! |
| Tier 1 Time Difference Pairs | 91 | Yes | Some still stuck at `2026-07-08` crawl |
| Tier 1 Jet Lag Pairs | 40 | Yes | Some still stuck at `2026-07-08` crawl |
| Tier 1 Meeting Planner Pairs | 30 | Yes | Includes `meeting-planner/london/new-york` stuck at `2026-07-08` |
| **Total Sitemap URLs** | **287** | **Yes** | Clean, unique, zero `noindex` leaks |
| Tier 2 City Pairs (NOT in sitemap) | **520** | `noindex, follow` | Still built as HTTP 200 — keep `noindex` and unlinked until recovery! |

### Should You Remove More Pages From `index`?
- **No — do NOT `noindex` any of the 287 core pages right now.** The 157 indexed count reflects Google's lag after seeing **~954** historical URLs, not a flaw with your 287 curated URLs.
- **Do NOT flip `ENABLE_INDEX_COUNTRY_HUBS` or `ENABLE_INDEX_AIRPORT_HUBS` to `true`** until valid indexed coverage crosses **80% of 287 (~230+ pages)**.

---

## 4. Code Fixes Applied Today (Verified Safe)

1. **Eliminated 48 broken `/meeting-planner/...` 404 internal links on `/clock/[city]` pages** (`components/city-scheduling-suite.tsx`):
   - Now checks `isTier1MeetingPair(city.citySlug, peers[0].citySlug)` and safely links to `/meeting-planner` for non-Tier-1 cities (including Melbourne, Berlin, Toronto, Chicago, etc.).
2. **Guarded dynamic pair links in `/time-difference`, `/time-converter`, and `/embed/meeting-overlap`**:
   - Wrapped `/meeting-planner/${c1}/${c2}` and `/time-difference/${from}/${to}` links with `isTier1MeetingPair` / `isTier1TimeDiffPair` so users and crawlers never hit 404s or `noindex` Tier 2 pages.
3. **Single source of truth for canonical origin (`app/layout.tsx`)**:
   - Replaced hardcoded `'https://timepilots.netlify.app'` in `metadataBase` and `openGraph.url` with `SITE_URL` from `@/lib/seo-config`.
4. **Honest static `lastModified` dates (`app/sitemap.ts`)**:
   - Added `2027-01-01` only to `/clock` and `/affiliate-disclosure` (actually modified today / last turn), never faking `new Date()` across the whole sitemap.

---

## 5. Step-by-Step Recovery Plan (Do These in Exact Order)

### Step 1 — Push & Redeploy to Netlify IMMEDIATELY (Today)
1. Push your latest commit to GitHub so Netlify builds and publishes this exact codebase.
2. In **Netlify → Deploys**, verify the newest deploy says **Published** (no build failure, no paused auto-deploy, no branch mismatch).
3. In **Netlify → Site configuration → Build & deploy → Post processing**, click **Clear cache and deploy site** if an old deploy was cached.
4. Open these 3 live URLs in an **Incognito** window to confirm the latest deploy is actually live:
   - `https://timepilots.netlify.app/clock` → Should show the new full-width World Clock studio (NO Focus Mode, NO right sidebar).
   - `https://timepilots.netlify.app/time-difference` → Confirm affiliate cards do **NOT** show `"· Expedia · Ad"`.
   - View Page Source on a Tier 2 page like `https://timepilots.netlify.app/meeting-planner/berlin/amsterdam` (or `jet-lag/toronto/mumbai`) → Confirm `<meta name="robots" content="noindex, follow">`.

### Step 2 — Check Exact Error URLs in GSC (Today)
1. Open GSC → **Indexing → Pages**.
2. Click **`Not found (404)` (3)** → Export the 3 URLs. Confirm whether they are `/meeting-planner/[city]/london` (fixed today!) or deleted slugs. If any are valid old URLs, let me know so we can add `301` redirects in `next.config.js`.
3. Click **`Duplicate without user-selected canonical` (11)** → Export the 11 URLs (check for `http://`, trailing `/`, or `?query=` parameters).
4. Click **Validate Fix** on `Not found (404)` **after** Step 1 deploy is live.

### Step 3 — Force Fresh Recrawls on Your Best Stuck Pages (Day 1–3)
Google allows ~10 manual **Request Indexing** submissions per day. Inspect and request indexing for these **6 stuck high-value URLs first**:
1. `https://timepilots.netlify.app/guides/countries-without-daylight-saving-time`
2. `https://timepilots.netlify.app/guides/what-is-daylight-saving-time`
3. `https://timepilots.netlify.app/guides/why-time-zones-exist`
4. `https://timepilots.netlify.app/blog/how-to-beat-jet-lag-guide`
5. `https://timepilots.netlify.app/blog/best-tools-for-remote-teams`
6. `https://timepilots.netlify.app/clock/melbourne`

Then request indexing for your top Tier 1 pair pages over Days 2–3:
- `https://timepilots.netlify.app/meeting-planner/london/new-york`
- `https://timepilots.netlify.app/time-difference/london/sydney`
- `https://timepilots.netlify.app/time-difference/new-york/dubai`
- `https://timepilots.netlify.app/jet-lag/dubai/london`

### Step 4 — Resubmit Sitemap & Verify Live Canonical (Day 1)
1. In GSC → **Sitemaps**, resubmit `sitemap.xml` (do not delete old sitemap history unless broken — just submit `https://timepilots.netlify.app/sitemap.xml` again).
2. Confirm the discovered URL count reads **287** (NOT 900+).

### Step 5 — Move Off `*.netlify.app` to a Custom Root Domain (Highest Long-Term Leverage)
- Shared `*.netlify.app` subdomains carry lower trust signals, slower crawl budgets, and get hit much harder by Google core/scaled-content updates than a clean root domain (e.g., `timepilot.app`).
- Set `NEXT_PUBLIC_SITE_URL`, configure `301` redirects from every `timepilots.netlify.app/*` path, verify the Domain Property in GSC, and run GSC's **Change of Address** tool.

### Step 6 — Give Google 2–4 Weeks & Track the Right Signals
What **healthy recovery** looks like over the next 2–4 weeks:
- `Excluded by 'noindex' tag` rises from `1` → `100+` → `300+` *(this is GOOD — it means Google finally sees your Tier 2 cleanup!)*.
- `Crawled - currently not indexed` falls from `192` → under `40`.
- `Discovered - currently not indexed` shrinks steadily from `589`.
- **Clicks** and **average position** on your core 287 URLs climb steadily (clicks matter more than raw `pos 60` impressions!).

---

## 6. What NOT to Do
- **Do NOT** change `noindex` Tier 2 pages to `index` right now — that will make crawl-budget dilution worse.
- **Do NOT** turn on `ENABLE_INDEX_COUNTRY_HUBS` or `ENABLE_INDEX_AIRPORT_HUBS`.
- **Do NOT** use `new Date()` in `app/sitemap.ts`.
- **Do NOT** delete live Tier 2 pages blindly into `404`s — keep them `200 OK` with `noindex, follow` (zero sitemap inclusion, zero internal links from indexable pages).
