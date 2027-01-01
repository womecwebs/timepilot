# GSC 404 & Duplicate Canonical Fix Report

**Date:** January 1, 2027  
**Issues Addressed:**
1. **`Not found (404)` (3 pages)** — all 3 confirmed via screenshots:
   - `https://timepilots.netlify.app/meeting-planner/toronto/vancouver`
   - `https://timepilots.netlify.app/meeting-planner/melbourne/london`
   - `https://timepilots.netlify.app/meeting-planner/vancouver/london`
2. **`Duplicate without user-selected canonical` (11 pages)** — 10 URLs inspected from GSC export (`2026-10-16` → `2026-10-18` crawl dates)

---

## 1. Root Cause Found

### A. Why the 3 Screenshot URLs (Plus 3 From the Duplicate List) Returned `404`
All three dynamic city-pair routes previously had `export const dynamicParams = false;` combined with reduced `generateStaticParams` limits:
- `/meeting-planner/[city1]/[city2]` only pre-rendered `cities.slice(0, 10)` (`90` pairs) → **broke every pair outside the top 10 cities**, including:
  - `/meeting-planner/toronto/vancouver` → `404`
  - `/meeting-planner/melbourne/london` → `404`
  - `/meeting-planner/vancouver/london` → `404`
  - `/meeting-planner/melbourne/moscow` → `404` *(also listed in Duplicate Canonical!)*
- `/jet-lag/[city1]/[city2]` only pre-rendered `cities.slice(0, 15)` → **broke**:
  - `/jet-lag/shanghai/vancouver` → `404` *(listed in Duplicate Canonical!)*
  - `/jet-lag/shanghai/chicago` → `404` *(listed in Duplicate Canonical!)*
- `/time-difference/[city1]/[city2]` only pre-rendered `cities.slice(0, 20)`.

### B. Why the Remaining 7 URLs Appeared Under `Duplicate without user-selected canonical`
Every single one of the other 7 URLs in your GSC list was **last crawled on `Oct 16–18, 2026`** — **before** the route canonical fixes were deployed!
Live inspection of our rendered HTML today confirms **ALL 7** now output exact self-referencing canonicals and `index, follow`:
- `/daylight-saving-time` → `index, follow` + `https://timepilots.netlify.app/daylight-saving-time`
- `/privacy-policy` → `index, follow` + `https://timepilots.netlify.app/privacy-policy`
- `/disclaimer` → `index, follow` + `https://timepilots.netlify.app/disclaimer`
- `/about` → `index, follow` + `https://timepilots.netlify.app/about`
- `/jet-lag-calculator` → `index, follow` + `https://timepilots.netlify.app/jet-lag-calculator`
- `/clock/houston` → `index, follow` + `https://timepilots.netlify.app/clock/houston`
- `/clock/athens` → `index, follow` + `https://timepilots.netlify.app/clock/athens`

Your GSC drilldown CSV already shows the trend improving on its own (`14` affected pages Oct 20–Nov 30 → `13` Dec 1 → `12` Dec 22 → `11` Dec 26–28).

---

## 2. Exact Code Fixes Applied

Updated all three dynamic city-pair routes:
- `app/meeting-planner/[city1]/[city2]/page.tsx`
- `app/jet-lag/[city1]/[city2]/page.tsx`
- `app/time-difference/[city1]/[city2]/page.tsx`

Changes made on each route:
1. Changed `export const dynamicParams = false;` → **`export const dynamicParams = true;`** so **every valid two-city URL** renders on-demand with **`HTTP 200 OK`** instead of a broken `404` (while keeping builds fast and keeping `sitemap.xml` lean at **287** Tier 1 URLs).
2. Kept `robots: { index: isTier1..., follow: true }` so restored non-Tier-1 pairs serve real useful data to visitors and Googlebot with **`noindex, follow`** and a **self-referencing `<link rel="canonical">`**, preventing crawl-budget dilution.
3. Added a same-city guard (`city1.id === city2.id`) so bogus self-pairs (like `/meeting-planner/london/london`) and fake slugs cleanly return `404`.

---

## 3. What You Should Click in Google Search Console

1. **Push & deploy this update to Netlify first** (confirm the newest deploy says **Published**).
2. Test 2 live URLs in your browser to verify they load instead of `404`:
   - `https://timepilots.netlify.app/meeting-planner/toronto/vancouver`
   - `https://timepilots.netlify.app/meeting-planner/melbourne/london`
   - `https://timepilots.netlify.app/meeting-planner/vancouver/london`
3. In GSC → **Indexing → Pages → `Not found (404)` (3)**:
   - Click **`VALIDATE FIX`**.
4. In GSC → **Indexing → Pages → `Duplicate without user-selected canonical` (11)**:
   - Wait — it already shows **`Started`** (validation is running). If a **`VALIDATE FIX`** button is visible, click it; otherwise leave validation running so Google recrawls the updated `Oct 16–18` URLs.
   - To speed up the 7 real indexable pages, optionally run **URL Inspection → Request Indexing** on `/daylight-saving-time`, `/jet-lag-calculator`, `/clock/houston`, and `/clock/athens` (no need to request indexing on the Tier 2 `noindex` city pairs).
