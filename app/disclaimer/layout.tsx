import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer',
  alternates: { canonical: '/disclaimer' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
