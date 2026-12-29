import type { Metadata } from 'next';
import { EmbedCountdownClient } from '@/components/embed-countdown-client';

export const metadata: Metadata = {
  title: 'Embeddable Countdown Widget',
  robots: { index: false, follow: true },
};

export default function EmbedCountdownPage({
  searchParams,
}: {
  searchParams: { title?: string; at?: string; platform?: string };
}) {
  const title = (searchParams.title || 'Global Launch Countdown').slice(0, 120);
  const parsedAt = Number(searchParams.at);
  const fallbackUnix = Math.floor(Date.UTC(2027, 0, 1, 18, 0, 0) / 1000);
  const eventUnix = Number.isFinite(parsedAt) && parsedAt > 1_000_000_000 ? parsedAt : fallbackUnix;
  const platform = (searchParams.platform || 'YouTube / Live Event').slice(0, 40);

  return <EmbedCountdownClient title={title} eventUnix={eventUnix} platform={platform} />;
}
