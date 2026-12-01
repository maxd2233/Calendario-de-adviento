import { useState } from 'react';

const KEY = 'h24.visited.v1';

function read(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { days?: unknown };
    if (!Array.isArray(parsed.days)) return [];
    return parsed.days.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 24);
  } catch { return []; }
}

export function useVisitedDays() {
  const [visited, setVisited] = useState<number[]>(read);
  const markVisited = (day: number) => {
    setVisited((prev) => {
      if (prev.includes(day)) return prev;
      const next = [...prev, day].sort((a,b) => a-b);
      localStorage.setItem(KEY, JSON.stringify({ version: 1, days: next }));
      return next;
    });
  };
  return { visited, markVisited, isVisited: (day: number) => visited.includes(day) };
}
