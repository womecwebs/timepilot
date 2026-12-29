import './globals.css';
import type { Metadata } from 'next';
import Script from 'next/script';
import { ThemeProvider } from '@/components/providers';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { AffiliateDisclaimerBar } from '@/components/affiliate-rotating-banner';
import { TravelPopup } from '@/components/travel-popup';
import { PwaRegister } from '@/components/pwa-register';
import { CommandPalette } from '@/components/command-palette';
import { PublicOnly } from '@/components/public-only';
import { Toaster } from '@/components/ui/sonner';
import {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateWebApplicationSchema,
} from '@/lib/seo-config';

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
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TimePilot - Global Time Zone & World Clock Platform',
    description:
      'Know the time anywhere in the world. World clocks, time zone converters, meeting planners, and jet lag tools.',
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
        <Script async src="https://www.googletagmanager.com/gtag/js?id=G-L7KLXZ0RQK" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive"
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
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <div className="relative min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <PublicOnly>
              <AffiliateDisclaimerBar />
              <Footer />
            </PublicOnly>
          </div>
          <TravelPopup />
          <CommandPalette />
          <PwaRegister />
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
