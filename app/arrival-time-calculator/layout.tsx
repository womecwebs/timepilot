import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Arrival Time Calculator',
  description:
    'Calculate exact local flight arrival times across time zones and calendar days, using date-aware IANA DST rules for any departure and arrival city.',
  alternates: { canonical: '/arrival-time-calculator' },
  openGraph: {
    title: 'Arrival Time Calculator | TimePilot',
    description:
      'Calculate exact local flight arrival times across time zones and calendar days with DST accuracy.',
    type: 'website',
    url: '/arrival-time-calculator',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arrival Time Calculator | TimePilot',
    description:
      'Calculate exact local flight arrival times across time zones and calendar days with DST accuracy.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
