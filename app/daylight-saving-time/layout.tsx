import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daylight Saving Time Guide',
  alternates: { canonical: '/daylight-saving-time' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
