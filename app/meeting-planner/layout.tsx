import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Meeting Planner',
  alternates: { canonical: '/meeting-planner' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
