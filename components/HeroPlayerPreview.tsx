'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { Heart, Pause, Play, SkipBack, SkipForward } from 'lucide-react';

const AUDIO_SOURCE = '/ABBA_-_Winner_take_it_all_(mp3.pm).mp3';
const FALLBACK_DURATION = 294.426;

function formatTime(value: number) {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const seconds = Math.floor(value);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function HeroPlayerPreview() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(FALLBACK_DURATION);
  const [isPlaying, setIsPlaying] = useState(false);
  const [liked, setLiked] = useState(false);
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  const seekTo = (time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, duration || time));
    setCurrentTime(audio.currentTime);
  };

  const syncDuration = (audio: HTMLAudioElement) => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDuration(audio.duration);
    }
  };

  return (
    <div className="hero-player-wrap">
      <div className="player-preview">
        <p className="player-source">Playing from Downloads</p>
        <img
          className="player-cover"
          src="/echoes-of-silence-cover.png"
          alt="Artwork provided for the player preview"
        />
        <div className="player-title-row">
          <div>
            <strong>The Winner Takes It All</strong>
            <span>ABBA</span>
          </div>
          <button
            type="button"
            className="player-like"
            aria-label={liked ? 'Remove from favourites' : 'Add to favourites'}
            aria-pressed={liked}
            onClick={() => setLiked(value => !value)}
          >
            <Heart size={21} fill={liked ? 'currentColor' : 'none'} />
          </button>
        </div>
        <input
          className="progress"
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(currentTime, duration || 1)}
          aria-label="Seek through The Winner Takes It All"
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          style={{ '--played': `${progress}%` } as CSSProperties}
          onChange={event => seekTo(Number(event.currentTarget.value))}
        />
        <div className="time-row"><span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span></div>
        <div className="player-controls">
          <button type="button" aria-label="Restart track" onClick={() => seekTo(0)}>
            <SkipBack fill="currentColor" />
          </button>
          <button
            type="button"
            className="pause"
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
            onClick={togglePlayback}
          >
            {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <button type="button" aria-label="Skip to end" onClick={() => seekTo(duration)}>
            <SkipForward fill="currentColor" />
          </button>
        </div>
      </div>
      <audio
        ref={audioRef}
        src={AUDIO_SOURCE}
        preload="metadata"
        onLoadedMetadata={event => syncDuration(event.currentTarget)}
        onDurationChange={event => syncDuration(event.currentTarget)}
        onTimeUpdate={event => {
          setCurrentTime(event.currentTarget.currentTime);
          syncDuration(event.currentTarget);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      <p className="player-caption">The player takes its colours from the cover.</p>
    </div>
  );
}
