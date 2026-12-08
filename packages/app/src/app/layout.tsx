import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin', 'arabic'],
  display: 'swap',
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: {
    default: 'STAYROMAX — Premium Mattresses & Bedding',
    template: '%s | STAYROMAX',
  },
  description: 'Factory-direct premium mattresses with 100-night trial. Technical transparency, certified materials, Saudi Arabia delivery.',
  keywords: ['mattress', 'bedding', 'sleep', 'premium', 'factory direct', 'Saudi Arabia'],
  authors: [{ name: 'STAYROMAX' }],
  creator: 'STAYROMAX',
  publisher: 'STAYROMAX',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://stayromax.com',
    siteName: 'STAYROMAX',
    title: 'STAYROMAX — Premium Mattresses & Bedding',
    description: 'Factory-direct premium mattresses with 100-night trial.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'STAYROMAX Premium Mattress',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'STAYROMAX — Premium Mattresses & Bedding',
    description: 'Factory-direct premium mattresses with 100-night trial.',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export const viewport: Viewport = {
  themeColor: '#1A1A1A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.adobe.com" />
        <link rel="dns-prefetch" href="https://cdn.stayromax.com" />
      </head>
      <body className="font-body text-charcoal bg-white min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 btn-primary"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}