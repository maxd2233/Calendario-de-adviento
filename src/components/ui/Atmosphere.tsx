import type { CSSProperties } from 'react';

const FLAKES = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 91.7 + n * 13.3) + 1) / 2);
  return {
    left: `${(r(1) * 100).toFixed(1)}%`,
    size: `${(2 + r(2) * 5).toFixed(1)}px`,
    dur: `${(9 + r(3) * 12).toFixed(1)}s`,
    delay: `${(-r(4) * 20).toFixed(1)}s`,
    drift: `${((r(5) - 0.5) * 60).toFixed(0)}px`,
    op: (0.35 + r(6) * 0.55).toFixed(2),
  };
});

export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span key={i} style={{ '--l': f.left, '--s': f.size, '--d': f.dur, '--dl': f.delay, '--dx': f.drift, '--o': f.op } as CSSProperties} />
      ))}
    </div>
  );
}

export function Lights() {
  return (
    <div className="lights" aria-hidden="true">
      <svg className="lights-wire" viewBox="0 0 400 40" preserveAspectRatio="none">
        <path d="M-10 6 Q 50 38 100 12 T 200 12 T 300 12 T 410 8" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="2" />
      </svg>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`bulb bulb-${i % 4}`} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}
