import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Jet Lag Calculator',
  alternates: { canonical: '/jet-lag-calculator' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
