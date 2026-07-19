import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Corrections and Data Feedback', description: 'Report a timezone, city, weather, or editorial error to TimePilot.', alternates: { canonical: '/corrections' } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
