import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with TimePilot for timezone corrections, feature suggestions, partnership inquiries, or general feedback.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Us | TimePilot',
    description:
      'Get in touch with TimePilot for timezone corrections, feature suggestions, or feedback.',
    type: 'website',
    url: '/contact',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | TimePilot',
    description:
      'Get in touch with TimePilot for timezone corrections, feature suggestions, or feedback.',
  },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
