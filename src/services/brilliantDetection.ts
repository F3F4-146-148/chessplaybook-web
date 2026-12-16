/**
 * #379: the Game report's brilliant moves and critical move, computed in the browser after the report's batch.
 *
 * Chess.com's rules (owner, 2026-12-16): the board facts and the report's own numbers, no Maia and no extra search
 * (`detectChesscom` in `brilliantRule.ts`). The answer is `complete` or `failed`, never a guess: any timed-out
 * position in the batch, or the step passing its budget, gives `failed`, and a failed report shows no brilliant move
 * and no critical move.
 */
import { boardFactsSteps, detectChesscom, wantChesscom, type BoardFacts, type GameInput } from './brilliantRule';

export type Detection =
  | {
      status: 'complete';
      moves: Array<{ moveIndex: number; type: 1 | 2 }>;
      /** The button's move, or null for no button. */
      critical: number | null;
    }
  | { status: 'failed'; moves: []; critical: null; reason: string };

export interface DetectionInput extends GameInput {
  /** The batch's best move per position; an empty one marks a search that timed out. */
  bestMoves: string[];
}

export const DETECTION_BUDGET_MS = 30_000;

const failed = (reason: string): Detection => ({ status: 'failed', moves: [], critical: null, reason });

/** The detection, giving the page a turn whenever `sliceMs` has passed (the board facts take most of a second for a
 *  long game on a phone). */
export async function detectBrilliantMoves(
  input: DetectionInput,
  budgetMs = DETECTION_BUDGET_MS,
  sliceMs = 8,
): Promise<Detection> {
  if (input.bestMoves.some((m) => !m)) return failed('a position of the batch timed out');
  const t0 = performance.now();
  try {
    const facts: BoardFacts[] = [];
    let start = performance.now();
    for (const f of boardFactsSteps(input.moves, wantChesscom(input), true)) {
      facts.push(f);
      if (performance.now() - start > sliceMs) {
        if (performance.now() - t0 > budgetMs) return failed('over budget');
        await new Promise((r) => setTimeout(r, 0));
        start = performance.now();
      }
    }
    const r = detectChesscom(input, facts);
    return { status: 'complete', moves: r.brilliant, critical: r.critical };
  } catch (e) {
    return failed(e instanceof Error ? e.message : 'detection failed');
  }
}

/** Kept under its old name for the report's caller. */
export const detectBrilliantMovesInBrowser = (input: DetectionInput): Promise<Detection> => detectBrilliantMoves(input);
