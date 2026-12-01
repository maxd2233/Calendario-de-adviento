import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { publishedRegistry } from '../../.generated/published-registry';
import type { DayNumber } from '../../domain/types';
import { getBAUnlockStatus } from '../../domain/publication';
import { useVisitedDays } from '../../hooks/useVisitedDays';
import { CheckIcon, LockIcon } from '../../components/ui/icons';
import { Snow, Lights } from '../../components/ui/Atmosphere';
import '../../styles/calendar.css';

type CellState = 'available' | 'visited' | 'published-locked';

const DAYS = Array.from({ length: 24 }, (_, i) => (i + 1) as DayNumber);

export function Calendar() {
  const { isVisited, markVisited } = useVisitedDays();
  const navigate = useNavigate();
  const publishedDays = useMemo(() => publishedRegistry.days, []);
  const publishedCount = publishedDays.length;

  const openDay = (day: DayNumber, e: React.MouseEvent<HTMLButtonElement>) => {
    const entry = publishedDays.find((d) => d.day === day);
    if (!entry) return;
    const status = getBAUnlockStatus(day);
    if (status !== 'available' && status !== 'after-window') return;
    const rect = e.currentTarget.getBoundingClientRect();
    markVisited(day);
    navigate(`/dia/${day}`, {
      state: { origin: { x: rect.left, y: rect.top, w: rect.width, h: rect.height } },
    });
  };

  return (
    <main className="calendar-page page">
      <Snow />
      <Lights />
      <header className="calendar-header">
        <p className="calendar-kicker">Diciembre 2026</p>
        <h1 className="calendar-title">Tu calendario</h1>
        <p className="calendar-sub">Cada regalo guarda un momento. Tocá el que ya está listo para abrirse.</p>
        <p className="calendar-progress">✦ {publishedCount} {publishedCount === 1 ? 'sorpresa lista' : 'sorpresas listas'} · {24 - publishedCount} por venir</p>
      </header>

      <section className="gift-grid" aria-label="Calendario de Adviento">
        {DAYS.map((day) => {
          const isPublished = publishedDays.some((d) => d.day === day);
          const dateStatus = getBAUnlockStatus(day);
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
              disabled={state === 'published-locked'}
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
