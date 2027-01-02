# TimePilot Supabase Email Branding, Instant Dashboard Access & Google OAuth Setup Guide

**Date:** January 2, 2027  
**Site:** `https://timepilots.netlify.app`

---

## 1. What We Updated in Code Today

1. **In-dashboard Email Verification Banner (`components/dashboard/dashboard-shell.tsx`):**
   - Tracks real Supabase verification status (`email_confirmed_at`) in `DashboardProvider`.
   - Any signed-in user whose email is not yet confirmed sees a clean banner at the top of `/dashboard` with:
     - **`Resend email`** — sends a fresh confirmation email (`supabase.auth.resend`).
     - **`I've verified`** — refreshes the active Supabase session immediately and dismisses the banner once verified.
2. **Resend Button on Signup Screen (`components/dashboard/dashboard-auth-gate.tsx`):**
   - If email confirmation blocks instant login (`session === null`), users see a **`Didn't get it? Resend confirmation email`** button right beneath the success notice.
3. **Zero fake auth bypass:**
   - We do **not** bypass Row-Level Security (RLS) with a fake session when Supabase returns no session. Instant dashboard entry requires toggling one setting in Supabase (Step 2 below).

---

## 2. How to Let New Users Enter `/dashboard` Immediately on Sign-Up

1. Open **Supabase Dashboard → Authentication → Sign In / Providers → Email**.
2. Toggle **`Confirm email`** to **OFF**.
3. Click **Save**.

**What happens now:**
- New users get a real authenticated Supabase session immediately on signup and enter `/dashboard` right away.
- Our new **Verify your email address** banner shows at the top of `/dashboard` until they confirm.
- *Important trade-off:* With **Confirm email OFF**, a user could type someone else's email address to open an account (still protected from accessing existing accounts). When your site grows publicly and gets bot signups, consider turning **Confirm email back ON** once Custom SMTP (Step 4) is active.

---

## 3. Why You Didn't See the Verification Email in Gmail

Supabase's built-in default mailer has **3 common gotchas**:
1. **Spam / Promotions / Updates tab:** Emails from `noreply@mail.app.supabase.io` frequently get filtered by Gmail.
2. **Very low hourly rate limit:** Built-in Supabase email only allows **~2 emails per hour** across your entire project. Testing twice in a row silently throttles later emails.
3. **Already-existing email:** If `joshaffilly@gmail.com` was already registered in **Authentication → Users**, Supabase intentionally returns success without sending a second email (anti-enumeration protection). Delete the test user in **Authentication → Users** before re-testing.

---

## 4. How to Replace "Supabase Auth" Email Title & Sender With "TimePilot"

### Part A — Change the Email Subject & Body Template (Free, 2 minutes)
1. Open **Supabase Dashboard → Authentication → Emails → Templates**.
2. Click **Confirm signup**:
   - **Subject:** `Verify your TimePilot account`
   - **Body (paste this clean HTML):**
```html
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0a0a0a; color: #f5f5f5;">
  <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #ffffff;">TimePilot</h2>
  <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #d4d4d4;">
    Welcome to TimePilot. Confirm your email address to secure your workspace, saved team clocks, and password recovery.
  </p>
  <p style="margin: 24px 0;">
    <a href="{{ .ConfirmationURL }}" style="display: inline-block; padding: 12px 22px; background: #ffffff; color: #0a0a0a; font-size: 14px; font-weight: 600; text-decoration: none;">
      Verify Email Address
    </a>
  </p>
  <p style="margin: 0; font-size: 12px; color: #737373;">
    If you didn&apos;t create a TimePilot account, you can safely ignore this email.
  </p>
</div>
```
3. Click **Save**, then repeat for **Reset password** (Subject: `Reset your TimePilot password`).

### Part B — Change the "From" Sender Name (`Supabase Auth` → `TimePilot`) & Fix Gmail Delivery
1. Create a free account at **Resend** (`resend.com` — 3,000 free emails/month) or **Brevo**. *(For full branded deliverability like `noreply@yourdomain.com`, verify your custom domain DNS records in Resend.)*
2. Open **Supabase Dashboard → Authentication → SMTP Settings** (or Project Settings → Authentication → SMTP).
3. Turn **Enable Custom SMTP** to **ON**:
   - **Sender email:** `noreply@yourdomain.com` (verified domain in Resend)
   - **Sender name:** `TimePilot`
   - **Host:** `smtp.resend.com`
   - **Port:** `465`
   - **Username:** `resend`
   - **Password:** Your Resend API key
4. Click **Save** and test signup!

---

## 5. Google Sign-In Without "Supabase" Showing (Exact Honest Steps)

There are **TWO** places Google shows a name/URL on the consent screen:

### Step 1 — Show **"TimePilot"** + Your Logo as the Main App Name *(Free)*
1. Go to **Google Cloud Console** → create/select a project → **Google Auth Platform → Branding** *(or **APIs & Services → OAuth consent screen**)*.
2. Set:
   - **App name:** `TimePilot`
   - **User support email:** `joshaffilly@gmail.com`
   - **App logo:** Upload your TimePilot icon (PNG)
   - **Application home page:** `https://timepilots.netlify.app`
   - **Application privacy policy link:** `https://timepilots.netlify.app/privacy-policy`
   - **Application terms of service link:** `https://timepilots.netlify.app/terms`
   - **Authorized domains:** add `timepilots.netlify.app` and `supabase.co`
   - **Developer contact email:** `joshaffilly@gmail.com`
3. Under **Audience / Publishing status**, click **Publish App** (moving from *Testing* to *In production*) and submit for basic **Brand Verification** so Google displays **`TimePilot`** cleanly without warnings.

### Step 2 — Create the OAuth Client ID & Connect to Supabase
1. In **Google Cloud Console → Google Auth Platform → Clients → Create Client**:
   - **Application type:** `Web application`
   - **Name:** `TimePilot Web`
   - **Authorized JavaScript origins:** `https://timepilots.netlify.app`
   - **Authorized redirect URIs:** copy the exact **Callback URL** shown inside **Supabase → Authentication → Sign In / Providers → Google** (looks like `https://<your-project-ref>.supabase.co/auth/v1/callback`).
2. Copy the **Client ID** and **Client Secret** from Google.
3. Paste them into **Supabase → Authentication → Sign In / Providers → Google**, toggle **Enabled = ON**, and click **Save**.
4. Confirm **Supabase → Authentication → URL Configuration**:
   - **Site URL:** `https://timepilots.netlify.app`
   - **Redirect URLs:** `https://timepilots.netlify.app/dashboard`

### Step 3 — Honest Note About the Small `"to continue to <ref>.supabase.co"` Line
- Google **always** shows the domain of the OAuth **Authorized redirect URI** underneath `"Sign in with Google"`.
- Completing Step 1 changes the main branding to **`TimePilot`**, **but** the small subtitle URL stays `<project-ref>.supabase.co` **unless** you add a **custom domain** (e.g. `timepilot.app`) and enable **Supabase Custom Domains** (paid add-on on Supabase Pro, ~$10/mo), which changes your callback URL to:
  `https://auth.timepilot.app/auth/v1/callback`
- Once you buy your custom domain next month, switching to `auth.<yourdomain>` removes `supabase.co` completely from Google Sign-In.
