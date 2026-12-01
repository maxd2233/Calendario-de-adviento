import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioAsset, MediaAsset } from '../../domain/types';

export interface SongPlayerProps { title: string; artist?: string; album?: string; audio?: AudioAsset; coverImage?: MediaAsset }

function fmt(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function SongPlayer({ title, artist, album, audio, coverImage }: SongPlayerProps) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  const toggle = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setFailed(true));
    else a.pause();
  }, []);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    return () => { a.pause(); };
  }, []);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist: artist ?? '',
      album: album ?? '',
      artwork: coverImage ? [{ src: new URL(coverImage.src, window.location.origin).href, sizes: '720x720' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => { ref.current?.play().catch(() => setFailed(true)); });
    navigator.mediaSession.setActionHandler('pause', () => { ref.current?.pause(); });
    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.metadata = null;
    };
  }, [title, artist, album, coverImage]);

  if (!audio) return null;
  const pct = duration > 0 ? (current / duration) * 100 : 0;

  return (
    <div className="song-player">
      <audio
        ref={ref}
        src={audio.src}
        preload="metadata"
        playsInline
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setCurrent(0); }}
        onError={() => setFailed(true)}
      />
      {failed ? (
        <p className="song-error" role="status">No se pudo cargar la canción.</p>
      ) : (
        <>
          <div className="song-progress">
            <input
              className="song-range"
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(current, duration || 0)}
              style={{ '--pct': `${pct}%` } as React.CSSProperties}
              aria-label="Avanzar en la canción"
              onChange={(e) => { const t = Number(e.target.value); setCurrent(t); if (ref.current) ref.current.currentTime = t; }}
            />
            <div className="song-times"><span>{fmt(current)}</span><span>−{fmt(duration - current)}</span></div>
          </div>
          <button type="button" className={`song-play ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproducir'}>
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.4" /><rect x="13.8" y="5" width="4.2" height="14" rx="1.4" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 001.5.86l11-6.8a1 1 0 000-1.72l-11-6.8A1 1 0 008 5.2z" /></svg>
            )}
          </button>
        </>
      )}
    </div>
  );
}
