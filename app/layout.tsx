import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import CustomCursor from '@/components/CustomCursor';
import { Component as BackgroundSnippets } from '@/components/ui/background-snippets';

export const metadata: Metadata = {
  title: {
    default: 'ApexTunes — Free, Open-Source Android Music Player',
    template: '%s | ApexTunes'
  },
  description:
    'Download ApexTunes, a free open-source Android music player with offline playback, synced lyrics, radio-style listening, and no ads.',
  keywords: [
    'ApexTunes',
    'Android music player',
    'free music player app',
    'offline music player',
    'synced lyrics',
    'open source Android app',
    'ApexTunes APK'
  ],
  metadataBase: new URL('https://apextunes.eu.cc'),
  alternates: { canonical: '/' },
  applicationName: 'ApexTunes',
  category: 'Music',
  creator: 'ApexTunes',
  publisher: 'ApexTunes',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1
    }
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ApexTunes — Free, Open-Source Android Music Player',
    description:
      'Free open-source Android music player with offline playback, synced lyrics, radio-style listening, and no ads.',
    creator: '@mohsinapex',
    images: [{ url: '/social-preview.jpg', alt: 'ApexTunes — free, open-source Android music player' }]
  },
  openGraph: {
    title: 'ApexTunes — Free, Open-Source Android Music Player',
    description: 'Free Android music player with offline playback, synced lyrics, radio-style listening, and no ads.',
    type: 'website',
    siteName: 'ApexTunes',
    locale: 'en_US',
    url: 'https://apextunes.eu.cc/',
    images: [{
      url: '/social-preview.jpg',
      width: 1200,
      height: 630,
      alt: 'ApexTunes — free, open-source Android music player'
    }]
  },
  icons: {
    icon: '/appicon-no-bg.png',
    shortcut: '/appicon-no-bg.png',
    apple: '/appicon-no-bg.png'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main" className="skip-link">Skip to main content</a>
        <BackgroundSnippets />
        <CustomCursor />
        <div className="relative z-10">
          <Navbar />
          {children}
        </div>
      </body>
    </html>
  );
}
