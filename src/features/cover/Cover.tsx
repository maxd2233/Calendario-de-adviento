import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { Snow, Lights } from '../../components/ui/Atmosphere';
import '../../styles/cover.css';

const HEART_DOTS = Array.from({ length: 54 }, (_, i) => {
  const t = (i / 54) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3;
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
  return { x: 110 + x * 5.9, y: 98 + y * 5.9, i };
});
const HEART_PATH = HEART_DOTS.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + 'Z';

function HeartOfLights() {
  return (
    <div className="heart-wrap">
      <svg className="heart-svg" viewBox="0 0 220 200" role="img" aria-label="Corazón de luces" fill="none">
        <defs>
          <radialGradient id="heart-fill" cx="50%" cy="45%" r="60%">
            <stop stopColor="#ff6a84" stopOpacity=".38" /><stop offset="1" stopColor="#ff6a84" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={HEART_PATH} fill="url(#heart-fill)" />
        <path d={HEART_PATH} stroke="#ffb3c0" strokeOpacity=".35" strokeWidth="1" />
        {HEART_DOTS.map((p) => (
          <circle key={p.i} className={`hd hd-${p.i % 3}`} cx={p.x} cy={p.y} r={p.i % 3 === 0 ? 3.1 : 2.4} style={{ '--i': p.i } as CSSProperties} />
        ))}
      </svg>
      <div className="heart-names">
        <span className="hn-a">Maxi</span>
        <span className="hn-amp">&amp;</span>
        <span className="hn-b">Tristán</span>
      </div>
    </div>
  );
}

const FLOATERS = [8, 22, 38, 58, 74, 90];

export function Cover() {
  return (
    <main className="cover page">
      <div className="cover-atmosphere" aria-hidden="true">
        <span className="orb orb-a" /><span className="orb orb-b" /><span className="orb orb-c" />
      </div>
      <Snow />
      <Lights />
      <div className="floaters" aria-hidden="true">
        {FLOATERS.map((l, i) => <span key={l} style={{ '--l': `${l}%`, '--d': `${9 + (i % 3) * 3}s`, '--dl': `${-i * 2.3}s` } as CSSProperties}>♥</span>)}
      </div>

      <header className="cover-header">
        <p className="cover-kicker"><span>✦</span> Calendario de Adviento <span>✦</span></p>
        <h1 className="cover-title">
          <span className="cover-title-small">Cada día,</span>
          <span className="cover-title-big">un poquito<br />de nosotros</span>
        </h1>
        <p className="cover-sub">Veinticuatro sorpresas para esperar la Navidad juntos, una por día.</p>
      </header>

      <section className="cover-scene" aria-label="Maxi y Tristán">
        <HeartOfLights />
      </section>

      <div className="cover-dock">
        <Link to="/calendario" className="btn-primary">Abrir nuestro calendario <span aria-hidden="true">♥</span></Link>
        <p className="cover-note">Hecho con amor para vos, un día a la vez.</p>
      </div>
    </main>
  );
}
