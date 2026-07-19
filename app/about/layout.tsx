import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About TimePilot',
  alternates: { canonical: '/about' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
