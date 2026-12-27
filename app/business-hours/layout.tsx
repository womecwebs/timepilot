import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Global Business Hours',
  description:
    'Check live local office status and typical business hours in 58 major cities worldwide so you know when teams are open before you call.',
  alternates: { canonical: '/business-hours' },
  openGraph: {
    title: 'Global Business Hours | TimePilot',
    description:
      'Check live local office status and typical business hours in 58 major cities worldwide.',
    type: 'website',
    url: '/business-hours',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Global Business Hours | TimePilot',
    description:
      'Check live local office status and typical business hours in 58 major cities worldwide.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
