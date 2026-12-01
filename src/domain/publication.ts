export const BA_TIMEZONE = 'America/Argentina/Buenos_Aires' as const;
export const EVENT_YEAR = 2026;
export const EVENT_MONTH = 12;
export const MAX_DAY = 24;
export const BA_UTC_OFFSET_HOURS = 3;


export function getBAYearMonthDay(now = new Date()): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === t)?.value ?? '0');
  return { year: get('year'), month: get('month'), day: get('day') };
}

export function getTodayBA(now = new Date()): string {
  const { year, month, day } = getBAYearMonthDay(now);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getDayUnlockInstant(day: number): Date {
  return new Date(Date.UTC(EVENT_YEAR, EVENT_MONTH - 1, day, BA_UTC_OFFSET_HOURS));
}

export function getMsUntilDayUnlock(day: number, now = new Date()): number {
  return Math.max(0, getDayUnlockInstant(day).getTime() - now.getTime());
}


/** Date gate only. A published day still must pass this gate to be available. */
export function isDayUnlockedInBA(day: number, now = new Date()): boolean {
  const { year, month, day: baDay } = getBAYearMonthDay(now);
  if (year < EVENT_YEAR) return false;
  if (year > EVENT_YEAR) return true;
  if (month < EVENT_MONTH) return false;
  if (month > EVENT_MONTH) return true;
  return baDay >= day;
}

export function getBAUnlockStatus(day: number, now = new Date()): 'before' | 'available' | 'after-window' {
  const { year, month } = getBAYearMonthDay(now);
  if (year < EVENT_YEAR || (year === EVENT_YEAR && month < EVENT_MONTH)) return 'before';
  if (year > EVENT_YEAR || (year === EVENT_YEAR && month > EVENT_MONTH)) return 'after-window';
  return isDayUnlockedInBA(day, now) ? 'available' : 'before';
}

export function resolvePublishedDays(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  const out = new Set<number>();
  for (const v of input) {
    if (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= MAX_DAY) out.add(v as number);
  }
  return [...out].sort((a, b) => a - b);
}
