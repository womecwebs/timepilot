import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Global Time Planning Guides', description: 'Practical hubs for world clocks, time conversion, international meetings, and jet lag.', alternates: { canonical: '/guides' } };
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
