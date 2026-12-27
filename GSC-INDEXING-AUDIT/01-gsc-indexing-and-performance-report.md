# Google Search Console — Indexing & Performance Forensic Report

> **Property**: `https://timepilots.netlify.app/`
> **Data Snapshot**: Performance (12 months through Dec 2026) · Page Indexing (Last update: `2026-12-21`)
> **Sources Reviewed**: 3 GSC screenshots + 3 GSC CSV exports (`Coverage`, `Crawled - currently not indexed`, `Discovered - currently not indexed`)

---

## 1. Executive Summary of GSC Findings

Your site **does have real search visibility** (30.4K impressions in ~5.5 months since July 6, 2026), which proves Google understands your niche. However, **only 16.9% of known pages are indexed**, and **CTR is severely depressed at 0.3%**.

| Metric | Value | Benchmark / Health | Diagnosis |
|---|---:|---|---|
| Total Clicks (12 mo) | **106** | Low | Traffic is starved by poor CTR & page-5 rankings |
| Total Impressions (12 mo) | **30.4K** | Encouraging base | Demand exists; Google is testing your URLs |
| Average CTR | **0.3%** | Healthy: 2%–5%+ | **6×–15× below target** due to broken/long titles & duplicate meta descriptions |
| Average Position | **47.2** | Healthy: < 15 | Page 5 of Google — thin programmatic pages + low domain authority |
| Total Known Pages | **953** | Sitemap has 797 | **156 extra URLs** discovered outside sitemap (unbounded routes & soft 404s) |
| **Indexed Pages** | **161 (16.9%)** | Healthy: > 80% | Collapsed from **359 → 169** overnight on **Nov 14, 2026** |
| **Not Indexed Pages** | **792 (83.1%)** | Healthy: < 20% | Dominated by Google quality/crawl-budget filters |

---

## 2. Exact Breakdown of "Why Pages Aren't Indexed" (792 Pages)

| Reason | Source | Validation | Affected Pages | % of Unindexed |
|---|---|---|---:|---:|
| **Discovered - currently not indexed** | Google systems | Not Started | **591** | **74.6%** |
| **Crawled - currently not indexed** | Google systems | Not Started | **187** | **23.6%** |
| **Duplicate without user-selected canonical** | Website | Not Started | **13** | **1.6%** |
| **Alternate page with proper canonical tag** | Website | Not Started | **1** | **0.1%** |
| **Total Not Indexed** | — | — | **792** | **100%** |

---

## 3. Forensic Timeline Analysis (From Your 3 GSC CSV Exports)

Cross-referencing `-Coverage-2026-12-27`, `-Coverage-Drilldown-2026-12-27 (Crawled - currently not indexed)`, and `-Coverage-Drilldown-2026-12-27 (Discovered - currently not indexed)`:

| Date Window | Indexed | Not Indexed | Crawled - Not Indexed | Discovered - Not Indexed | Daily Impressions | What Happened |
|---|---:|---:|---:|---:|---:|---|
| **Oct 4 – Oct 19, 2026** | 370 → 366 | 589 → 593 | 3 → 5 | **582** (flat) | 80 – 171 | Stable plateau: Google indexed ~368 pages and parked 582 programmatic pair pages without crawling them. |
| **Oct 20 – Nov 13, 2026** | 358 → 359 | 601 → 599 | 4 → 2 | **582** (flat) | 84 – **650** (Nov 6 peak) | Slight drift; big impression spike on Nov 6 (650 impressions, likely DST transition week US/EU!). |
| **Nov 14, 2026 (CRITICAL EVENT)** | **359 → 169 (-190 / -52.9%)** | **599 → 786 (+187)** | **2 → 187 (+185 / 93.5×)** | 582 → 584 | 365 | **Mass overnight de-indexing!** Almost zero new pages were added — Google *re-evaluated* 185 already-indexed pages and demoted them straight into **Crawled - currently not indexed**. |
| **Nov 17 – Nov 27, 2026** | 173 → 175 | 782 → 777 | 183 → 177 | 584 → 585 | 200 – **507** (Nov 20) | Tiny partial recovery (+6 indexed), impressions briefly held up by remaining core pages. |
| **Nov 28 – Dec 4, 2026** | **175 → 160 (-15)** | **777 → 792 (+15)** | 183 → 185 | **585 → 593 (+8)** | 201 – 408 | Second wave dropped indexed count to **160–161**. |
| **Dec 5 – Dec 15, 2026** | 161 → 163 | 791 → 790 | 185 | 592 → 591 | 128 – 296 | Flat holding pattern at ~161 indexed. |
| **Dec 16 – Dec 21, 2026 (IMPRESSION DROP)** | 163 → **161** | 790 → **792** | 185 → **187** | 591 | **47 – 64** (-75% vs prior week!) | Impressions plunged from ~200/day down to **47–64/day**, signaling further ranking/trust contraction (likely Google core/spam/helpful-content quality filter tightening + seasonal dip). |

### Key Insight from the Data
- **Total known pages** stayed nearly constant (`959` on Oct 4 → `953` on Dec 21).
- This means the **Nov 14 collapse was NOT a 404/server outage or robots.txt block** — Google **crawled** those 185 pages, saw HTTP 200, and **deliberately chose not to keep them in the index**.
- That exact signature (`359 → 169` indexed, `2 → 187` `Crawled - currently not indexed` in 24 hours) is the textbook fingerprint of a **scaled/templated thin-content quality threshold** combined with **low domain authority** (`timepilots.netlify.app` free subdomain).

