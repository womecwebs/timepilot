import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Jet Lag Calculator',
  description:
    'Estimate jet lag severity and recovery days for any flight route, with direction-aware sunlight, sleep, and hydration recommendations.',
  alternates: { canonical: '/jet-lag-calculator' },
  openGraph: {
    title: 'Jet Lag Calculator | TimePilot',
    description:
      'Estimate jet lag severity and recovery days with direction-aware sunlight and sleep tips.',
    type: 'website',
    url: '/jet-lag-calculator',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jet Lag Calculator | TimePilot',
    description:
      'Estimate jet lag severity and recovery days with direction-aware sunlight and sleep tips.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
