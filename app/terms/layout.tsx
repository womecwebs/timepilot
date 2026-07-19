import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  alternates: { canonical: '/terms' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
