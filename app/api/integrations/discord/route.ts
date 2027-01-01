import { createPublicKey, verify } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getRequestIp } from '@/lib/api-rate-limit';
import { executeTimepilotBotCommand } from '@/lib/bot-commands';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 64_000;
const HEX_64_REGEX = /^[0-9a-f]{64}$/i;
const HEX_128_REGEX = /^[0-9a-f]{128}$/i;
const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

function verifyDiscordSignature(
  publicKeyHex: string,
  signatureHex: string,
  timestamp: string,
  rawBody: string
): boolean {
  if (!HEX_64_REGEX.test(publicKeyHex) || !HEX_128_REGEX.test(signatureHex) || !timestamp) {
    return false;
  }

  try {
    const rawKey = Buffer.from(publicKeyHex, 'hex');
    const spkiDer = Buffer.concat([ED25519_SPKI_PREFIX, rawKey]);
    const keyObject = createPublicKey({ key: spkiDer, format: 'der', type: 'spki' });
    const message = Buffer.from(`${timestamp}${rawBody}`, 'utf8');
    const signature = Buffer.from(signatureHex, 'hex');
    return verify(null, message, keyObject, signature);
  } catch {
    return false;
  }
}

interface DiscordOption {
  name?: string;
  type?: number;
  value?: string | number | boolean;
  options?: DiscordOption[];
}

function extractCommandText(data: { name?: string; options?: DiscordOption[] } | undefined): string {
  const options = Array.isArray(data?.options) ? data!.options! : [];
  if (options.length === 0) return 'help';

  const first = options[0];
  // Discord subcommand (type 1): /timepilot convert query:"..."
  if (first.type === 1 && first.name) {
    const nested = Array.isArray(first.options) ? first.options : [];
    const args = nested
      .map((opt) => (typeof opt.value === 'string' || typeof opt.value === 'number' ? String(opt.value) : ''))
      .filter(Boolean)
      .join(' ');
    return `${first.name} ${args}`.trim();
  }

  // Flat options: /timepilot query:"3pm EST to Tokyo"
  const flat = options
    .map((opt) => (typeof opt.value === 'string' || typeof opt.value === 'number' ? String(opt.value) : ''))
    .filter(Boolean)
    .join(' ');
  return flat || 'help';
}

export async function POST(req: NextRequest) {
  const ip = getRequestIp(req.headers);
  const rate = checkRateLimit(`discord-bot:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests.' },
      { status: 429, headers: { 'Retry-After': String(rate.resetSeconds) } }
    );
  }

  const publicKey = process.env.DISCORD_PUBLIC_KEY?.trim() || '';
  if (!publicKey) {
    return NextResponse.json(
      { error: 'Discord integration is not configured on this server yet.' },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Payload too large.' }, { status: 413 });
  }

  const signature = req.headers.get('x-signature-ed25519')?.trim() || '';
  const timestamp = req.headers.get('x-signature-timestamp')?.trim() || '';

  if (!verifyDiscordSignature(publicKey, signature, timestamp, rawBody)) {
    return NextResponse.json({ error: 'Invalid request signature.' }, { status: 401 });
  }

  let payload: { type?: number; data?: { name?: string; options?: DiscordOption[] } };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  // Discord PING verification handshake
  if (payload.type === 1) {
    return NextResponse.json({ type: 1 });
  }

  // Discord APPLICATION_COMMAND
  if (payload.type === 2) {
    const commandText = extractCommandText(payload.data);
    const result = executeTimepilotBotCommand(commandText);
    const description = [
      ...result.lines,
      result.link ? `\nOpen live tool: ${result.link}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return NextResponse.json({
      type: 4,
      data: {
        flags: result.ok ? 0 : 64, // Ephemeral on usage/error replies
        embeds: [
          {
            title: result.title,
            description: description.slice(0, 4000),
            color: 0x171717,
            footer: { text: 'TimePilot' },
          },
        ],
      },
    });
  }

  return NextResponse.json({ error: 'Unsupported Discord interaction type.' }, { status: 400 });
}
