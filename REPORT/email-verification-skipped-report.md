# Email Verification Removed (Instant Signup Access)

**Date:** January 2, 2027

## What Changed in Code
- **`components/dashboard/dashboard-shell.tsx`**: Removed the in-dashboard **Verify your email address** banner.
- **`components/dashboard/dashboard-auth-gate.tsx`**: Removed the **Resend confirmation email** button and confirmation copy.
- **`lib/storage/supabase-adapter.ts`**: Updated `signUpWithPassword` to open `/dashboard` immediately whenever Supabase returns a session (`data.session`), and warn clearly if email confirmation is still left enabled inside Supabase.

## Required One-Click Toggle in Supabase (Must Do This)
Because Supabase decides whether to issue a session on signup:
1. Open **Supabase Dashboard → Authentication → Sign In / Providers → Email**.
2. Toggle **`Confirm email`** to **OFF**.
3. Click **Save**.

Once **Confirm email** is OFF in Supabase, every new user signs up and enters `/dashboard` immediately with zero email sent.

*(Note: Once you purchase a custom domain, re-enable custom SMTP + email verification and optionally re-add the banner — tracked in `/LEFT/REMAINING.md`.)*
