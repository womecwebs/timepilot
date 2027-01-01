import { createHash, randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { cities } from '@/lib/timezone-data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_CITY_SLUGS = new Set<string>(cities.map((city) => city.citySlug));
const ALLOWED_LEAD_DAYS = new Set<number>([1, 3, 7, 14]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 4_096;

function getSupabaseServerConfig(): { url: string; secretKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();

  if (!url || !secretKey) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  } catch {
    return null;
  }

  return { url, secretKey };
}

function createHashedVerificationToken(): string {
  const rawToken = randomBytes(24).toString('hex');
  return createHash('sha256').update(rawToken).digest('hex');
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 5 || email.length > 254 || !EMAIL_REGEX.test(email)) return null;
  return email;
}

export async function POST(req: NextRequest) {
  const ip = getRequestIp(req.headers);
  const rate = checkRateLimit(`dst-alert:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Request body must be a JSON object.' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const email = normalizeEmail(payload.email);
  if (!email) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
  }

  if (!Array.isArray(payload.cityPair)) {
    return NextResponse.json({ error: 'cityPair must be an array of 2 to 6 city slugs.' }, { status: 400 });
  }

  const uniquePair = Array.from(
    new Set(
      payload.cityPair
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim().toLowerCase())
    )
  );

  if (uniquePair.length < 2 || uniquePair.length > 6) {
    return NextResponse.json(
      { error: 'Select between 2 and 6 distinct cities for DST alerts.' },
      { status: 400 }
    );
  }

  const invalidSlug = uniquePair.find((slug) => !VALID_CITY_SLUGS.has(slug));
  if (invalidSlug) {
    return NextResponse.json({ error: 'One or more selected cities are invalid.' }, { status: 400 });
  }

  const leadDays = payload.leadDays === undefined ? 7 : Number(payload.leadDays);
  if (!Number.isInteger(leadDays) || !ALLOWED_LEAD_DAYS.has(leadDays)) {
    return NextResponse.json(
      { error: 'leadDays must be one of 1, 3, 7, or 14.' },
      { status: 400 }
    );
  }

  const config = getSupabaseServerConfig();
  if (!config) {
    return NextResponse.json(
      { error: 'DST alert subscriptions are not configured on this server yet.' },
      { status: 503 }
    );
  }

  // Generate verification token hash strictly server-side (plaintext is never stored or returned)
  const _verificationHash = createHashedVerificationToken();
  void _verificationHash;

  try {
    const insertRes = await fetch(`${config.url}/rest/v1/dst_subscriptions`, {
      method: 'POST',
      headers: {
        apikey: config.secretKey,
        Authorization: `Bearer ${config.secretKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        email,
        city_pair: uniquePair,
        lead_days: leadDays,
        verified_at: null,
        unsubscribed_at: null,
      }),
      cache: 'no-store',
    });

    if (!insertRes.ok) {
      return NextResponse.json({ error: 'Failed to save DST alert subscription.' }, { status: 502 });
    }

    const rows = (await insertRes.json()) as Array<{
      id: string;
      city_pair: string[];
      lead_days: number;
      created_at: string;
    }>;

    const created = rows[0];
    return NextResponse.json(
      {
        subscription: {
          id: created?.id,
          cityPair: created?.city_pair ?? uniquePair,
          leadDays: created?.lead_days ?? leadDays,
          status: 'pending_verification',
          createdAt: created?.created_at,
        },
        message: 'Alert preference saved. Double opt-in confirmation will be sent once outbound email is connected.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected server error while saving DST alert.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const ip = getRequestIp(req.headers);
  const rate = checkRateLimit(`dst-alert-unsub:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const email = normalizeEmail((body as Record<string, unknown> | null)?.email);
  if (!email) {
    return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
  }

  const config = getSupabaseServerConfig();
  if (!config) {
    return NextResponse.json(
      { error: 'DST alert subscriptions are not configured on this server yet.' },
      { status: 503 }
    );
  }

  try {
    await fetch(
      `${config.url}/rest/v1/dst_subscriptions?email=eq.${encodeURIComponent(email)}&unsubscribed_at=is.null`,
      {
        method: 'PATCH',
        headers: {
          apikey: config.secretKey,
          Authorization: `Bearer ${config.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
        cache: 'no-store',
      }
    );

    // Uniform response avoids revealing whether a specific email is subscribed
    return NextResponse.json(
      { status: 'accepted', message: 'If that address had active DST alerts, it has been unsubscribed.' },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected server error while unsubscribing.' },
      { status: 500 }
    );
  }
}
