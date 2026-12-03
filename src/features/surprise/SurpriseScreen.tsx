import { useEffect, useId, useRef, useState } from 'react';
import type { DayContent, SongTrack } from '../../domain/types';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useOptionalSound } from '../../hooks/useOptionalSound';
import { SongPlayer } from './SongPlayer';
import { Snow } from '../../components/ui/Atmosphere';
import '../../styles/surprise.css';

type OriginRect = { x: number; y: number; w: number; h: number };

function SafeImage({ src, alt, width, height, className }: { src: string; alt: string; width?: number; height?: number; className?: string }) {
  const [error, setError] = useState(false);
  if (error) return <div className="error-card" role="status">No se pudo cargar esta imagen.</div>;
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" width={width} height={height} onError={() => setError(true)} />;
}

function SoundControl({ hasSound, enabled, toggle }: { hasSound: boolean; enabled: boolean; toggle: () => void }) {
  if (!hasSound) return null;
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-pressed={enabled} aria-label={enabled ? 'Silenciar sonido' : 'Activar sonido'}>
      <span aria-hidden="true">{enabled ? '♪' : '♫'}</span>
    </button>
  );
}

function LetterBlock({ paragraphs, signature }: { paragraphs: string[]; signature?: string }) {
  return (
    <div className="letter-paper">
      <div className="letter-prose">
        {paragraphs.map((p, i) => {
          const parts = p.split(/(\*[^*]+\*)/g).filter(Boolean);
          return (
            <p key={i}>
              {parts.map((part, j) => part.startsWith('*') && part.endsWith('*')
                ? <em key={j}>{part.slice(1, -1)}</em>
                : <span key={j}>{part}</span>)}
            </p>
          );
        })}
        {signature ? <p className="letter-signature">{signature.split('\n').map((line, i) => <span key={i}>{line}{i === 0 ? <br /> : null}</span>)}</p> : null}
      </div>
    </div>
  );
}

function MusicExperience({ content }: { content: Extract<DayContent, { kind: 'cancion' }> }) {
  const { coverImage, artist, album, message, letter, postPlayerImage, postPlayerImageCaption } = content.payload;
  return (
    <div className="music-experience">
      <section className="player-card" aria-label="Reproductor de música">
        <div className="player-cover">
          {coverImage ? <SafeImage src={coverImage.src} alt={coverImage.alt ?? `Carátula de ${content.title}`} width={coverImage.width} height={coverImage.height} /> : <div className="error-card">Carátula no disponible.</div>}
        </div>
        <div className="player-meta">
          <p className="player-song">{content.title}</p>
          <p className="player-artist">{artist ?? 'Artista'}{album ? <span className="player-album"> · {album}</span> : null}</p>
        </div>
        <SongPlayer title={content.title} artist={artist} album={album} audio={content.payload.audio} coverImage={coverImage} />
      </section>
      {message ? <p className="music-message">{message}</p> : null}
      {postPlayerImage ? (
        <figure className="post-player-photo photo-reveal">
          <div className="photo-frame">
            <SafeImage src={postPlayerImage.src} alt={postPlayerImage.alt ?? ''} width={postPlayerImage.width} height={postPlayerImage.height} />
          </div>
          {postPlayerImageCaption ? <figcaption className="post-player-caption">{postPlayerImageCaption}</figcaption> : null}
        </figure>
      ) : null}
      {letter ? <LetterBlock paragraphs={letter.paragraphs} signature={letter.signature} /> : null}
    </div>
  );
}

function CartaScreen({ content }: { content: Extract<DayContent, { kind: 'carta' }> }) {
  return <div className="story-screen anim-enter"><LetterBlock paragraphs={content.payload.paragraphs} signature={content.payload.signature} /></div>;
}

function FotoScreen({ content }: { content: Extract<DayContent, { kind: 'foto' }> }) {
  return (
    <div className="photo-screen anim-enter">
      <figure className="photo-figure">
        <div className="photo-frame">
          <SafeImage src={content.payload.image.src} alt={content.payload.image.alt ?? ''} width={content.payload.image.width} height={content.payload.image.height} />
        </div>
        {content.payload.caption ? <figcaption className="photo-caption">{content.payload.caption}</figcaption> : null}
      </figure>
    </div>
  );
}

