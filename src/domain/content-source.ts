import type { DayBase, DayKind } from './types';
export type DaySource<K extends DayKind = DayKind, P = unknown> = DayBase<K, P> & { test?: boolean };
