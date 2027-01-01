import { createHmac, timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { executeTimepilotBotCommand } from '@/lib/bot-commands';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 64_000;
const MAX_CLOCK_SKEW_SECONDS = 300; // ±5 minutes replay window

function verifySlackSignature(
  signingSecret: string,
  timestampHeader: string,
  signatureHeader: string,
  rawBody: string
): boolean {
  const ts = Number(timestampHeader);
  if (!Number.isInteger(ts) || !signatureHeader.startsWith('v0=')) {
    return false;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - ts) > MAX_CLOCK_SKEW_SECONDS) {
    return false;
  }

  const baseString = `v0:${timestampHeader}:${rawBody}`;
  const computed = `v0=${createHmac('sha256', signingSecret).update(baseString).digest('hex')}`;

  const expectedBuf = Buffer.from(computed, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, receivedBuf);
}

export async function POST(req: NextRequest) {
  const ip = getRequestIp(req.headers);
  const rate = checkRateLimit(`slack-bot:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests.' },
      { status: 429, headers: { 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const signingSecret = process.env.SLACK_SIGNING_SECRET?.trim() || '';
  if (!signingSecret) {
    return NextResponse.json(
      { error: 'Slack integration is not configured on this server yet.' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large.' }, { status: 413 });
  }

  const timestamp = req.headers.get('x-slack-request-timestamp')?.trim() || '';
  const signature = req.headers.get('x-slack-signature')?.trim() || '';

  if (!verifySlackSignature(signingSecret, timestamp, signature, rawBody)) {
    return NextResponse.json({ error: 'Invalid request signature.' }, { status: 401 });
  }

  const params = new URLSearchParams(rawBody);
  const text = params.get('text') || 'help';
  const result = executeTimepilotBotCommand(text);

  const bodyLines = result.lines.join('\n');
  const blocks: Array<Record<string, unknown>> = [
    {
      type: 'header',
      text: { type: 'plain_text', text: result.title.slice(0, 150) },
    },
    {
      type: 'section',
      text: { type: 'mrkdwn', text: bodyLines.slice(0, 2900) },
    },
  ];

  if (result.link) {
    blocks.push({
      type: 'context',
      elements: [
        { type: 'mrkdwn', text: `<${result.link}|Open in TimePilot>` },
      ],
    });
  }

  return NextResponse.json({
    response_type: result.ok ? 'in_channel' : 'ephemeral',
    text: `${result.title}\n${bodyLines}`,
    blocks,
  });
}