function SongDashboard({ tracks }: { tracks: SongTrack[] }) {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);

  const step = () => {
    const el = rail.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0;
    return first.offsetWidth + gap;
  };
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const w = step();
      if (!w || !rail.current) return;
      const i = Math.max(0, Math.min(tracks.length - 1, Math.round(rail.current.scrollLeft / w)));
      setActive((prev) => (prev === i ? prev : i));
    });
  };
  const go = (i: number) => {
    setActive(i);
    rail.current?.scrollTo({ left: i * step(), behavior: 'smooth' });
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const t = tracks[active];
  return (
    <div className="dash">
      <div className="dash-backdrop" aria-hidden="true">
        {tracks.map((tr, i) => tr.coverImage ? <img key={tr.id} src={tr.coverImage.src} alt="" className={i === active ? 'is-on' : ''} /> : null)}
        <div className="music-backdrop-scrim" />
      </div>

      <div className="dash-count" aria-live="polite">Canción {active + 1} de {tracks.length}</div>
      <div className="dash-rail" ref={rail} onScroll={onScroll} role="listbox" aria-label="Elegí una canción">
        {tracks.map((tr, i) => (
          <button key={tr.id} type="button" role="option" aria-selected={i === active} className={`dash-card ${i === active ? 'is-active' : ''}`} onClick={() => go(i)} aria-label={`${tr.title}${tr.artist ? `, ${tr.artist}` : ''}`}>
            {tr.coverImage ? <SafeImage src={tr.coverImage.src} alt="" /> : <div className="error-card" />}
          </button>
        ))}
      </div>
      <div className="dash-dots" aria-hidden="true">{tracks.map((tr, i) => <span key={tr.id} className={i === active ? 'on' : ''} />)}</div>

      <section className="player-card dash-player" key={t.id} aria-label={`Reproductor: ${t.title}`}>
        <div className="player-meta">
          <p className="player-song">{t.title}</p>
          {t.artist || t.album ? <p className="player-artist">{t.artist}{t.artist && t.album ? <span className="player-album"> · {t.album}</span> : t.album}</p> : null}
        </div>
        <SongPlayer title={t.title} artist={t.artist} album={t.album} audio={t.audio} coverImage={t.coverImage} />
      </section>

      <div className="dash-list" aria-label="Tu playlist">
        <p className="dash-list-title">Tu playlist</p>
        {tracks.map((tr, i) => (
          <button key={tr.id} type="button" className={`dash-row ${i === active ? 'is-active' : ''}`} onClick={() => go(i)}>
            <span className="dash-row-cover">{tr.coverImage ? <SafeImage src={tr.coverImage.src} alt="" /> : <span className="error-card" />}</span>
            <span className="dash-row-text"><strong>{tr.title}</strong><small>{tr.artist ?? 'Canción'}</small></span>
            <span className="dash-row-state" aria-hidden="true">{i === active ? '♪' : '▸'}</span>
          </button>
        ))}
      </div>

      <div className="dash-extras" key={`x-${t.id}`}>
        {t.message ? <p className="music-message">{t.message}</p> : null}
        {t.photo ? (
          <figure className="post-player-photo photo-reveal">
            <div className="photo-frame"><SafeImage src={t.photo.src} alt={t.photo.alt ?? ''} /></div>
            {t.photoCaption ? <figcaption className="post-player-caption">{t.photoCaption}</figcaption> : null}
          </figure>
        ) : null}
        {t.letter ? <LetterBlock paragraphs={t.letter.paragraphs} signature={t.letter.signature} /> : null}
      </div>
    </div>
  );
}

function CancionScreen({ content }: { content: Extract<DayContent, { kind: 'cancion' }> }) {
  if (content.payload.tracks?.length) return <SongDashboard tracks={content.payload.tracks} />;
  if (content.payload.audio) return <MusicExperience content={content} />;
  return (
    <div className="music-experience anim-enter">
      <section className="player-card">
        {content.payload.coverImage ? <div className="player-cover"><SafeImage src={content.payload.coverImage.src} alt={content.payload.coverImage.alt ?? `Carátula de ${content.title}`} /></div> : null}
        <div className="player-meta"><p className="player-song">{content.title}</p>{content.payload.artist ? <p className="player-artist">{content.payload.artist}</p> : null}</div>
        {content.payload.message ? <p className="music-message" style={{ marginTop: 14 }}>{content.payload.message}</p> : null}
        {content.payload.externalUrl ? <a className="apple-link" href={content.payload.externalUrl} target="_blank" rel="noopener noreferrer">Abrir canción</a> : null}
      </section>
    </div>
  );
}

