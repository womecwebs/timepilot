import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Time and Weather Data Methodology', description: 'How TimePilot calculates timezone, daylight-saving, meeting, and weather information.', alternates: { canonical: '/methodology' } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
