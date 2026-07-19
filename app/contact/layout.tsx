import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact TimePilot',
  alternates: { canonical: '/contact' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
