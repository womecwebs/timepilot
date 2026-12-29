# TimePilot Scheduling Platform Extension

Implementation date: 2026-07-20

## Outcome

TimePilot now leads with the decision users actually need to make: **when should everyone meet?** The existing clock, converter, city, weather, guide, and planner work remains intact. This extension adds a reusable scheduling intelligence layer and exposes it through focused tools, remote-work resources, the homepage, global search, navigation, and internal links.

## Architecture changes

### Shared scheduling engine

`lib/scheduling-engine.ts` is the single calculation layer for all new scheduling experiences. It:

- evaluates half-hour candidate windows on a selected date;
- converts each candidate through the city’s IANA timezone;
- classifies participant-local times as business, awake, or sleep hours;
- produces a 0–100 meeting quality score;
- penalizes sleep disruption and uneven inconvenience;
- returns human-readable explanations and local-time details.

Centralizing this logic prevents 12 calculators from drifting into different timezone or scoring behavior.

### Reusable scheduling workbench

`components/scheduling-workbench.tsx` provides one accessible client experience with:

- “I’m in / add participant city” search;
- two to eight participants;
- date and 30/60/90/120-minute duration controls;
- best-time recommendation and quality score;
- sleep-friendly ranked alternatives;
- participant-local time cards;
- a 24-hour business-overlap heatmap;
- Google Calendar export;
- downloadable ICS export;
- stateful share URLs;
- embeddable iframe code.

The compact variant is used on the homepage and embed route. The full variant powers focused tool pages.

### Content-driven routes

`lib/tool-content.ts` and the static dynamic route `app/tools/[slug]/page.tsx` provide unique content and metadata without duplicating calculation code. `lib/remote-work-content.ts` extends the existing remote-work route architecture. Unknown slugs are not generated.

### Discovery architecture

`components/global-search.tsx` searches across city pages, scheduling tools, guides, and remote-work resources. The header, mobile menu, footer, tool sidebar, remote-work related links, and homepage now create deliberate cross-links to the scheduling system.

## Pages implemented

### Remote work

- `/remote-work/meeting-rotation-planner`
- `/remote-work/timezone-collaboration-guide`
- `/remote-work/remote-work-across-countries`

### Scheduling tools

- `/tools/meeting-time-calculator`
- `/tools/business-hours-calculator`
- `/tools/utc-offset-calculator`
- `/tools/timezone-difference-calculator`
- `/tools/event-time-planner`
- `/tools/conference-planner`
- `/tools/shift-planner`
- `/tools/call-scheduler`
- `/tools/freelancer-time-planner`
- `/tools/world-holiday-calendar`
- `/tools/dst-checker`
- `/tools/time-api-playground`

### Supporting surface

- `/embed/scheduler` is a lightweight, noindex embed target so publishers can add the workbench without creating a competing indexed copy.

## Homepage, navigation, search, footer, and sidebar

- Homepage positioning changed from “know the time” to “find the best time for everyone to meet.”
- The primary calls to action now open the meeting calculator and fair rotation planner.
- A compact interactive scheduler is available directly on the homepage.
- Header search now discovers cities, tools, guides, and remote-work resources.
- The scheduling calculator is the first item in the Tools menu.
- Footer copy and links reinforce scheduling intent.
- Every tool page has a sticky related-tools and related-guides sidebar.
- Remote-work pages cross-link to advanced meeting, business-hours, team, and conversion tools.

## SEO improvements

Every new indexable page includes:

- a unique title and meta description;
- an absolute canonical URL;
- Open Graph and Twitter metadata;
- Breadcrumb structured data;
- FAQ structured data;
- Article structured data;
- original explanatory content, limitations, FAQs, and contextual internal links.

The sitemap includes all 15 new indexable routes and now contains **797 canonical URLs**. The embed route is intentionally excluded and marked `noindex, nofollow`.

## Accessibility and performance

- Form fields have explicit labels and native controls.
- Search results expose semantic roles and selected state.
- Heatmap cells are keyboard-operable buttons with text alternatives and descriptive titles.
- Color bands also include written labels, so meaning is not color-only.
- Core calculations are local and deterministic; no network request is required to rank meeting times.
- One engine and content-driven static generation keep route JavaScript and maintenance duplication under control.
- The iframe uses lazy loading in generated embed code.

## Verification

- `npm run lint` passes with only pre-existing project warnings.
- `npm run typecheck` passes.
- `npm run verify:seo` passes and expects 797 sitemap URLs.
- A production build and rendered crawl should remain release gates after future route or metadata changes.

## Recommended next implementation

The next valuable layer is participant preference and calendar availability rather than more thin routes. Add optional per-participant working hours, working days, accessibility constraints, and a rotating-recurring-meeting optimizer. Then integrate read-only free/busy calendar data behind explicit user authorization. This would make recommendations personal while preserving the current fast, anonymous default.
