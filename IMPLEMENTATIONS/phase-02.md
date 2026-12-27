# Phase 2 Implementation — GSC Indexing Recovery & Content Depth

> **Source Plan**: `/GSC-INDEXING-AUDIT/02-indexing-recovery-action-plan.md`
> **Safety Principle**: Zero broken URLs. All existing routes remain live (HTTP 200) for visitors and backlinks while search crawl budget is concentrated on **281 high-value, deeply enriched canonical pages**.

---

## Scope Completed in Phase 2

1. **Centralized Tiered Indexing Architecture (`lib/indexing-config.ts`)**
   - Defines exact **Tier 1 (indexable + in sitemap)** vs **Tier 2 (`noindex, follow` + live HTTP 200)** sets.
   - Keeps **all 11 hub/tool pages**, **all 15 static/E-E-A-T/directory pages**, **all 6 blog posts**, **all 58 city clock pages**, **all 10 guides**, **all 8 remote-work pages**, and **all 12 scheduling tools** indexed.
   - Prunes sitemap submission noise from **681 programmatic pair URLs → 161 flagship pairs**:
     - Time Difference: **91 Tier 1 pairs** (top 10 global hubs bidirectional + `berlin/san-francisco`); remaining 290 remain live with `noindex, follow`.
     - Jet Lag: **40 Tier 1 iconic long-haul routes** (20 bidirectional corridors); remaining 170 remain live with `noindex, follow`.
     - Meeting Planner: **30 Tier 1 business corridors** (15 bidirectional corridors); remaining 60 remain live with `noindex, follow`.
   - Total canonical sitemap reduced from **801 → 281 URLs** (65% reduction in thin crawl bloat).

2. **Canonical Consistency & Trailing Slash Enforcement**
   - Enforced `trailingSlash: false` in `next.config.js` to eliminate slash/non-slash duplicate canonicals.
   - Hardened `canonicalUrl()` in `lib/seo-config.ts` to strip trailing slashes (except root `/`) and drop query parameters.
   - Updated `netlify.toml` comments with custom-domain migration / redirect guidance (preserving existing deployment config).
   - Fixed `app/embed/*` so all embedded widgets keep `noindex, follow` and never dilute index signals.

3. **Answer-First CTR Title & Description Upgrade**
   - City pages: `Time in Tokyo Now — JST (UTC+9)` (concise, mobile-safe, answer-first).
   - Time Difference pages: `London to New York: 5h Behind` + sample wall-clock conversion in meta description.
   - Jet Lag pages: `Jet Lag: London to Tokyo (+9h East)` + realistic flight hours & recovery days in meta description.
   - Meeting Planner pages: `Meeting Times: London & New York` + exact overlapping business-hour summary in meta description.

4. **Content Differentiation Across Flagship Templates**
   - Expanded `lib/city-content.ts` from **4 → all 58 cities** with unique timezone/DST/scheduling context.
   - Expanded `lib/tool-content.ts` with unique workflow guides, common mistakes, and **3 unique FAQs per tool** across all 12 `/tools/[slug]` pages (eliminating boilerplate duplication).
   - Enriched `/jet-lag/[city1]/[city2]` with **haversine great-circle distance**, realistic flight duration estimate, direction (`east`/`west`/`same`), and a **day-by-day circadian adjustment schedule table**.
   - Enriched `/time-difference/[city1]/[city2]` with a **direction-first origin summary**, exact `9:00 AM` origin → destination answer box, and links to Tier 1 counterparts.
   - Enriched `/meeting-planner/[city1]/[city2]` with **DST drift awareness** and asymmetric rotation guidance.

5. **Internal Link Equity Concentration**
   - Updated `components/pair-directory.tsx` and the three `/city-pairs` hub pages so they highlight **only Tier 1 indexable pairs** prominently, channeling PageRank straight to indexed pages.
   - Updated `/clock/[city]` "Plan with {city}" cards to link directly to **Tier 1 curated pairs** (falling back to hub calculators for non-Tier-1 combinations).

6. **Verification**
   - Updated `scripts/verify-seo.mjs` to assert `281` canonical sitemap URLs, `trailingSlash: false`, `lib/indexing-config.ts`, and `noindex, follow` gating.
   - Verified with `next build`, `next lint`, and `node scripts/verify-seo.mjs`.

---

## Owner Actions Required Inside Google Search Console (Cannot Be Automated in Code)

1. Deploy this updated build to `https://timepilots.netlify.app` and verify `sitemap.xml` returns `281` clean URLs.
2. In GSC, export the URL samples from **Discovered - currently not indexed**, **Crawled - currently not indexed**, and **Duplicate without user-selected canonical** if you want to compare specific URLs against Tier 1 vs Tier 2.
3. Click **Validate Fix** in GSC for:
   - `Duplicate without user-selected canonical`
   - `Crawled - currently not indexed`
4. Use **URL Inspection → Request Indexing** on your top 10–15 pillar pages (`/`, `/clock`, `/time-converter`, `/tools/meeting-time-calculator`, top city pages, and top 5 time-difference pairs).
5. Strongly recommended: migrate off `timepilots.netlify.app` to a dedicated custom domain (e.g. `timepilot.app` / `timepilot.io`) with 301 redirects + GSC **Change of Address**.
