# TimePilot Next-Level SEO and Product Roadmap

**Created:** 2026-07-19  
**Starting point:** Canonicals, sitemap accuracy, IANA/DST calculations, broken metadata assets, and automated SEO verification are implemented and production-build verified.

> **Implementation update (2026-07-19):** The deployable product/engineering scope in this roadmap is implemented: rendered SEO crawler and CI gate, date/DST-aware converter, richer city and pair templates, trust pages, guide hubs, internal pair directories, analytics events, calendar export, and an embeddable overlap widget. Weather was added as an additional tool and to every city page. Items that require future traffic, Search Console exports, outreach, trademark counsel, or a domain-owner decision remain operational work rather than code.

## Objective

Turn TimePilot from a large collection of technically available routes into the most useful, trustworthy, and cited workflow for comparing time across cities. The primary business goal is sustained growth toward 1,000 qualified organic visits per day; the operational goal is increasing useful top-10 rankings, not increasing raw page count.

## What is complete

- Self-referencing canonicals for the homepage, all core routes, all city pages, pair pages, and blog posts.
- No global homepage canonical inherited by unrelated pages.
- Sitemap dates are truthful: unchanged generated pages no longer claim to change every day; dated articles use their real dates.
- Six existing article URLs were added to the sitemap. The sitemap now exposes 761 canonical URLs.
- Meeting-planner static generation is aligned with its curated 90 sitemap URLs.
- Current offsets and conversions use IANA timezone rules at the relevant instant.
- Date-aware time differences, business-hour overlap, meeting suggestions, arrival calculations, jet-lag direction, and DST status.
- Removed missing OG images, favicon/manifest/apple-icon references, fake search structured data, and unverified organization social identity.
- Removed the Google Fonts build-time network dependency.
- Added `npm run verify:seo`; TypeScript and the full production build pass.

## Next implementation: Phase 2 (highest impact)

### 1. Build a first-party SEO quality crawler

Create a post-build audit that loads every sitemap URL from the production build and produces JSON/CSV reports for:

- HTTP status and redirect chains.
- Rendered canonical, robots, title, description, H1, language, and structured data.
- Missing/broken internal links and orphan URLs.
- Duplicate titles, descriptions, H1s, canonicals, and normalized main-content hashes.
- Thin-content flags by template, not a simplistic universal word-count threshold.
- Sitemap URLs absent from internal navigation and indexable URLs absent from the sitemap.

**Acceptance gate:** zero non-200 sitemap URLs, zero canonical conflicts, zero indexable orphans, and every template has a unique intent signature.

### 2. Rebuild `/time-converter` as the flagship landing page

Add:

- A calendar date input so future/past DST conversion is explicit.
- Detection and clear handling of nonexistent local times (spring-forward gaps) and ambiguous times (fall-back overlaps).
- Shareable query-string state and canonical rules that keep parameter variants out of the index.
- Copy result, swap, add-city, 12/24-hour format, and day-rollover indicators.
- A server-rendered initial explanation/result example for search engines and no-JS resilience.
- Original sections explaining IANA zones, abbreviations, UTC offsets, DST edge cases, and privacy/data processing.
- Event tracking: converter completion, swap, copy, share, and related-page click.

**Target queries:** time converter, time zone converter, convert time, time zone calculator.  
**Success gate:** improved engagement plus sustained movement from position ~70 toward the top 20 before broad template expansion.

### 3. Create the reference city-page template

Implement first on New York, Melbourne, Tokyo, and Athens:

- Exact time/date with server-rendered fallback and live hydration.
- Current offset, IANA identifier, abbreviation warning, DST status, and next verified transition.
- Visitor-local comparison and a one-click conversion action.
- Today's business-hours overlap with the visitor and selected major cities.
- Timezone methodology/data provenance, last verified timezone-database version, and correction link.
- Curated related cities based on real GSC demand rather than array position.
- City-specific, reviewed explanatory content that does more than substitute a place name.

**Acceptance gate:** each priority city page is factually reviewed, materially unique, fast on mobile, and useful without visiting another page.

### 4. Build the reference pair page

Start with `/time-difference/berlin/san-francisco`, already averaging position 7.53:

- Preserve query relevance before rewriting metadata; export its exact GSC queries first.
- Display current difference and explain upcoming temporary DST changes.
- Add a date selector, full-day conversion grid, best overlap window, calendar export, and share link.
- Add concise direction-aware copy so reverse pairs deliver truly different workflow value.
- Track result interaction and SERP CTR weekly.

**Acceptance gate:** win clicks for existing page-one impressions, then reuse the template only on demand-supported pairs.

