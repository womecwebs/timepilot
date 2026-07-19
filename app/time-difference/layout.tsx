import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Time Difference Calculator',
  alternates: { canonical: '/time-difference' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
