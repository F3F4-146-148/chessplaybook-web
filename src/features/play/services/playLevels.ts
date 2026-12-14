/**
 * /play's LEVELS (MASTER_CHARACTER_IMPLEMENTATION_PLAN D3, #186).
 *
 * With `MAIA_LIVE` off the list is today's eight Stockfish levels, unchanged. With it on (owner, 2026-11-15):
 * Stockfish 800 and 1000; the Master at 1100-1900 (Maia-1, nine levels, one row per rating in the picker); level
 * 7 (2000, Stockfish) renamed "Expert" because the character is now "the Master"; Grandmaster 2500. Today's
 * Stockfish 1200-1800 definitions stay in `DIFFICULTY_LEVELS`: they are the fallback when Maia cannot load, and
 * the whole list again when `MAIA_LIVE` is turned off.
 */
import { DIFFICULTY_LEVELS, type StockfishLevel } from './StockfishOpponent';
import { MAIA_RATINGS, type MaiaRating } from '@/features/master/maia/maiaEngine';
import type { ChampionSlug } from '@/features/champion-bot/ChampionOpponent';

export type PlayLevel =
  | { id: string; kind: 'stockfish'; name: string; approxRating: number; stockfish: StockfishLevel }
  | { id: string; kind: 'master'; name: string; approxRating: number; maia: MaiaRating }
  /* #654: a champion's bot. approxRating is never shown (not measured yet); it picks the Stockfish fallback. */
  | { id: string; kind: 'champion'; name: string; approxRating: number; champion: ChampionSlug };

const stockfish = (level: number, name?: string): PlayLevel => {
  const sf = DIFFICULTY_LEVELS.find((l) => l.level === level)!;
  return { id: `sf-${level}`, kind: 'stockfish', name: name ?? sf.name, approxRating: sf.approxRating, stockfish: sf };
};

/** #654: the champion bots, after the computer's levels (CHAMPION_BOT_LIVE, dev only until the owner plays them). */
const CHAMPION_LEVELS: PlayLevel[] = [
  { id: 'champion-fischer', kind: 'champion', name: 'Bobby Fischer', approxRating: 2500, champion: 'fischer' },
  { id: 'champion-carlsen', kind: 'champion', name: 'Magnus Carlsen', approxRating: 2500, champion: 'carlsen' },
  { id: 'champion-sindarov', kind: 'champion', name: 'Javokhir Sindarov', approxRating: 2500, champion: 'sindarov' },
];

export function playLevels(maiaLive: boolean, championLive = false): PlayLevel[] {
  const champions = championLive ? CHAMPION_LEVELS : [];
  if (!maiaLive) return [...DIFFICULTY_LEVELS.map((l) => stockfish(l.level)), ...champions];
  return [
    stockfish(1),
    stockfish(2),
    ...MAIA_RATINGS.map((r): PlayLevel => ({ id: `master-${r}`, kind: 'master', name: 'The Master', approxRating: r, maia: r })),
    stockfish(7, 'Expert'),
    stockfish(8),
    ...champions,
  ];
}

/** The level a new visitor starts on: today Intermediate (~1400); with the Master, the Master at 1400. */
export function defaultLevelId(maiaLive: boolean): string {
  return maiaLive ? 'master-1400' : 'sf-4';
}

/** When Maia cannot load: the Stockfish level nearest in rating, from today's eight (kept for this). */
export function stockfishFallback(rating: number): StockfishLevel {
  return DIFFICULTY_LEVELS.reduce((best, l) =>
    Math.abs(l.approxRating - rating) < Math.abs(best.approxRating - rating) ? l : best);
}

/**
 * #428 D1: turning on a guided game while a Stockfish level is chosen picks the Master's level nearest in rating (a
 * tie goes to the lower, gentler one). Null when the list holds no Master level (MAIA_LIVE off).
 */
export function nearestMasterLevel(levels: PlayLevel[], rating: number): PlayLevel | null {
  let best: PlayLevel | null = null;
  for (const l of levels) {
    if (l.kind !== 'master') continue;
    if (!best || Math.abs(l.approxRating - rating) < Math.abs(best.approxRating - rating)) best = l;
  }
  return best;
}

export function findLevel(levels: PlayLevel[], id: string): PlayLevel {
  return levels.find((l) => l.id === id) ?? levels[0];
}
