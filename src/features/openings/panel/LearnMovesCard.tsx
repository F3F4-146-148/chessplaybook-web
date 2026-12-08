/**
 * The Moves card in Learn (one-panel plan B3, the owner's mock): "This line", the moves from the last junction with
 * every move pressable, the junctions underlined and the move on the board highlighted; then the moves here. At our
 * turn the repertoire's move (gold dot), the alternative that avoids a repetition (ring, #179) and other theory (grey,
 * not pressable); at the opponent's turn "Opponent replies" (#729), main and sidelines, done ones struck through.
 *
 * The rows are today's (`MoveMarker`, `MOVE_ROW_RULE`, the share and evaluation), so the two views read alike. The
 * card is as tall as it needs up to its share of the panel (the A1 split) and its lists scroll inside it. The action
 * row (Next, Train from here, Back to the junction) is B4's; the welcome is B5's.
 */
import { useEffect, useRef } from 'react';
import { scrollRowTo } from './lineRowScroll';
import { Check, ChevronRight } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { MoveMarker, MOVE_ROW_RULE } from '../components/MoveMarker';
import { gamesShare } from '../model/trainerText';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';

const ROW = `card-row group w-full justify-between rounded px-[0.3em] py-[0.4em] text-left hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${MOVE_ROW_RULE}`;
const THEORY_ROW = `card-row justify-between px-[0.3em] py-[0.35em] text-[0.92em] text-muted-foreground ${MOVE_ROW_RULE}`;
const GROUP = `move-group-label px-[0.3em] pt-[0.5em] text-[0.86em] text-muted-foreground ${MOVE_ROW_RULE}`;

/**
 * "This line": the whole line played, from the opening's first move, the junctions underlined and the move on the
 * board highlighted, as the owner's mock draws it. Not "from the last junction" as the plan first said: nearly every
 * opponent position is a junction, so that left one move and no junction to mark (measured, B3). Past three rows the
 * row scrolls, keeping the move on the board in view.
 */
