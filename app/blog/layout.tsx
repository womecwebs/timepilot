import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Time Zone and Travel Guides',
  alternates: { canonical: '/blog' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
