import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Affiliate Disclosure',
  alternates: { canonical: '/affiliate-disclosure' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
