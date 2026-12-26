'use client';

import { Download, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const links = [
  ['Features', '#features'],
  ['Download', '#download'],
  ['FAQ', '#faq']
] as const;

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link href="/" className="brand" aria-label="ApexTunes home">
          <img src="/appicon-no-bg.png" alt="" />
          <span>ApexTunes</span>
        </Link>

        <nav className="desktop-nav" aria-label="Main">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>

        <Link href="#download" className="nav-download">
          <Download size={17} />
          <span>Get the app</span>
        </Link>

        <button
          type="button"
          className="menu-button"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          onClick={() => setOpen(value => !value)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile">
          {links.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
