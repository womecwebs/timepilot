import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type VoteChoice = 'yes' | 'maybe' | 'no';

const ALLOWED_CHOICES = new Set<string>(['yes', 'maybe', 'no']);
const SLUG_REGEX = /^[a-z0-9-]{4,64}$/i;
const MAX_BODY_BYTES = 16_384;

function isValidIanaTimezone(value: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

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

export async function POST(req: NextRequest) {
  const ip = getRequestIp(req.headers);
  const rate = checkRateLimit(`poll-vote:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request payload too large.' }, { status: 413 });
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
  const slug = typeof payload.slug === 'string' ? payload.slug.trim() : '';
  const voterName = typeof payload.voterName === 'string' ? payload.voterName.trim() : '';
  const voterTimezone =
    typeof payload.voterTimezone === 'string' && payload.voterTimezone.trim()
      ? payload.voterTimezone.trim()
      : 'UTC';
  const rawChoices = payload.choices;

  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json({ error: 'Invalid poll slug.' }, { status: 400 });
  }
  if (voterName.length < 1 || voterName.length > 100) {
    return NextResponse.json(
      { error: 'Voter name must be between 1 and 100 characters.' },
      { status: 400 }
    );
  }
  if (voterTimezone.length > 64 || !isValidIanaTimezone(voterTimezone)) {
    return NextResponse.json({ error: 'Invalid IANA timezone identifier.' }, { status: 400 });
  }
  if (!rawChoices || typeof rawChoices !== 'object' || Array.isArray(rawChoices)) {
    return NextResponse.json({ error: 'Choices must be an object mapping slot ISO strings to yes, maybe, or no.' }, { status: 400 });
  }

  const rawEntries = Object.entries(rawChoices as Record<string, unknown>);
  if (rawEntries.length === 0 || rawEntries.length > 50) {
    return NextResponse.json({ error: 'Provide between 1 and 50 slot responses.' }, { status: 400 });
  }

  for (const [, value] of rawEntries) {
    if (typeof value !== 'string' || !ALLOWED_CHOICES.has(value)) {
      return NextResponse.json(
        { error: 'Each vote choice must be "yes", "maybe", or "no".' },
        { status: 400 }
      );
    }
  }

  const config = getSupabaseServerConfig();
  if (!config) {
    return NextResponse.json(
      {
        error: 'Central poll storage is not configured on this server yet.',
      },
      { status: 503 }
    );
  }

  const headers = {
    apikey: config.secretKey,
    Authorization: `Bearer ${config.secretKey}`,
    'Content-Type': 'application/json',
  };

  try {
    const pollRes = await fetch(
      `${config.url}/rest/v1/meeting_polls?select=id,status,candidate_slots,expires_at&slug=eq.${encodeURIComponent(slug)}&limit=1`,
      { method: 'GET', headers, cache: 'no-store' }
    );

    if (!pollRes.ok) {
      return NextResponse.json({ error: 'Unable to look up poll.' }, { status: 502 });
    }

    const polls = (await pollRes.json()) as Array<{
      id: string;
      status: string;
      candidate_slots: unknown;
      expires_at: string;
    }>;

    const poll = polls[0];
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found.' }, { status: 404 });
    }
    if (poll.status !== 'open') {
      return NextResponse.json({ error: 'This poll is no longer accepting votes.' }, { status: 409 });
    }
    if (poll.expires_at && new Date(poll.expires_at).getTime() <= Date.now()) {
      return NextResponse.json({ error: 'This poll has expired.' }, { status: 410 });
    }

    const allowedSlots = new Set<string>(
      Array.isArray(poll.candidate_slots)
        ? poll.candidate_slots.filter((slot): slot is string => typeof slot === 'string')
        : []
    );

    const sanitizedChoices: Record<string, VoteChoice> = {};
    for (const [slotKey, value] of rawEntries) {
      if (allowedSlots.has(slotKey)) {
        sanitizedChoices[slotKey] = value as VoteChoice;
      }
    }

    if (Object.keys(sanitizedChoices).length === 0) {
      return NextResponse.json(
        { error: 'No submitted choices matched this poll’s candidate slots.' },
        { status: 400 }
      );
    }

    const insertRes = await fetch(`${config.url}/rest/v1/poll_votes`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        poll_id: poll.id,
        voter_name: voterName,
        voter_timezone: voterTimezone,
        choices: sanitizedChoices,
      }),
      cache: 'no-store',
    });

    if (!insertRes.ok) {
      return NextResponse.json({ error: 'Failed to record vote.' }, { status: 502 });
    }

    const createdRows = (await insertRes.json()) as Array<{
      id: string;
      poll_id: string;
      voter_name: string;
      voter_timezone: string;
      choices: Record<string, VoteChoice>;
      created_at: string;
    }>;

    const row = createdRows[0];
    return NextResponse.json(
      {
        vote: {
          id: row?.id,
          pollId: row?.poll_id,
          voterName: row?.voter_name,
          voterTimezone: row?.voter_timezone,
          choices: row?.choices,
          createdAt: row?.created_at,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unexpected server error while saving vote.' }, { status: 500 });
  }
}