function RecuerdoScreen({ content }: { content: Extract<DayContent, { kind: 'recuerdo' }> }) {
  return (
    <div className="story-screen anim-enter">
      <div className="narrative-card glass-panel">
        {content.payload.dateLabel ? <p className="narrative-label">{content.payload.dateLabel}</p> : null}
        <div className="narrative-prose">{content.payload.text.map((p, i) => <p key={i}>{p}</p>)}</div>
      </div>
      {content.payload.image ? <figure className="narrative-image"><div className="photo-frame"><SafeImage src={content.payload.image.src} alt={content.payload.image.alt ?? ''} /></div></figure> : null}
    </div>
  );
}

function GiftBox() {
  return (
    <svg className="gift-box-anim" viewBox="0 0 320 240" aria-hidden="true" fill="none">
      <ellipse cx="160" cy="214" rx="92" ry="14" fill="rgba(48,37,42,.08)" />
      <g className="glow" opacity="0"><ellipse cx="160" cy="120" rx="70" ry="40" fill="rgba(184,148,84,.25)" /></g>
      <rect x="72" y="118" width="176" height="88" rx="14" fill="#7E1827" />
      <rect x="148" y="118" width="24" height="88" fill="#B89454" />
      <g className="lid">
        <rect x="62" y="92" width="196" height="36" rx="12" fill="#A52A3A" />
        <rect x="148" y="92" width="24" height="36" fill="#B89454" />
        <path d="M160 98C160 98 140 66 118 66C102 66 96 80 106 90C116 100 160 98 160 98Z" fill="#DDAAB2" stroke="#B89454" strokeWidth="5" />
        <path d="M160 98C160 98 180 66 202 66C218 66 224 80 214 90C204 100 160 98 160 98Z" fill="#DDAAB2" stroke="#B89454" strokeWidth="5" />
        <circle cx="160" cy="97" r="11" fill="#B89454" />
      </g>
    </svg>
  );
}

type SoundCtl = ReturnType<typeof useOptionalSound>;

function VoucherList({ content, sound }: { content: Extract<DayContent, { kind: 'regalo' }>; sound: SoundCtl }) {
  const { description, vouchers = [], claimNote, soundLabel } = content.payload;
  return (
    <div className="vouchers anim-enter">
      <p className="music-message">{description}</p>
      {sound.hasSound ? (
        <button type="button" className={`chef-pill ${sound.enabled ? 'is-on' : ''}`} onClick={sound.toggle} aria-pressed={sound.enabled}>
          <span className="chef-pill-icon" aria-hidden="true">{sound.enabled ? '❚❚' : '▶'}</span>
          <span>{sound.enabled ? 'Sonando' : 'Tocá para escuchar'}<small>{soundLabel ?? 'Música de fondo'}</small></span>
        </button>
      ) : null}
      {vouchers.map((v, i) => (
        <article className={`ticket ticket-${i % 2}`} key={i} style={{ '--delay': `${0.15 + i * 0.15}s` } as React.CSSProperties}>
          <div className="ticket-head"><span>✦ Vale por ✦</span><span className="ticket-no">N.º {String(i + 1).padStart(2, '0')}</span></div>
          <h2 className="ticket-title">{v.title}</h2>
          {v.text ? <p className="ticket-text">{v.text}</p> : null}
          {v.images?.length ? (
            <div className={`ticket-photos n${v.images.length}`}>
              {v.images.map((im, j) => <div className="ticket-photo" key={j}><SafeImage src={im.src} alt={im.alt ?? ''} /></div>)}
            </div>
          ) : null}
          <div className="ticket-foot"><span className="ticket-stamp">Válido ♥</span><span className="ticket-claim">Canjeable cuando quieras</span></div>
        </article>
      ))}
      {claimNote ? <p className="ticket-note">{claimNote}</p> : null}
    </div>
  );
}

