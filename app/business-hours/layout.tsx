import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Global Business Hours',
  alternates: { canonical: '/business-hours' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
