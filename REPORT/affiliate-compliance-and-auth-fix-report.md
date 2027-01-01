# Affiliate Compliance Audit, Auth Fix & Runtime Env Check

**Date:** January 1, 2027

---

## 1. Why You Still Saw `"· Expedia · Ad"` on Affiliate Cards

We searched the entire repository (`app/`, `components/`, `lib/`):
- **Zero** rendered `"Expedia"`, `"Kiwi.com"`, `"Viator"`, `"Villiers"`, `"Amazon"`, or `"· Ad"` strings exist in `components/ad-units.tsx`, `components/affiliate-cards.tsx`, `components/travel-popup.tsx`, or any rendered field of `lib/affiliate-links.ts`.
- All 9 offers in `lib/affiliate-links.ts` already have `partnerName: ''`.
- Only `app/affiliate-disclosure/page.tsx` lists the partner names (legally required on a disclosure page), and `lib/affiliate-links.ts` holds internal object keys/names (`affiliateLinks.*.name`) that are **never rendered** in the UI.
- **Why it still appeared in your browser:** Your live Netlify deployment (or browser cache) is showing an **older build** from before the Phase 7/8 banner cleanups. Once you redeploy the latest code to Netlify and hard-refresh (`Ctrl+Shift+R`), those labels disappear completely.

*(Note: This also explains why Google Search Console still shows `Excluded by 'noindex' tag: 1` instead of `170+`.)*

---

## 2. Honest Affiliate Program Compliance Audit

You asked directly if your current affiliate cards are safe and compliant without violating program rules. Here is the **honest, exact verdict**:

| Program / Rule | Status | Verdict & Exact Requirement |
| --- | --- | --- |
| **Amazon Associates — Exact verbatim statement** | **Fixed today** | Amazon strictly requires the exact sentence **`"As an Amazon Associate I earn from qualifying purchases."`** prominently on your site. It was previously **missing** from both `/affiliate-disclosure` and the footer disclaimer bar. **Added to both today.** |
| **Amazon Associates — `amzn.to` short link** | **Safe** | Official SiteStripe-generated `amzn.to` links (`https://amzn.to/4yeygfA`) are allowed. Never cloak Amazon links with third-party shorteners (bit.ly, etc.). |
| **Amazon Associates — Images & Pricing** | **Safe** | Your cards use custom editorial photos (not scraped Amazon product images) and do **not** display hardcoded Amazon prices or star ratings, which avoids Amazon's stale-price violation rule. |
| **Amazon Associates & FTC — Inline / Near-Link Disclosure** | **Moderate Risk (Needs Your Choice)** | **Honest warning:** Both the **FTC Endorsement Guides** and **Amazon Associates** expect a clear disclosure *close to* affiliate links — not *only* hidden at the bottom of the page. Right now, your footer disclaimer bar (`AffiliateDisclaimerBar`) helps site-wide and is clean, **but** removing every label next to cards leaves a small compliance risk on pages where users click a card before scrolling to the footer. See options below. |
| **Expedia / Viator / Villiers / Kiwi — Link attributes** | **Safe** | All affiliate outbound links properly use `rel="noopener sponsored nofollow"` and `target="_blank"`. |
| **Expedia / Viator / Villiers / Kiwi — Trademarks** | **Safe** | No brand impersonation, no modified logos, no trademark misuse in page titles or ads. |
| **`/affiliate-disclosure` page typo** | **Fixed today** | Fixed `"You are never required use affiliate links"` → `"You are never required to use affiliate links"`. |
| **Dynamic `Last updated` date** | **Fixed today** | Replaced `new Date()` with static `January 2027` so crawlers don't see fake daily updates. |

### Bottom Line: Are You 100% Safe?
- **Mostly safe, with one honest caveat:** Your link attributes (`rel="noopener sponsored nofollow"`), custom images, absence of hardcoded prices, and updated `/affiliate-disclosure` + footer disclaimer bar are strong.
- **The one remaining risk:** Removing `"Ad"`/`"Partner"` badges inside every card matches your design preference, **but** FTC rules & Amazon Associates prefer a quiet disclosure *near* the affiliate link block (not only in the footer). Note that `"Ad"` / `"Sponsored"` / `"Paid link"` actually does **not** violate Expedia, Viator, Kiwi, or Amazon rules — in fact, **they require disclosure**!
- **Safe compromise (optional):** If you ever want maximum legal protection while keeping cards clean, add one plain, tiny text caption directly beneath a banner/grid such as `Commissioned links` or `(paid link)` — no pill, no `"AD"` badge, no brand name.

---

## 3. Sign-Up / Sign-In Fix & Magic Link Explanation

### What Was Changed in `/dashboard` Auth (`components/dashboard/dashboard-auth-gate.tsx`)
- **Removed the Magic Link tab, button, icon, and flow completely.**
- Default tab is now **`Sign In`**, with a clean 2-tab switcher: **`Sign In` | `Create Account`** (plus **`Forgot password?`** inside Sign In).
- Added **Confirm password** validation on Create Account (`minLength={8}`, exact match check).
- Added a **Show / Hide password** toggle (`Eye` / `EyeOff`).
- Improved `signUpWithPassword` in `lib/storage/supabase-adapter.ts` to validate email format and return accurate feedback for both:
  - Email confirmation **ON** → `"Account created. Check your inbox to confirm your email address."`
  - Email confirmation **OFF** → `"Account created. Opening your workspace..."`
- Fixed the "silently locked button" UX: submitting now gives a clear inline message if cloud authentication is unavailable on the current preview runtime (without exposing API keys or env var names inside the dashboard UI).

### How Magic Link Works (Plain English)
A **Magic Link** is passwordless login:
1. A user types only their email address (no password needed).
2. Supabase emails them a unique, one-time secure link that expires quickly.
3. Clicking the email link signs them straight into `/dashboard`.

It's helpful if people forget passwords or if you don't want to manage passwords, **but** it requires reliable email delivery (custom SMTP in production so emails don't land in spam or hit Supabase's low default hourly limit). Removing it in favor of **Email + Password** (plus optional Google OAuth and Forgot Password reset) is cleaner, faster to test, and avoids email-limit headaches.

---

## 4. Runtime API & Environment Variable Check (This Container Shell)

Checked for presence only (boolean — zero secret values read or logged):

| Environment Variable | Present in This Preview Container? |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **Not set** |
| `NEXT_PUBLIC_SUPABASE_URL` | **Not set** |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Not set** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Not set** |
| `SUPABASE_SECRET_KEY` | **Not set** |
| `SUPABASE_SERVICE_ROLE_KEY` | **Not set** |
| `DISCORD_PUBLIC_KEY` | **Not set** |
| `SLACK_SIGNING_SECRET` | **Not set** |

**Important:** That explains **why the Create Account button appeared locked in this preview window** (`disabled={submitting || !supabaseReady}`). Your AI Studio preview runtime does **not** inherit environment variables you saved inside Netlify or your local `.env.local` file. Test live sign-up on your deployed Netlify URL (with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` configured in **Netlify → Site configuration → Environment variables**), or add those env vars to this preview workspace as well if you want live auth inside the preview iframe.