function RegaloScreen({ content, reduced, sound }: { content: Extract<DayContent, { kind: 'regalo' }>; reduced: boolean; sound: SoundCtl }) {
  const [open, setOpen] = useState(reduced);
  if (content.payload.vouchers?.length) return <VoucherList content={content} sound={sound} />;
  return (
    <div className={`gift-reveal-screen ${open ? 'is-open' : ''}`}>
      {!open ? (
        <div className="gift-reveal-stage-wrap anim-enter">
          <div className="gift-reveal-stage"><GiftBox /></div>
          <button type="button" className="apple-link" onClick={() => setOpen(true)}>Abrir regalo</button>
        </div>
      ) : (
        <div className="narrative-card glass-panel gift-content-reveal">
          <p className="narrative-label">Regalo</p>
          <div className="narrative-prose"><p>{content.payload.description}</p></div>
          {content.payload.claimNote ? <p className="player-note" style={{ marginTop: 12, textAlign: 'left' }}>{content.payload.claimNote}</p> : null}
          {content.payload.revealImage ? <figure className="narrative-image" style={{ marginTop: 20 }}><div className="photo-frame"><SafeImage src={content.payload.revealImage.src} alt={content.payload.revealImage.alt ?? ''} /></div></figure> : null}
        </div>
      )}
    </div>
  );
}

function CierreScreen({ content }: { content: Extract<DayContent, { kind: 'cierre' }> }) {
  return (
    <div className="story-screen cierre-screen anim-enter">
      {content.payload.heroImage ? <figure className="cierre-hero"><div className="photo-frame"><SafeImage src={content.payload.heroImage.src} alt={content.payload.heroImage.alt ?? ''} /></div></figure> : null}
      <div className="cierre-card glass-panel">
        <div className="narrative-prose">
          {content.payload.message.map((p, i) => <p key={i}>{p}</p>)}
          {content.payload.closingLine ? <p className="letter-signature">{content.payload.closingLine}</p> : null}
        </div>
      </div>
    </div>
  );
}

function ScreenBody({ content, reduced, sound }: { content: DayContent; reduced: boolean; sound: SoundCtl }) {
  switch (content.kind) {
    case 'carta': return <CartaScreen content={content} />;
    case 'foto': return <FotoScreen content={content} />;
    case 'cancion': return <CancionScreen content={content} />;
    case 'recuerdo': return <RecuerdoScreen content={content} />;
    case 'regalo': return <RegaloScreen content={content} reduced={reduced} sound={sound} />;
    case 'cierre': return <CierreScreen content={content} />;
  }
}

export function SurpriseScreen({ content, onClose, origin }: { content: DayContent; onClose: () => void; origin?: OriginRect }) {
  const reduced = usePrefersReducedMotion();
  const sound = useOptionalSound(content.payload.sound?.src);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [entered, setEntered] = useState(reduced || !origin);

  const stopRef = useRef(sound.stop);
  const onCloseRef = useRef(onClose);
  useEffect(() => { stopRef.current = sound.stop; onCloseRef.current = onClose; });
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); stopRef.current(); };
  }, []);

  useEffect(() => {
    if (reduced || !origin) return;
    const t = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(t);
  }, [origin, reduced]);

  const originStyle = !reduced && origin && !entered ? {
    transform: `translate(${origin.x}px, ${origin.y}px) scale(${Math.max(origin.w / window.innerWidth, 0.2)}, ${Math.max(origin.h / window.innerHeight, 0.2)})`,
    borderRadius: '24px',
    opacity: 0.72,
  } : undefined;

  return (
    <div className={`surprise-screen kind-${content.kind} ${entered ? 'is-entered' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} style={originStyle}>
      <div className="surprise-screen-bg" aria-hidden="true" />
      {content.kind === 'cancion' && !content.payload.tracks?.length && content.payload.coverImage ? (
        <div className="music-backdrop" aria-hidden="true">
          <img className="mb-a" src={content.payload.coverImage.src} alt="" />
          <img className="mb-b" src={content.payload.coverImage.src} alt="" />
          <div className="music-backdrop-scrim" />
        </div>
      ) : content.kind === 'cancion' ? null : <Snow />}
      <header className="surprise-topbar">
        <button ref={closeRef} type="button" className="topbar-back" onClick={onClose} aria-label="Volver al calendario">
          <span aria-hidden="true">‹</span><span>Calendario</span>
        </button>
        <div className="topbar-actions"><SoundControl hasSound={sound.hasSound} enabled={sound.enabled} toggle={sound.toggle} /></div>
      </header>
      <main className="surprise-scroll">
        <div className="surprise-hero">
          <p className="surprise-kicker"><span className="kicker-num">{content.day}</span> Día {content.day}</p>
          <h1 id={titleId} className="surprise-title">{content.title}</h1>
          {content.subtitle ? <p className="surprise-sub">{content.subtitle}</p> : null}
        </div>
        <div className="surprise-content"><ScreenBody content={content} reduced={reduced} sound={sound} /></div>
        <div className="surprise-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>Volver al calendario</button>
        </div>
      </main>
    </div>
  );
}