### 5. Add trust, editorial, and data methodology

Create visible pages/components for:

- How calculations work and which IANA/runtime data is used.
- Editorial policy, author/reviewer identity, corrections, and update policy.
- Clear scope for travel/jet-lag information with reputable health-source citations and appropriate caution.
- Real organization/contact details. Remove any remaining unverified social links.

Do not claim medical expertise, atomic-clock precision, or live external data unless the implementation and sources support it.

## Phase 3: controlled content and internal-link growth

### Query-led topical hubs

Build four hubs that connect tools with original guidance:

1. **World Clock:** regions, DST behavior, visitor comparisons, and high-demand city pages.
2. **Time Conversion:** UTC, IANA zones, abbreviations, DST gaps/overlaps, and scheduling examples.
3. **Global Meetings:** working-week differences, fairness rotation, calendar exports, and remote-team playbooks.
4. **Jet Lag:** sourced itinerary preparation, direction-aware considerations, and a clear non-medical scope.

Every new article must originate from observed query/user needs, have an identified reviewer, contain original examples or analysis, and link to a relevant working tool.

### Internal linking engine

- Define explicit parent/child/related relationships in data rather than selecting the first array entries.
- Link only to canonical URLs.
- Add breadcrumbs and contextual links that describe the destination intent.
- Measure orphan rate, crawl depth, and clicks on internal recommendations.
- Keep important landing pages within three useful clicks of the homepage.

### URL expansion gate

Do not add a city or pair URL to the sitemap until it has:

- Demonstrated demand or a defensible user workflow.
- Unique and correct interactive output.
- Reviewed original supporting content.
- Self-canonical 200 response and discoverable internal links.
- No existing page serving the same intent.

## Phase 4: authority and defensibility

### Link-worthy products

- Embeddable meeting-overlap widget with optional attribution.
- Public timezone edge-case test suite and methodology.
- Downloadable calendar/ICS output for comparisons and meetings.
- Original, privacy-reviewed aggregate studies after enough real usage exists.
- Developer-friendly share URLs or API only when reliability, rate limits, and documentation are ready.

### Outreach

Target remote-work teams, travel planners, digital-nomad resources, HR/operations publications, universities, and developer communities with a specific useful asset. Avoid paid link schemes, mass directory submissions, templated guest-post spam, and reciprocal-link campaigns.

### Brand/domain decision

Before major outreach, complete name/trademark clearance for “TimePilot” and decide whether to move to a distinctive owned domain. If changing:

- Make one final domain decision.
- Map every old URL to its exact new equivalent with permanent redirects.
- Update canonicals, sitemap, analytics, structured data, and Search Console.
- Keep redirects indefinitely and monitor both properties.

## Measurement system

### Required Search Console export

Export the two `Not indexed` reason names and example URL tables. Classify examples by template and decide:

- **Should index:** improve/fix and request validation after material changes.
- **Correctly excluded:** remove from success targets; do not repeatedly request indexing.
- **Duplicate:** consolidate canonical/link/sitemap signals.
- **Low-value:** improve substantially or remove from the sitemap.

### Weekly dashboard

Track by template and landing page:

- Clicks, impressions, CTR, median/average position.
- Query position bands: 1–3, 4–10, 11–20, 21–50, 51+.
- Indexed versus submitted canonical URLs.
- Engaged sessions and tool-completion rate.
- Returning users and branded search growth.
- Referring domains and links to priority assets.
- Core Web Vitals field data once sufficient traffic exists.

### 30/60/90-day gates

| Review | Required evidence before scaling |
|---|---|
| 30 days | Clean crawl/index signals; priority pages gain engagement and position; exclusion reasons classified |
| 60 days | Multiple non-branded queries in top 20; Berlin–San Francisco and at least one city page consistently earn clicks |
| 90 days | A repeatable template family produces top-10 growth; only then expand its sitemap coverage |

## Recommended next coding sequence

1. Post-build SEO crawler and CI gate.
2. Date input plus DST ambiguity handling for `/time-converter`.
3. Server-rendered flagship converter content and analytics events.
4. City-page reference template for the four highest-impression cities.
5. Berlin–San Francisco reference pair template.
6. Methodology/editorial/corrections pages.
7. GSC template dashboard and exclusion classifier.
8. Internal-link data model and hub navigation.
9. First embeddable/link-worthy asset.
10. Demand-gated rollout to additional cities and pairs.

## Definition of success

The next level is reached when TimePilot has a growing set of pages that users complete tasks on, revisit, share, and cite; several query clusters rank in the top 10; indexing exclusions are understood rather than feared; and new URLs are published because they add user value—not because a loop can generate them.
