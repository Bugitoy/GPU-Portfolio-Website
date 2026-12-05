import type { Metadata } from 'next';
import { Barlow_Condensed, JetBrains_Mono, Poppins } from 'next/font/google';
import { SITE_URL } from '@/components/site';
import './globals.css';

// the CSS supplies its own generic fallbacks (sans-serif / monospace), as the original Google Fonts link did
const barlow = Barlow_Condensed({
  weight: ['500', '600'],
  subsets: ['latin'],
  variable: '--font-barlow',
  adjustFontFallback: false
});
const mono = JetBrains_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-mono',
  adjustFontFallback: false
});
const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
  adjustFontFallback: false
});

export const metadata: Metadata = {
  // the site's address: link previews, canonical links and the sitemap are built from it
  metadataBase: new URL(SITE_URL),
  title: 'Lefika Moalosi - GPU Teardown',
  description:
    'Lefika Moalosi, Electrical & Computer Engineering student at The Ohio State University. A portfolio told as a layer-by-layer teardown of an Nvidia 5090 GPU.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'Lefika Moalosi', url: '/' },
  // proves ownership to Google Search Console (public by design; removing it un-verifies the site)
  verification: { google: 'N68JGmhIhQQtTopEGMOGoxNc3Fguck1LWSEupdOXUsw' }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${mono.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