---

## 4. Exact Mapping: Why Google Rejected Your Pages (Codebase Proof)

Every single GSC symptom maps directly to defects found in `FULL_SITE_AND_SEO_AUDIT_REPORT.md`:

### A. Why 187 Pages Are `Crawled - currently not indexed`
1. **Thin programmatic templates** — 92 `/meeting-planner/*` pages average only **108 words** (minimum **65 words**!). 210 `/jet-lag/*` pages repeat near-identical generic advice where only city names, offsets, and severity label swap.
2. **Duplicate/templated boilerplates on `/tools/[slug]`** — 12 scheduling tool pages reuse identical prose sections and identical 3 FAQs.
3. **Missing local differentiation on `/clock/[city]`** — 54 of 58 city pages lack custom editorial copy (`lib/city-content.ts` only has 4 cities), and 42 of 58 city pages lack public holiday country codes (`lib/country-info.ts` only has 5 of 42 countries), causing repetitive `"holiday coverage is unavailable"` blocks.
4. **4 broken blog links (soft 404s)** — `/blog` links to 6 posts, but 4 return `"Article not found"` with **HTTP 200**, eroding site-wide crawl trust.
5. **Domain authority / subdomain friction** — Hosting on a shared `*.netlify.app` subdomain puts TimePilot in a lower initial trust tier than a dedicated custom domain (e.g., `timepilot.app` or `timepilot.io`).
6. **10-second full-screen interstitial popup** — `components/travel-popup.tsx` blocks content on mobile and desktop, sending negative UX/quality signals.

### B. Why 591 Pages Are `Discovered - currently not indexed`
1. **Site size vs. authority mismatch** — `app/sitemap.ts` pushes **797 URLs** (of which **681 — 85.4%! — are city-pair combinations**: 381 time-difference + 210 jet-lag + 90 meeting-planner). Google won't allocate crawl budget to 600+ repetitive permutation URLs on a low-authority subdomain.
2. **156 extra URLs outside sitemap** — GSC knows **953** pages vs **797** in `sitemap.ts`. Because the 3 pair routes lacked `dynamicParams = false`, Google discovered un-sitemapped combinations linked from `/clock/[city]` (including self-pairs like `/time-difference/new-york/new-york`!).
3. **Global `Crawl-delay: 1` & missing `/api/` `/embed/` disallows** in `public/robots.txt`.
4. **Internal Link Equity Spread Too Thin** — PageRank from the homepage and core hubs is diluted across 950+ URLs instead of concentrating on the ~120–200 highest-demand pages.

### C. Why 13 Pages Are `Duplicate without user-selected canonical`
Likely causes in this codebase:
- Trailing-slash vs non-trailing-slash variants on Netlify, or `http`/`www` vs `https` variants, or parameterized share URLs (`?cities=...&from=...&to=...&date=...`).
- **Reverse/duplicate pair intent**: `/time-difference/london/new-york` vs `/time-difference/new-york/london`, `/jet-lag/london/tokyo` vs `/jet-lag/tokyo/london`, and `/meeting-planner/london/new-york` vs `/meeting-planner/new-york/london` look nearly identical to Google's deduplicator!
- **7 core pages sharing the exact same meta description** (`/`, `/arrival-time-calculator`, `/business-hours`, `/contact`, `/jet-lag-calculator`, `/meeting-planner`, `/time-difference`).
- **`/clock/page.tsx` pointing `openGraph.url` to `https://timepilot.io/clock`** instead of `https://timepilots.netlify.app/clock`.

### D. Why CTR Is Only 0.3% (106 Clicks from 30.4K Impressions)
1. **Average position 47.2** naturally lowers CTR, *and* even when ranking on pages 1–2:
2. **215 titles are double-branded** (`- TimePilot | TimePilot`), pushing the actual keyword/city/difference out of view on mobile.
3. **175 titles exceed 60 characters** (truncated with `...`).
4. **Time-difference & jet-lag titles don't lead with the instant answer** (users click titles like *"London to New York Time Difference (5 Hours Ahead) | TimePilot"* much more than *"Time Difference between London and New York - TimePilot | TimePilot"*).
5. **No `og:image` / rich preview polish** and **duplicate meta descriptions** across 7 top-level tool pages.

---

## 5. Notice the Huge Opportunity Hiding in Your Graph!

Look at **November 6, 2026** (`650` impressions in a single day!) and **November 20, 2026** (`507` impressions):
- Why did impressions spike **6×** right after **Nov 1, 2026** (US Daylight Saving Time end)? Because **DST transition weeks produce massive search surges** for time differences, meeting planners, and "what time is it in X" queries!
- That proves TimePilot *already* ranks for real high-volume seasonal queries — fixing indexing, title CTR, and thin pages before the **March 2027 DST surge** (US: March 14, EU/UK: March 28) is the single highest-leverage SEO window available!

---

*See `02-indexing-recovery-action-plan.md` in this folder for the exact step-by-step Phase 2 recovery plan.*
