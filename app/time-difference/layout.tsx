import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Time Difference Calculator',
  description:
    'Compare the exact time difference between any two cities worldwide with live UTC offsets, DST awareness, and overlapping business hours.',
  alternates: { canonical: '/time-difference' },
  openGraph: {
    title: 'Time Difference Calculator | TimePilot',
    description:
      'Compare exact time differences between any two cities with live UTC offsets and business-hour overlap.',
    type: 'website',
    url: '/time-difference',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Time Difference Calculator | TimePilot',
    description:
      'Compare exact time differences between any two cities with live UTC offsets and business-hour overlap.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
