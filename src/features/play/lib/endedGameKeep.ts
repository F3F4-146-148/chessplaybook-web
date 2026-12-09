/**
 * A FINISHED GAME KEPT IN THE TAB (owner, 2026-12-09: "is it possible to keep all open when coming back from
 * navigating away?"). The game store is cleared with the page, so leaving /play after a game (Solve them in the
 * review, a nav link) and pressing Back found an empty /play. The finished game, his summary, the review and the move
 * shown are kept in sessionStorage while the game is over, and put back when /play opens again in this tab. The
 * review's report is kept by `useGameReview` under the game's moves, so it comes back without a new analysis.
 * A new game, or New game pressed, clears it.
 */
import type { EndedGame } from '../hooks/useComputerGame';
import type { SummaryMistake, WorkOn } from '../guided/useGuidedSummary';

const KEY = 'cp_play_ended';

export interface KeptEndedGame {
  game: EndedGame;
  activeColor: 'white' | 'black';
  linePick: number;
  /** Index in TIME_CONTROLS of the game's time control. */
  timeControl: number;
  whiteMs: number | null;
  blackMs: number | null;
  startFen: string;
  unguided: boolean;
  /** His summary of a guided game as it was shown; null for an unguided one. */
  guided: { mistakes: SummaryMistake[]; workOn: WorkOn | null; hints: number; takebacks: number; warnings: number } | null;
  reviewing: boolean;
  viewPly: number | null;
}

export function readKeptEndedGame(): KeptEndedGame | null {
  try { const v = sessionStorage.getItem(KEY); return v ? JSON.parse(v) as KeptEndedGame : null; } catch { return null; }
}

export function keepEndedGame(g: KeptEndedGame | null): void {
  try { if (g) sessionStorage.setItem(KEY, JSON.stringify(g)); else sessionStorage.removeItem(KEY); } catch { /* private window */ }
}
