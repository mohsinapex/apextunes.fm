'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

const screenshots = [
  { src: '/screenshots/home.jpeg', label: 'Home' },
  { src: '/screenshots/now-playing.jpeg', label: 'Now playing' },
  { src: '/screenshots/playlist.jpeg', label: 'Playlist' },
  { src: '/screenshots/lyrics.jpeg', label: 'Lyrics' },
  { src: '/screenshots/lyrics-punjabi.jpeg', label: 'Punjabi lyrics' },
  { src: '/screenshots/about.jpeg', label: 'About' }
];

export default function AppScreenshots() {
  const trackRef = useRef<HTMLDivElement>(null);

  const move = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('figure');
    track.scrollBy({ left: direction * ((card?.offsetWidth || 220) + 18), behavior: 'smooth' });
  };

  return (
    <div className="app-screenshots">
      <div className="gallery-controls">
        <button type="button" onClick={() => move(-1)} aria-label="Previous app screenshots">
          <ChevronLeft size={20} />
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next app screenshots">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="screenshot-gallery" ref={trackRef}>
        {screenshots.map(screen => (
          <figure key={screen.src}>
            <img src={screen.src} alt={`ApexTunes ${screen.label} screen`} />
            <figcaption>{screen.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
