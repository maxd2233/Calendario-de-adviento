import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { publishedRegistry } from '../../.generated/published-registry';
import type { DayNumber } from '../../domain/types';
import { getBAUnlockStatus, getMsUntilDayUnlock, MAX_DAY } from '../../domain/publication';
import { useVisitedDays } from '../../hooks/useVisitedDays';
import { CheckIcon, LockIcon } from '../../components/ui/icons';
import { Snow, Lights } from '../../components/ui/Atmosphere';
import '../../styles/calendar.css';

type CellState = 'available' | 'visited' | 'published-locked';

const DAYS = Array.from({ length: MAX_DAY }, (_, i) => (i + 1) as DayNumber);

function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} ${days === 1 ? 'día' : 'días'}`);
  if (hours) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
  if (minutes) parts.push(`${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`);
  if (seconds || !parts.length) parts.push(`${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`);
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1] ?? ''}`;
}

export function Calendar() {
  const { isVisited, markVisited } = useVisitedDays();
  const navigate = useNavigate();
  const publishedDays = useMemo(() => publishedRegistry.days, []);
  const [now, setNow] = useState(() => new Date());
  const [countdownDay, setCountdownDay] = useState<DayNumber | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const isUnlocked = (day: DayNumber) => {
    const status = getBAUnlockStatus(day, now);
    return status === 'available' || status === 'after-window';
  };

  const openDay = (day: DayNumber, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isUnlocked(day)) { setCountdownDay(day); return; }
    const entry = publishedDays.find((d) => d.day === day);
    if (!entry) { setCountdownDay(null); return; }
    setCountdownDay(null);
    const rect = e.currentTarget.getBoundingClientRect();
    markVisited(day);
    navigate(`/dia/${day}`, {
      state: { origin: { x: rect.left, y: rect.top, w: rect.width, h: rect.height } },
    });
  };

  const unlockedCount = publishedDays.filter((d) => isUnlocked(d.day)).length;
  const upcomingCount = MAX_DAY - unlockedCount;
  const progressText = unlockedCount === 0
    ? `✦ ${upcomingCount} por venir`
    : `✦ ${unlockedCount} ${unlockedCount === 1 ? 'sorpresa lista' : 'sorpresas listas'} y ${upcomingCount} por venir`;
  const remainingMs = countdownDay === null ? 0 : getMsUntilDayUnlock(countdownDay, now);
  const countdownText = countdownDay === null ? null : remainingMs > 0
    ? `Falta para el día ${countdownDay}: ${formatCountdown(remainingMs)}.`
    : `¡El día ${countdownDay} ya se desbloqueó!`;

  return (
    <main className="calendar-page page">
      <Snow />
      <Lights />
      <header className="calendar-header">
        <p className="calendar-kicker">Diciembre 2026</p>
        <h1 className="calendar-title">Tu calendario</h1>
        <p className="calendar-sub">Cada regalo guarda un momento. Tocá el que ya está listo para abrirse.</p>
        <p className="calendar-progress">{progressText}</p>
        {countdownText ? <p className="calendar-countdown" role="status" aria-live="polite">{countdownText}</p> : null}
      </header>

      <section className="gift-grid" aria-label="Calendario de Adviento">
        {DAYS.map((day) => {
          const isPublished = publishedDays.some((d) => d.day === day);
          const dateStatus = getBAUnlockStatus(day, now);
          const visited = isVisited(day);
          let state: CellState = 'published-locked';
          if (isPublished && (dateStatus === 'available' || dateStatus === 'after-window')) state = visited ? 'visited' : 'available';

          const label = state === 'published-locked'
            ? `Día ${day}, disponible pronto`
            : state === 'visited'
              ? `Día ${day}, visitado`
              : `Día ${day}, disponible`;

          return (
            <button
              key={day}
              type="button"
              className={`day-card tone-${day % 6} ${day === 24 ? 'is-finale' : ''} is-${state}`}
              style={{ '--n': day } as React.CSSProperties}
              onClick={(e) => openDay(day, e)}
              title={dateStatus === 'before' ? `Falta para el día ${day}: ${formatCountdown(getMsUntilDayUnlock(day, now))}` : undefined}
              aria-label={label}
            >
              <div className="day-top">
                <span className="day-num">{day}</span>
                {state === 'visited' ? <CheckIcon /> : state === 'available' ? <span className="day-spark" aria-hidden="true">✦</span> : <LockIcon />}
              </div>
              <span className="day-ribbon" aria-hidden="true" />
              <div className="day-meta">
                <span className="day-kind">{day === 24 ? "Nochebuena" : "Sorpresa"}</span>
                <span className="day-state">
                  {state === 'available' ? 'Abrir' : state === 'visited' ? 'Visto' : 'Pronto'}
                </span>
              </div>
            </button>
          );
        })}
      </section>
    </main>
  );
}
