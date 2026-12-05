/**
 * What the next session trains (one-panel plan C1). The one panel has no list of choices before Start: the trainer
 * picks, says what it picked ("Next: Due for review · 6 positions") and Change lets the player choose otherwise.
 *
 * Pure, so the rule is tested on its own:
 * - an open session (paused, or left when a tab closed): Resume;
 * - from a position (Train from here, Train this line): no review or mistakes pick, the lines through it: main lines,
 *   else sidelines, else all; none at all: nothing to train here;
 * - otherwise: positions due for review, then the mistakes, then the scope trained last, else main lines.
 */
import type { TrainingFocus, TrainingScope } from '../services/openingsApi';

export type NextPick =
  | { kind: 'resume' }
  | { kind: 'start'; scope: TrainingScope; focus: TrainingFocus | null }
  | { kind: 'none' };

export interface PickInput {
  /** An open session on the server (today's `sess.resumable`). */
  open: boolean;
  /** Positions due for review now. */
  due: number;
  /** Positions not yet right first time. */
  mistakes: number;
  /** The scope of the last session, if any. */
  lastScope: TrainingScope | null;
}

/** `fromLines`: the lines of each scope through the position trained from; null when training the whole repertoire. */
export function pickNext(state: PickInput, fromLines: Record<TrainingScope, number> | null): NextPick {
  if (state.open) return { kind: 'resume' };
  if (fromLines) {
    for (const scope of ['main', 'secondary', 'both'] as const) {
      if (fromLines[scope] > 0) return { kind: 'start', scope, focus: null };
    }
    return { kind: 'none' };
  }
  if (state.due > 0) return { kind: 'start', scope: 'both', focus: 'review' };
  if (state.mistakes > 0) return { kind: 'start', scope: 'both', focus: 'mistakes' };
  return { kind: 'start', scope: state.lastScope ?? 'main', focus: null };
}
