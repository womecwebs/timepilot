# Phase 8 Implementation Report & Affiliate Card Cleanup

**Date:** January 2027  
**Scope:** Code-implementable deliverables from `IMPLEMENTATIONS/phase-08.md` plus removal of visible affiliate brand names across all affiliate cards and banners.

---

## 1. Affiliate Card Brand Removal
- Removed visible brand names (`Expedia`, `Kiwi.com`, `Viator`, `Villiers Jets`, `Amazon`) from all rendered affiliate cards and banners while keeping destination tracking URLs intact:
  - Cleared `partnerName` on every entry in `defaultTravelAffiliates` and `jetLagProductOffers` inside `lib/affiliate-links.ts`.
  - Removed `{offer.partnerName}` and dot separators from `AdLeaderboard728x90`, `AdBanner728x150`, `AdBanner320x100`, `AdRectangle300x250`, `AdSkyscraper300x600`, and `AdSquareCard` in `components/ad-units.tsx` (replaced skyscraper header label with the generic category `eyebrow`).
  - Removed `{offer.partnerName}` from `JetLagAffiliates` in `components/affiliate-cards.tsx`.
  - Verified `components/travel-popup.tsx` renders zero affiliate brand names and zero `"AD"` / `"PARTNER"` labels.
  - Preserved `app/affiliate-disclosure/page.tsx` for legal transparency.

## 2. Server-Side Supabase API Routes (Track 8.2)
- **`/app/api/polls/vote/route.ts` (`POST`)**:
  - Rate-limited per IP (`60/min`) with `Retry-After` response header.
  - Strictly validates payload size, poll slug format, voter name length (`1–100`), IANA timezone validity, and choice values (`yes` / `maybe` / `no`).
  - Looks up the poll by encoded slug, verifies `status === 'open'` and non-expired timestamp, filters choice keys to only the poll's real `candidate_slots`, and writes to `public.poll_votes` via server-only `SUPABASE_SECRET_KEY`.
  - Returns HTTP `503` cleanly if Supabase server credentials are unset (no mock success responses).
- **`/app/api/dst-alerts/route.ts` (`POST`, `DELETE`)**:
  - Rate-limited per IP (`60/min`).
  - Validates email format/length (`<= 254`), `2–6` distinct valid city slugs against `lib/timezone-data.ts`, and `leadDays` (`1`, `3`, `7`, or `14`).
  - Writes pending-verification subscriptions to `public.dst_subscriptions` using server-only `SUPABASE_SECRET_KEY` and generates hashed token material without storing or returning plaintext secrets.
  - Soft-unsubscribes via `DELETE` setting `unsubscribed_at` with uniform response wording to avoid disclosing whether an address exists.

## 3. Slack & Discord `/timepilot` Bot Webhooks (Track 8.4)
- **`/lib/bot-commands.ts`**:
  - Shared command parser supporting `convert`, `dst`, `drop`, and `help` by reusing `parseOmniboxQuery`, `findPairMismatchWindows`, `findZoneTransitionsForYear`, and `buildDiscordAnnouncement`.
- **`/app/api/integrations/discord/route.ts` (`POST`)**:
  - Verifies raw request bodies using Ed25519 signature verification (`DISCORD_PUBLIC_KEY` wrapped in SPKI DER format) before parsing JSON.
  - Rejects invalid or missing signatures with `401` and missing configuration with `503`.
  - Responds to `PING` (`type: 1`) and `APPLICATION_COMMAND` (`type: 2`) with structured dark embeds (`0x171717`).
- **`/app/api/integrations/slack/route.ts` (`POST`)**:
  - Verifies `X-Slack-Signature` using HMAC-SHA256 + `crypto.timingSafeEqual` and enforces a ±5-minute timestamp replay window via `SLACK_SIGNING_SECRET`.
  - Returns structured Slack Block Kit replies with live links back to TimePilot tools.

## 4. Browser Extension Starter Package (Track 8.4)
- Created self-contained Manifest V3 package in `/extension/`:
  - `manifest.json` (minimal permissions: `storage`, `contextMenus`, `clipboardWrite`).
  - `popup.html` & `popup.css` (sharp dark monochrome cockpit styling matching TimePilot).
  - `popup.js` (3–6 pinned live clocks synced via `chrome.storage.sync` with `localStorage` fallback, 24-hour overlap scrubber slider, work-hour indicators, add/remove city dropdown, one-click Copy Discord `<t:UNIX:R>` button, safe DOM creation without `innerHTML`).
  - `background.js` (context menu: highlight time text → *Convert in TimePilot*).
  - `README.md` (load-unpacked instructions and store submission checklist).

## 5. Configuration & Strict Gates Preserved
- Added blank server-only placeholders `DISCORD_PUBLIC_KEY=` and `SLACK_SIGNING_SECRET=` to `.env.example` (no `NEXT_PUBLIC_` prefix, zero hardcoded secrets).
- Updated `LEFT/REMAINING.md` to track completed code work versus remaining external setup tasks.
- **Strict GSC gates preserved**: `ENABLE_INDEX_COUNTRY_HUBS` and `ENABLE_INDEX_AIRPORT_HUBS` in `lib/indexing-config.ts` were **not** modified — the sitemap remains locked at `287` canonical URLs pending >80% indexed coverage.

## 6. External Items Still Pending (Tracked in `/LEFT/REMAINING.md`)
- Custom root domain cutover, HTTPS `301` redirects, and GSC Change of Address.
- Confirming live Supabase env vars in all runtimes, running migration 4 (`20261229000004_fix_rls_recursion.sql`), and running a live two-account Realtime test.
- Outbound email provider (e.g., Resend) + scheduled cron for sending double opt-in and DST alert emails.
- Registering Discord/Slack app endpoints and adding `DISCORD_PUBLIC_KEY` / `SLACK_SIGNING_SECRET` to production hosting secrets.
- Browser extension store icons and Chrome Web Store / Firefox Add-ons submission.
- Product Hunt / Show HN / directory submissions, WebP image conversion, Playwright E2E CI, i18n rollout, and Stripe Pro/Team tier (after traffic triggers).

## 7. Security Safeguards Verified
- All private keys (`SUPABASE_SECRET_KEY`, `DISCORD_PUBLIC_KEY`, `SLACK_SIGNING_SECRET`) stay strictly server-side with blank placeholders in `.env.example`.
- All public POST/DELETE endpoints validate input types, bounds, slugs, and timezones, and enforce per-IP rate limiting.
- Bot webhook routes verify cryptographic signatures on raw request bodies before processing commands.
- Browser extension builds all UI nodes safely via DOM APIs (`textContent` / `createElement`) and requests minimal permissions.
