/**
 * The action row in Learn (one-panel plan B4, the owner's mock): always at the panel's foot, pinned to the screen's
 * foot on a phone. Mid-line: Train from here (secondary) and Next (primary). At a line's end: Back to the junction and
 * Train this line (primary). The walk's error: Try again.
 *
 * Train this line (C5) starts a session at once, all lines, whose first line follows the one just learned (a `path`
 * in the walk): the opponent plays this line's replies while the player keeps to it.
 */
import { ChevronRight, CornerUpLeft, Dumbbell, RotateCcw } from 'lucide-react';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';

export function LearnActions({ m }: { m: OpeningTrainerModel }) {
  const { walk, view, next, trainFrom, trainThisLine, welcome } = m;
  if (welcome) return null; // B5's first visit has its own buttons

  if (walk.error && !view) {
    return (
      <div className="openings-actions" data-trainer-actions>
        <button type="button" onClick={walk.retry} className="card-btn card-btn-primary w-full">
          <RotateCcw aria-hidden />
          Try again
        </button>
      </div>
    );
  }

  if (walk.lineEnds) {
    return (
      <div className="openings-actions" data-trainer-actions>
        {!walk.complete && (
          <button type="button" onClick={walk.backToJunction} className="card-btn w-full">
            <CornerUpLeft aria-hidden />
            {walk.backTarget ? 'Back to the junction' : 'Back to the start'}
          </button>
        )}
        <button type="button" onClick={() => trainThisLine(walk.line.slice())} className="card-btn card-btn-primary w-full">
          <Dumbbell aria-hidden />
          Train this line
        </button>
      </div>
    );
  }

  return (
    <div className="openings-actions" data-trainer-actions>
      {walk.viewPly > 0 && (
        <button type="button" onClick={() => trainFrom(walk.viewPly)} className="card-btn w-full">
          <Dumbbell aria-hidden />
          Train from here
        </button>
      )}
      <button type="button" onClick={next} disabled={!walk.canNext} className="card-btn card-btn-primary w-full disabled:opacity-50">
        Next
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}
