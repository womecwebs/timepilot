import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Team Time Zone Planner',
  alternates: { canonical: '/team-timezone-planner' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
