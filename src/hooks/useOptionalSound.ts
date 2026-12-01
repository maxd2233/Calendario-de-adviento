import { useCallback, useRef, useState } from 'react';

export function useOptionalSound(src?: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const hasSound = Boolean(src) && typeof Audio !== 'undefined';

  const getAudio = useCallback(() => {
    if (!src || typeof Audio === 'undefined') return null;
    if (!audioRef.current || audioRef.current.src !== new URL(src, window.location.href).href) {
      const a = new Audio(src);
      a.preload = 'none';
      a.loop = false;
      audioRef.current = a;
    }
    return audioRef.current;
  }, [src]);

  const toggle = useCallback(async () => {
    const a = getAudio();
    if (!a) return;
    if (enabled) {
      a.pause();
      a.currentTime = 0;
      setEnabled(false);
      return;
    }
    try {
      a.currentTime = 0;
      await a.play();
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  }, [enabled, getAudio]);

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    a.currentTime = 0;
    setEnabled(false);
  }, []);

  return { hasSound, enabled, toggle, stop };
}
