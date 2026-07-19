import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'World Weather Forecast', description: 'Check current weather and a 7-day forecast for major cities worldwide.', alternates: { canonical: '/weather' } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
