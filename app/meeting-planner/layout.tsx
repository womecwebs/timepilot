import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Meeting Planner',
  description:
    'Compare multiple cities side by side to find fair, sleep-friendly meeting windows across global time zones with DST-aware working-hour overlap.',
  alternates: { canonical: '/meeting-planner' },
  openGraph: {
    title: 'Meeting Planner | TimePilot',
    description:
      'Find fair, sleep-friendly meeting windows across global time zones with DST-aware overlap.',
    type: 'website',
    url: '/meeting-planner',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meeting Planner | TimePilot',
    description:
      'Find fair, sleep-friendly meeting windows across global time zones with DST-aware overlap.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
