import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { publishedRegistry } from '../../.generated/published-registry';
import { getBAUnlockStatus } from '../../domain/publication';
import { SurpriseScreen } from './SurpriseScreen';
import type { DayNumber } from '../../domain/types';

export function SurpriseRoute() {
  const { day: dayParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const day = Number(dayParam) as DayNumber;
  const entry = useMemo(() => publishedRegistry.days.find((d) => d.day === day), [day]);

  useEffect(() => {
    if (!entry) { navigate('/calendario', { replace: true }); return; }
    const status = getBAUnlockStatus(entry.day);
    if (status !== 'available' && status !== 'after-window') navigate('/calendario', { replace: true });
  }, [entry, navigate]);

  if (!entry) return null;
  const status = getBAUnlockStatus(entry.day);
  if (status !== 'available' && status !== 'after-window') return null;

  const origin = (location.state as { origin?: { x: number; y: number; w: number; h: number } } | null)?.origin;
  return <SurpriseScreen content={entry.content} onClose={() => navigate('/calendario')} origin={origin} />;
}
