import { Metadata } from 'next';
import { ArrowRight, Download, Github } from 'lucide-react';
import { getLatestRelease, getRepoStats, getDeveloperInfo } from '@/lib/github';
import DownloadButton from '@/components/DownloadButton';
import QrCode from '@/components/QrCode';
import CopyButton from '@/components/CopyButton';
import LyricDemo from '@/components/LyricDemo';
import AppScreenshots from '@/components/AppScreenshots';
import HeroPlayerPreview from '@/components/HeroPlayerPreview';

export const metadata: Metadata = {
  title: 'Free Android Music Player with Offline Music & Lyrics',
  description:
    'Get ApexTunes, a free open-source Android music player for offline listening, synced lyrics, and radio-style music with no ads.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Free Android Music Player with Offline Music & Lyrics | ApexTunes',
    description:
      'Get ApexTunes, a free open-source Android music player for offline listening, synced lyrics, and radio-style music with no ads.',
    url: 'https://apextunes.eu.cc/',
    images: [{
      url: '/social-preview.jpg',
      width: 1200,
      height: 630,
      alt: 'ApexTunes — free, open-source Android music player'
    }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Android Music Player with Offline Music & Lyrics | ApexTunes',
    description:
      'Get ApexTunes, a free open-source Android music player for offline listening, synced lyrics, and radio-style music with no ads.',
    images: [{ url: '/social-preview.jpg', alt: 'ApexTunes — free, open-source Android music player' }]
  }
};

const faqs = [
  { question: 'Is ApexTunes free?', answer: 'Yes. ApexTunes is free to download and use.' },
  { question: 'Does it contain ads?', answer: 'No. The player is designed for uninterrupted listening.' },
  { question: 'Does it require login?', answer: 'No account is required to use the app.' },
  { question: 'Is it open source?', answer: 'Yes. ApexTunes is available on GitHub under GPL-3.0.' },
  { question: 'Where can I report bugs?', answer: 'Open an issue on GitHub or email mohsinapexx@gmail.com.' }
];

