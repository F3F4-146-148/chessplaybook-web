import type { GameResult } from './BoardResult';

/**
 * WHAT THE REVIEW'S BUTTON SAYS UNDER A FINISHED EVENT GAME (#1308, owner 2027-01-01). "Review this game" stood there through the
 * World Rapid and Blitz: of 91 people who opened a board, 4 pressed it. So it asks what the reader wonders.
 *
 * The colour, not the name: a long name is cut on a phone, and many Indian players are not known by their last name.
 * A broadcast never says that a game was lost on time, but it carries Lichess's evaluation of each move: when the last one does
 * not favour the winner by a pawn, the loser did not lose it on the board, and the button keeps its plain words.
 */
export const PLAIN_REVIEW = 'Review this game';

/** The last evaluation in the PGN, in pawns for White; a mate counts as 100. */
export function lastEval(pgn: string): number | null {
  const found = [...pgn.matchAll(/\[%eval\s+(#?)(-?\d+(?:\.\d+)?)/g)].at(-1);
  // `#0` is checkmate on the board, for either side: it says nothing the result does not.
  if (!found || (found[1] && Number(found[2]) === 0)) return null;
  return found[1] ? (found[2].startsWith('-') ? -100 : 100) : Number(found[2]);
}

export function reviewQuestion(result: GameResult | undefined, pgn: string): string {
  return reviewQuestionAt(result, lastEval(pgn));
}

/** The same for a game known by its result and its last evaluation in pawns for White (a small board of the event's page). */
export function reviewQuestionAt(result: GameResult | undefined, pawns: number | null): string {
  if (result === '1/2-1/2') return 'Did anyone miss a win?';
  if (result !== '1-0' && result !== '0-1') return PLAIN_REVIEW;
  if (pawns !== null && (result === '1-0' ? pawns : -pawns) < 1) return PLAIN_REVIEW;
  return `Where did ${result === '1-0' ? 'Black' : 'White'} go wrong?`;
}