function ThisLine({ m }: { m: OpeningTrainerModel }) {
  const { walk, rootPlies } = m;
  const rowRef = useRef<HTMLOListElement>(null);
  const sans = walk.sans.slice(0, walk.line.length);
  useEffect(() => {
    // Scroll the row only, never the page (scrollIntoView would move a phone's page too).
    const row = rowRef.current;
    const on = row?.querySelector<HTMLElement>('[data-on]');
    if (!row || !on) return;
    scrollRowTo(row, on);
  }, [walk.viewPly, sans.length]);
  return (
    <div className="openings-line" data-trainer-line>
      <span className="openings-eyebrow">This line</span>
      <ol ref={rowRef} className="openings-line-row" aria-label="This line" data-workspace-list>
        {/* How the opening starts, before the first move of its own: quieter and not pressable (the board's own
            moves begin after it). Shown always, so the row reads as the whole line from 1.e4 or 1.d4. */}
        {m.rootSans.map((san, i) => (
          <li key={`root-${i}`} className="openings-line-root">
            {i % 2 === 0 && <span className="openings-line-num" aria-hidden>{i / 2 + 1}.</span>}
            <span>{san}</span>
          </li>
        ))}
        {m.rootSans.length === 0 && sans.length === 0 && <li className="openings-line-root">The starting position</li>}
        {sans.map((san, i) => {
          const ply = i + 1; // the ply this move reaches
          const before = rootPlies + i; // half-moves played before it since the start of the game
          const white = before % 2 === 0;
          const num = white ? `${before / 2 + 1}.` : i === 0 ? `${Math.floor(before / 2) + 1}...` : null;
          const current = ply === walk.viewPly;
          const junction = walk.junctionPlies.includes(ply);
          return (
            <li key={ply}>
              {num && <span className="openings-line-num" aria-hidden>{num}</span>}
              <button
                type="button"
                onClick={() => walk.goTo(ply)}
                aria-current={current ? 'step' : undefined}
                aria-label={`${num ?? ''}${san}${junction ? ', a junction' : ''}`}
                data-on={current || undefined}
                data-junction={junction || undefined}
                className="openings-line-move"
              >
                {san}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function LearnMovesCard({ m }: { m: OpeningTrainerModel }) {
  const { walk, view, ours, chosen, alternative, alsoTheory, atLatest, introDone } = m;

  let title = ours ? 'Your move here' : 'Opponent replies';
  let body: React.ReactNode = null;
  if (walk.error && !view) {
    title = 'This line';
    body = <p className="text-muted-foreground">The moves could not be loaded.</p>;
  } else if (!view) {
    body = null;
  } else if (walk.lineEnds) {
    title = 'End of the line';
    body = (
      <div className="flex flex-col gap-[0.4em]">
        <p className="text-foreground">
          {walk.repetition
            ? 'This position came up earlier in the line. The moves repeat, so the line ends here.'
            : walk.coveredBefore
              ? 'You have covered this position already, through another move order.'
              : 'The book ends here. This line is done.'}
        </p>
        {walk.complete && <p className="text-muted-foreground">You have played through the whole repertoire.</p>}
      </div>
    );
  } else if (ours) {
    body = (
      <div className="flex flex-col gap-[0.3em]">
        {chosen && (
          /* Owner, 2026-11-12: the move is played by clicking it here too, as the replies are. */
          <button
            type="button"
            onClick={() => {
              introDone();
              if (!atLatest && walk.line[walk.viewPly] === chosen.move) walk.goTo(walk.viewPly + 1);
              else walk.play(chosen.move);
            }}
            aria-label={`Play ${chosen.san}`}
            className={ROW}
            data-trainer-move
          >
            <span className="inline-flex min-w-0 items-center gap-[0.5em]">
              <MoveMarker role="chosen" />
              <span className="font-semibold text-foreground">{chosen.san}</span>
            </span>
            <span className="inline-flex items-center gap-[0.3em]">
              <span className="tabular-nums">{gamesShare(chosen, ' of games')}</span>
              <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
            </span>
          </button>
        )}
        {alternative && (
          /* #179: where the chosen line repeats a position, a playable move that avoids it. */
          <>
            <span className={GROUP}>Also playable: avoids a repetition later in the line</span>
            <button type="button" onClick={() => walk.play(alternative.move)} aria-label={`Play ${alternative.san}`} className={ROW} data-trainer-move>
              <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                <MoveMarker role="alternative" />
                <span className={walk.isMoveDone(alternative) ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}>{alternative.san}</span>
                {walk.isMoveDone(alternative) && <Check className="text-success" aria-label="done" />}
              </span>
              <span className="inline-flex items-center gap-[0.3em]">
                <span className="tabular-nums">{gamesShare(alternative)}</span>
                <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
              </span>
            </button>
          </>
        )}
        {alsoTheory.length > 0 && (
          <>
            <span className={GROUP}>Also theory, not in this repertoire</span>
            {alsoTheory.map((t) => (
              <span key={t.move} className={THEORY_ROW}>
                <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                  <MoveMarker role="other" />
                  <span>{t.san}</span>
                </span>
                <span className="tabular-nums">{gamesShare(t)}</span>
              </span>
            ))}
          </>
        )}
      </div>
    );
  } else {
    body = (
      <div className="flex flex-col">
        {/* D9 (owner: "jump to another reply"): every row plays its reply; say so where it matters. */}
        {view.position.junction && (
          <span className="move-group-label mb-[0.2em] px-[0.3em] text-[0.86em] text-muted-foreground">Choose a reply, or press Next.</span>
        )}
        {walk.order.map((r) => {
          const isDone = walk.isMoveDone(r);
          // The reply already next in the line steps forward into it rather than replaying it.
          const isNextInLine = !atLatest && walk.line[walk.viewPly] === r.move;
          return (
            <button
              key={r.move}
              type="button"
              onClick={() => (isNextInLine ? walk.goTo(walk.viewPly + 1) : walk.play(r.move))}
              aria-label={`Play ${r.san}`}
              className={ROW}
              data-trainer-move
            >
              <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                <MoveMarker role={r.main === false ? 'sideline' : 'main'} />
                <span className={isDone ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}>{r.san}</span>
                {isDone && <Check className="text-success" aria-label="done" />}
                {r.main === false && <span className="text-[0.8em] text-muted-foreground">sideline</span>}
              </span>
              <span className="inline-flex items-center gap-[0.3em]">
                <span className="tabular-nums">{gamesShare(r)}</span>
                <ChevronRight className="opacity-40 group-hover:opacity-100" aria-hidden />
              </span>
            </button>
          );
        })}
        {walk.uncovered.length > 0 && (
          <>
            <span className={GROUP}>Also theory, rarely played, not in this repertoire</span>
            {walk.uncovered.map((t) => (
              <span key={t.move} className={THEORY_ROW}>
                <span className="inline-flex min-w-0 items-center gap-[0.5em]">
                  <MoveMarker role="other" />
                  <span>{t.san}</span>
                </span>
                <span className="tabular-nums">{gamesShare(t)}</span>
              </span>
            ))}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="openings-panel-second" data-trainer-second data-fixed>
      <ThisLine m={m} />
      {body && (
        <div className="openings-moves">
          <span className="openings-eyebrow">{title}</span>
          <WorkspaceList label={title}>{body}</WorkspaceList>
        </div>
      )}
    </div>
  );
}
