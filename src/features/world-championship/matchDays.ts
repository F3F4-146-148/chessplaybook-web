/**
 * THE MATCH DAYS, WITH NO IMPORTS (#662 A5, 2026-12-02).
 *
 * Moved out of match.ts unchanged, because the Vite config builds the match-day pre-paint script from them
 * (matchDayPrePaint.ts) and cannot follow match.ts's `@/` imports. match.ts re-exports everything here.
 */
export type MatchDayKind = 'ceremony' | 'media' | 'game' | 'rest' | 'tiebreak';

export interface MatchDay {
  /** YYYY-MM-DD in Geneva. */
  date: string;
  /** Short display date, weekday included (24 Nov 2026 is a Tuesday). */
  label: string;
  kind: MatchDayKind;
  /** Game number for kind 'game'. */
  game?: number;
  title: string;
}

export const MATCH_DAYS: MatchDay[] = [
  { date: '2026-11-22', label: 'Sun 22 Nov', kind: 'ceremony', title: 'Opening ceremony' },
  { date: '2026-11-23', label: 'Mon 23 Nov', kind: 'media', title: 'Media day' },
  { date: '2026-11-24', label: 'Tue 24 Nov', kind: 'game', game: 1, title: 'Game 1' },
  { date: '2026-11-25', label: 'Wed 25 Nov', kind: 'game', game: 2, title: 'Game 2' },
  { date: '2026-11-26', label: 'Thu 26 Nov', kind: 'game', game: 3, title: 'Game 3' },
  { date: '2026-11-27', label: 'Fri 27 Nov', kind: 'rest', title: 'Rest day' },
  { date: '2026-11-28', label: 'Sat 28 Nov', kind: 'game', game: 4, title: 'Game 4' },
  { date: '2026-11-29', label: 'Sun 29 Nov', kind: 'game', game: 5, title: 'Game 5' },
  { date: '2026-11-30', label: 'Mon 30 Nov', kind: 'game', game: 6, title: 'Game 6' },
  { date: '2026-12-01', label: 'Tue 1 Dec', kind: 'rest', title: 'Rest day' },
  { date: '2026-12-02', label: 'Wed 2 Dec', kind: 'game', game: 7, title: 'Game 7' },
  { date: '2026-12-03', label: 'Thu 3 Dec', kind: 'game', game: 8, title: 'Game 8' },
  { date: '2026-12-04', label: 'Fri 4 Dec', kind: 'game', game: 9, title: 'Game 9' },
  { date: '2026-12-05', label: 'Sat 5 Dec', kind: 'rest', title: 'Rest day' },
  { date: '2026-12-06', label: 'Sun 6 Dec', kind: 'game', game: 10, title: 'Game 10' },
  { date: '2026-12-07', label: 'Mon 7 Dec', kind: 'game', game: 11, title: 'Game 11' },
  { date: '2026-12-08', label: 'Tue 8 Dec', kind: 'game', game: 12, title: 'Game 12' },
  { date: '2026-12-09', label: 'Wed 9 Dec', kind: 'rest', title: 'Rest day' },
  { date: '2026-12-10', label: 'Thu 10 Dec', kind: 'game', game: 13, title: 'Game 13' },
  { date: '2026-12-11', label: 'Fri 11 Dec', kind: 'game', game: 14, title: 'Game 14' },
  { date: '2026-12-12', label: 'Sat 12 Dec', kind: 'tiebreak', title: 'Tiebreak if 7-7, closing ceremony' },
];

/** Geneva in November and December is CET, UTC+1. */
export const GENEVA_TZ = 'Europe/Zurich';

export const MATCH_FIRST_DAY = MATCH_DAYS[0].date;
export const MATCH_LAST_DAY = MATCH_DAYS[MATCH_DAYS.length - 1].date;