export default async function HomePage() {
  const latestRelease = await getLatestRelease();
  const repoStats = await getRepoStats();
  const devInfo = await getDeveloperInfo();

  const stats = [
    { label: 'Downloads', value: latestRelease.totalDownloadCount.toLocaleString() },
    { label: 'GitHub stars', value: repoStats.stars.toLocaleString() },
    { label: 'Releases', value: repoStats.releaseCount?.toLocaleString() || '0' },
    { label: 'Contributors', value: repoStats.contributorCount?.toLocaleString() || '0' }
  ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'ApexTunes',
    applicationCategory: 'MusicApplication',
    operatingSystem: 'Android 8.0 or newer',
    description:
      'Free open-source Android music player with offline playback, synced lyrics, radio-style listening, and no ads.',
    url: 'https://apextunes.eu.cc/',
    downloadUrl: latestRelease.assetUrl,
    softwareVersion: latestRelease.version,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    publisher: {
      '@type': 'Organization',
      name: 'ApexTunes',
      url: 'https://apextunes.eu.cc/',
      sameAs: ['https://github.com/mohsinapex/ApexTunes']
    }
  };

  return (
    <main id="main" className="page-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-copy">
            <a className="release-note" href={latestRelease.releaseUrl} target="_blank" rel="noreferrer">
              <span>{latestRelease.version}</span>
              <b>Download the latest ApexTunes release</b>
            </a>
            <h1>Every song.<br /><em>No ads.</em></h1>
            <p className="hero-lede">
              ApexTunes brings music, synced lyrics, offline downloads, and radio-style listening together in one open-source Android player.
            </p>
            <div className="hero-actions">
              <DownloadButton assetUrl={latestRelease.assetUrl} releaseUrl={latestRelease.releaseUrl} className="button button-primary">
                <Download size={19} />
                <span>Download for Android</span>
                <small>{latestRelease.assetSize}</small>
              </DownloadButton>
              <a className="button button-secondary" href="https://github.com/mohsinapex/ApexTunes" target="_blank" rel="noreferrer">
                <Github size={19} />
                <span>Source on GitHub</span>
              </a>
            </div>
            <p className="requirements">Android 8.0 or newer · GPL-3.0 · <a href="https://github.com/mohsinapex/ApexTunes" target="_blank" rel="noreferrer">Source on GitHub</a></p>
          </div>

          <HeroPlayerPreview />
        </div>
      </section>

      <section id="features" className="lyrics-section">
        <LyricDemo />
        <div className="section-copy">
          <p className="eyebrow">Lyrics</p>
          <h2>Lyrics that keep time.</h2>
          <p>Follow timed lyrics while a track plays, jump to a line, and keep the words alongside the music.</p>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-heading">
          <p className="eyebrow">Inside ApexTunes</p>
          <h2>A player that feels at home.</h2>
          <p>Keep controls close, artwork prominent, and the listening experience out of the way.</p>
        </div>
        <AppScreenshots />
      </section>

      <section id="stats" className="stats-section">
        {stats.map(stat => (
          <div key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </section>

      <section id="download" className="download-section">
        <div className="download-copy">
          <p className="eyebrow">Latest release</p>
          <h2>ApexTunes {latestRelease.version}</h2>
          <p>Download the Android APK or read the release notes on GitHub.</p>
          <dl className="release-details">
            <div><dt>Package size</dt><dd>{latestRelease.assetSize}</dd></div>
            <div><dt>Requires</dt><dd>Android 8.0+</dd></div>
            <div><dt>Downloads</dt><dd>{latestRelease.downloadCount.toLocaleString()}</dd></div>
          </dl>
          <div className="release-actions">
            <DownloadButton assetUrl={latestRelease.assetUrl} releaseUrl={latestRelease.releaseUrl} className="button button-primary">
              <Download size={19} /><span>Get APK</span>
            </DownloadButton>
            <a className="button button-dark" href={latestRelease.releaseUrl} target="_blank" rel="noreferrer">Release notes</a>
          </div>
        </div>
        <div className="install-card">
          <p>Scan to install</p>
          <QrCode />
          <CopyButton text={latestRelease.assetUrl} label="Copy direct link" />
        </div>
      </section>

      <section className="developer-section">
        <img src={devInfo?.avatarUrl || '/dev-dp.jpeg'} alt={devInfo?.name || 'ApexTunes developer'} />
        <div>
          <p className="eyebrow">Developer</p>
          <h2>{devInfo?.name || 'Mohsin Raza'}</h2>
          <p>{devInfo?.bio || 'Developer of ApexTunes.'}</p>
        </div>
        <a href="https://github.com/mohsinapex" target="_blank" rel="noreferrer">View GitHub <ArrowRight size={16} /></a>
      </section>

      <section id="faq" className="faq-section">
        <div className="section-heading">
          <p className="eyebrow">FAQ</p>
          <h2>A few things to know.</h2>
        </div>
        <div className="faq-list">
          {faqs.map(faq => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <a className="brand footer-brand" href="/">
            <img src="/appicon-no-bg.png" alt="" />
            <span>ApexTunes</span>
          </a>
          <p>An open-source Android music player.</p>
        </div>
        <div>
          <strong>Product</strong>
          <a href="#features">Features</a>
          <a href="#download">Download</a>
          <a href={latestRelease.releaseUrl}>Releases</a>
        </div>
        <div>
          <strong>Connect</strong>
          <a href="https://github.com/mohsinapex" target="_blank" rel="noreferrer">GitHub</a>
          <a href="mailto:mohsinapexx@gmail.com">Email</a>
        </div>
        <p className="copyright">© 2026 Mohsin Raza · GPL-3.0</p>
      </footer>
    </main>
  );
}
