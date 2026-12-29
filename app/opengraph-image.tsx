import { ImageResponse } from 'next/server';

export const runtime = 'edge';
export const alt = 'TimePilot — Global Time Zone & Team Scheduling Cockpit';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          padding: '64px 72px',
          color: '#ffffff',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 24,
            color: '#a3a3a3',
          }}
        >
          <span style={{ color: '#ffffff', fontWeight: 700, letterSpacing: '-0.02em' }}>
            TimePilot
          </span>
          <span style={{ fontSize: 18 }}>IANA Timezone Engine</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
              maxWidth: 960,
            }}
          >
            Know the time anywhere. Schedule fairly across every zone.
          </div>
          <div style={{ fontSize: 26, color: '#a3a3a3', maxWidth: 820 }}>
            World clocks, 24h time scrubber, async team polls, DST radar, creator drops, and flight arrival math.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 40,
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 28,
            fontSize: 20,
            color: '#d4d4d4',
          }}
        >
          <span>NYC · EST</span>
          <span>LON · GMT</span>
          <span>DXB · GST</span>
          <span>TYO · JST</span>
          <span>SYD · AEDT</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
