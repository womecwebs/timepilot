import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'World Clock',
  alternates: { canonical: '/clock' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
