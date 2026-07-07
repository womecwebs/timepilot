import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/providers';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { TravelPopup } from '@/components/travel-popup';
import { Toaster } from '@/components/ui/sonner';
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateWebApplicationSchema,
} from '@/lib/seo-config';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL('https://timepilots.netlify.app'),
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  title: {
    default: 'TimePilot - Global Time Zone & World Clock Platform',
    template: '%s | TimePilot',
  },
  description:
    'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, jet lag tools, and travel intelligence for global travelers and remote teams.',
  keywords: [
    'world clock',
    'time zone converter',
    'time difference calculator',
    'meeting planner',
    'jet lag calculator',
    'arrival time calculator',
    'travel planning',
    'remote work tools',
    'global time',
    'timezone',
  ],
  authors: [{ name: 'TimePilot' }],
  creator: 'TimePilot',
  publisher: 'TimePilot',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://timepilots.netlify.app',
    siteName: 'TimePilot',
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description:
      'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'TimePilot - Global Time Zone Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description:
      'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
    images: ['/og-image.png'],
    creator: '@timepilot',
  },
  manifest: '/manifest.json',
  alternates: {
    canonical: 'https://timepilots.netlify.app',
  },
  verification: {
    google: 'iMba3iNH_5vmxhCCOtq8EyrRUqMsPwOKYGRYRoJNIYU',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = generateOrganizationSchema();
  const websiteSchema = generateWebSiteSchema();
  const webAppSchema = generateWebApplicationSchema();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Analytics */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-L7KLXZ0RQK"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-L7KLXZ0RQK');
            `,
          }}
        />
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(webAppSchema),
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <TravelPopup />
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
