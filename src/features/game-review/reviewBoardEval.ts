/**
 * The review board's evaluation and move-class badge (owner, 2026-12-15, after chess.com's review): the evaluation of
 * the position shown, as a number in the move card and as a bar beside the board, and the move's class as a badge on
 * the square it landed on. All from the report's own depth-16 numbers (the graph's), so the three always agree.
 */
import { cpToWinPercent } from '@/services/GameAnalysisService';
import type { ClassKey } from '@/components/game-analysis/reportView';

/** The position's evaluation from White's side: centipawns, and a forced mate (moves, White's side) when there is one. */
export interface ReviewEval { cp: number; mate: number | null }

/** At or past this the report's number is a finished game or a mate, not centipawns (the graph's own threshold). */
const DECIDED = 9000;

/** "+0.15", "-1.20", "M3", "-M3"; a finished game "1-0" or "0-1". */
export function evalLabel(e: ReviewEval): string {
  if (e.mate !== null && e.mate !== 0) return `${e.mate < 0 ? '-' : ''}M${Math.abs(e.mate)}`;
  if (Math.abs(e.cp) >= DECIDED) return e.cp > 0 ? '1-0' : '0-1';
  return `${e.cp >= 0 ? '+' : ''}${(e.cp / 100).toFixed(2)}`;
}

/** The bar's label: short, as chess.com's ("0.1", "3.2", "M3"); the side is shown by where it sits. */
export function evalBarLabel(e: ReviewEval): string {
  if (e.mate !== null && e.mate !== 0) return `M${Math.abs(e.mate)}`;
  if (Math.abs(e.cp) >= DECIDED) return e.cp > 0 ? '1-0' : '0-1';
  const v = Math.abs(e.cp) / 100;
  return v >= 10 ? v.toFixed(0) : v.toFixed(1);
}

/** White's share of the bar, 0 to 1: the report's own winning chances (the accuracy's curve), a mate or a result whole. */
export function whiteShare(e: ReviewEval): number {
  if (e.mate !== null && e.mate !== 0) return e.mate > 0 ? 1 : 0;
  if (Math.abs(e.cp) >= DECIDED) return e.cp > 0 ? 1 : 0;
  return cpToWinPercent(e.cp) / 100;
}

/** Whether White is ahead or level (the label sits on White's end then). */
export const whiteLeads = (e: ReviewEval): boolean =>
  e.mate !== null && e.mate !== 0 ? e.mate > 0 : e.cp >= 0;

/**
 * An engine card's evaluation string as the bar reads it (White's side): "+0.35" is 35, "M3" and "M-3" a mate, a
 * finished position its result. Null while there is no number to show (waiting, an error).
 */
export function engineBarEval(evaluation: string, gameResult: string | null): ReviewEval | null {
  if (evaluation === 'TERMINAL') return { cp: gameResult === '1-0' ? 10000 : gameResult === '0-1' ? -10000 : 0, mate: null };
  const mate = evaluation.match(/^M(-?\d+)$/);
  if (mate) return { cp: 0, mate: Number(mate[1]) };
  const n = Number(evaluation);
  return Number.isFinite(n) && /^[+-]?\d/.test(evaluation) ? { cp: Math.round(n * 100), mate: null } : null;
}

const MARK: Partial<Record<ClassKey, string>> = {
  brilliant: '!!', excellent: '!', inaccuracy: '?!', mistake: '?', blunder: '??', severe_blunder: '???',
};

/**
 * The class badge, drawn by chessground in the square's own 0-100 box: a disc in the class's colour over the top
 * right corner of the square, with the mark of MoveClassIcon (the report's table and the move card show the same).
 * Colours are in chessboard.css (`.class-badge`), from the move-* roles.
 */
export function classBadgeSvg(key: ClassKey | 'book'): string {
  const disc = `<circle class="class-badge" data-k="${key}" cx="82" cy="18" r="19" stroke-width="3"/>`;
  if (key === 'best') {
    // the star of MoveClassIcon, scaled into the disc
    return disc + '<path class="class-badge-mark" transform="translate(70 6) scale(1)" d="m12 2 3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z"/>';
  }
  if (key === 'good') {
    return disc + '<path class="class-badge-stroke" d="m73 18.5 6 6 11-11.5" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  if (key === 'book') {
    return disc + '<path class="class-badge-stroke" d="M82 12v14 M72 11c4 0 7 1 10 3 3-2 6-3 10-3v13c-4 0-7 1-10 3-3-2-6-3-10-3z" stroke-width="2.5" fill="none" stroke-linejoin="round"/>';
  }
  const mark = MARK[key] ?? '';
  const size = mark.length > 2 ? 15 : 20;
  return disc + `<text class="class-badge-text" x="82" y="${18 + size * 0.36}" text-anchor="middle" font-size="${size}" font-weight="800">${mark}</text>`;
}
