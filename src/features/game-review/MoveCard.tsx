/**
 * #761 E2: the card of the move on the board, in the review column where the folded moves leave room (owner D1,
 * 2026-12-09). The opening trainer's look: the reasons with their kind markers, a press on one shows its marks on the
 * board. A mistake leads with what it allowed and never lists its own reasons (D3). Wordings: drafts for the owner.
 */
import { Hand } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { ReasonList } from '@/features/openings/components/ReasonList';
import { MoveClassIcon } from '@/components/game-analysis/MoveClassIcon';
import type { ClassKey } from '@/components/game-analysis/reportView';
import type { MoveCardState } from './useMoveCard';

export const CARD_TEXT = {
  why: 'Why this move',
  better: 'Better move',
  betterWhy: (san: string) => `Why ${san} is better`,
  loading: 'Explaining the move...',
  error: 'The explanation could not be loaded.',
  waiting: 'Each move is explained once the report is ready.',
  start: 'Step through the game to see why each move was played.',
  noReason: 'No reasons to show for this move.',
  cue: 'Tap a reason to see it on the board.',
} as const;

const CLASS_NAME: Record<ClassKey | 'book', string> = {
  brilliant: 'Brilliant', best: 'Best', excellent: 'Excellent', good: 'Good', book: 'Book',
  inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder', severe_blunder: 'Severe Blunder',
};

/* The comment from the move's class (owner, 2026-12-09: approved, with a few wordings each so it does not repeat).
   Picked by the move's number, so a move always reads the same and two moves in a row read differently. */
export const CLASS_LINES: Record<ClassKey | 'book', readonly string[]> = {
  brilliant: [
    'A brilliant move. It gives up material and is still the best move here.',
    'A brilliant move. The material it gives up is well spent.',
    'A brilliant move. It looks like it loses material, but it is the right move.',
  ],
  best: [
    'The best move in this position.',
    'This is the best move here.',
    'The strongest move on the board.',
    'Exactly right. No move is better here.',
  ],
  excellent: [
    'An excellent move, nearly as strong as the best one.',
    'An excellent move. Only the best move is a little stronger.',
    'A very strong move, close to the best.',
  ],
  good: [
    'A good move, though a stronger one was available.',
    'A good move. There was a slightly better one.',
    'A solid move, but not the strongest.',
  ],
  book: [
    'A known opening move.',
    'An opening move played many times before.',
    'A standard move in this opening.',
  ],
  inaccuracy: [
    'An inaccuracy. It gives away a little.',
    'An inaccuracy. A better move was available.',
    'Not the most precise move. It gives away a little.',
  ],
  mistake: [
    'A mistake. It gives away a lot.',
    'A mistake. The position gets much worse after it.',
    'A mistake. It hands the opponent a real chance.',
  ],
  blunder: [
    'A blunder. It can cost the game.',
    'A blunder. It gives away far too much.',
    'A serious error. It can decide the game.',
  ],
  severe_blunder: [
    'A serious blunder. It turns the game around.',
    'A very costly blunder. It changes the whole game.',
    'A serious blunder. Everything changes after it.',
  ],
};

/** The comment for a move: one of its class's wordings, chosen by the move's index in the game. */
export function classLine(classKey: ClassKey | 'book', ply: number): string {
  const lines = CLASS_LINES[classKey];
  return lines[((ply % lines.length) + lines.length) % lines.length];
}


/** Which reason the board shows: the move's own, or the better move's. */
export type ActiveReason = { list: 'played' | 'better'; index: number } | null;

/**
 * THE HAND CUE (owner, 2026-12-13): the reasons can be pressed and each draws its marks on the board, but nothing said
 * so. The homepage's band, until the reader presses one: `show`; `fading` folds it away (CSS: the height shrinks to
 * nothing over a quarter second) on
 * the move it was pressed on, so the reasons slide up instead of jumping, and no space stays (owner, 2026-12-15).
 */
export type ReasonCue = 'show' | 'fading' | null;

export function MoveCard({ label, ply, classKey, state, evalText = null, bestSan, bestMove = null, bestLine = null, active, onSelect, reportReady, cue = null }: {
  /** "30. f4", or null at the start position. */
  label: string | null;
  /** The move's index in the game, which picks the comment's wording. */
  ply: number;
  classKey: ClassKey | 'book' | null;
  /** The evaluation after the move, White's side ("+0.15", "M3"), from the report. */
  evalText?: string | null;
  state: MoveCardState;
  bestSan: string | null;
  /** The best move with its number ("23...Rxc4") when the move played was not it, from the report. */
  bestMove?: string | null;
  /** SF's line from the position before the move, starting with the best move ("29...Rxh3 30.gxh3 Qxh3"), or null. */
  bestLine?: string | null;
  active: ActiveReason;
  onSelect: (a: ActiveReason) => void;
  reportReady: boolean;
  cue?: ReasonCue;
}) {
  if (!label) return <p className="move-card-note" data-move-card="start">{CARD_TEXT.start}</p>;
  /* An endgame move has no reasons yet (#545): its section is left out, never a line saying so (owner, 2026-12-09). */
  const endgame = state.status === 'ready' && state.card.stage === 'endgame';
  const hasReasons = state.status === 'ready'
    && ((state.card.played?.length ?? 0) > 0 || (!!bestSan && (state.card.better?.reasons.length ?? 0) > 0));
  /* LAYOUT C (owner, 2026-12-13, chosen of four drawn with Fable and Codex): the verdict as one band in the move's
     class colour (the move, its class, the comment, and what a mistake allowed); the explanation in an inset panel
     whose heading names the move it explains, so a better move's reasons never read as the played move's. */
  const mistakeLike = classKey === 'mistake' || classKey === 'blunder' || classKey === 'severe_blunder';
  /* "This gives away too much." is the fallback when the line names nothing; the comment already says it. */
  const allowed = state.status === 'ready' && state.card.allowed && state.card.allowed.kind !== 'generic' ? state.card.allowed.text : null;
  const cueRow = cue && hasReasons && (
    <p className="move-card-cue" data-move-card-cue={cue} aria-hidden={cue === 'fading' || undefined}>
      <Hand aria-hidden />
      {CARD_TEXT.cue}
    </p>
  );
  /* SF'S LINE (owner, 2026-12-13): in the verdict band, for every move that was not the best (2026-12-15: it was in the
     Better move panel when there was one). */
  const lineRow = bestLine && classKey && classKey !== 'best' && classKey !== 'brilliant' && classKey !== 'book'
    ? <p className="move-card-line" data-move-card-line><span className="move-card-line-label">Best line</span> {bestLine}</p>
    : null;
  const betterHead = (san: string) => (
    <div className="move-card-panel-head">
      <span className="move-card-label">{CARD_TEXT.better}</span>
      <span className="move-card-san">{san}</span>
    </div>
  );
  return (
    <div className="move-card" data-move-card={state.status}>
      <div className="move-card-verdict" data-class={classKey ?? undefined}>
        <div className="move-card-head">
          <span className="move-card-move">{label}</span>
          {/* The evaluation beside the class (owner, 2026-12-15, as chess.com's "+0.15"): White's side, after the move. */}
          {evalText && <span className="move-card-eval tabular-nums" data-move-card-eval>{evalText}</span>}
          {classKey && (
            <span className="move-card-class">
              {classKey !== 'book' && <MoveClassIcon classKey={classKey} size={16} />}
              {CLASS_NAME[classKey]}
            </span>
          )}
        </div>
        {/* FIXED AREAS (owner, 2026-12-14: "keeps moving based on the content of each section"): the comment, what a
            mistake allowed and the best line share a body that always holds four lines, so the explanation below it
            starts at the same place on every move (measured: the band was 78-157 px, the panel jumped up to 79 px). */}
        <div className="move-card-body" data-move-card-body>
        {classKey && (
          <p className="move-card-comment" data-move-card-comment>
            {classLine(classKey, ply)}
            {/* THE BEST MOVE NAMED (owner, 2026-12-13: "a bit frustrating not knowing each time what other move the
                commentary means"): after the comment of every move that was not the best, also when a Better move panel
                below names it (owner: say it in the comment every time). */}
            {bestMove
              && classKey !== 'best' && classKey !== 'brilliant' && classKey !== 'book'
              && <span className="move-card-best" data-move-card-best> (best move: {bestMove})</span>}
          </p>
        )}
        {allowed && <p className="move-card-allowed" data-move-card-allowed>{allowed}</p>}
        {/* SF's line in the verdict always (owner, 2026-12-15): in the Better move panel it put that panel's reasons a
            line lower than Why this move's. */}
        {lineRow}
        </div>
      </div>
      {/* ONLY THE EXPLANATION SCROLLS (owner, 2026-12-15): the verdict above stays put, the scrollbar starts at the panels. */}
      <WorkspaceList label="Explanation">
      <div className="move-card-explain">
      {!reportReady && <p className="move-card-note">{CARD_TEXT.waiting}</p>}
      {/* The panel and its heading hold their place while the move is explained, so nothing jumps as each move loads
          (owner); a mistake's heading is the better move's from the start (it has no reasons of its own). */}
      {reportReady && state.status === 'loading' && (
        <section className="move-card-panel" aria-label={mistakeLike && bestSan ? CARD_TEXT.betterWhy(bestSan) : CARD_TEXT.why}>
          {mistakeLike && bestSan ? betterHead(bestSan) : <div className="move-card-panel-head"><span className="move-card-label">{CARD_TEXT.why}</span></div>}
          <p className="move-card-note" role="status">{CARD_TEXT.loading}</p>
        </section>
      )}
      {reportReady && state.status === 'error' && <p className="move-card-note" role="alert">{CARD_TEXT.error}</p>}
      {reportReady && state.status === 'ready' && (
        <>
          {state.card.played && !(endgame && state.card.played.length === 0) && (
            <section className="move-card-panel" aria-label={CARD_TEXT.why}>
              <div className="move-card-panel-head"><span className="move-card-label">{CARD_TEXT.why}</span></div>
              {cueRow}
              <ReasonList reasons={state.card.played} empty={CARD_TEXT.noReason}
                active={active?.list === 'played' ? active.index : null}
                onSelect={(i) => onSelect(active?.list === 'played' && active.index === i ? null : { list: 'played', index: i })} />
            </section>
          )}
          {state.card.better && bestSan && (
            <section className="move-card-panel" aria-label={CARD_TEXT.betterWhy(bestSan)}>
              {betterHead(bestSan)}
              {!state.card.played?.length && cueRow}
              {!(endgame && state.card.better.reasons.length === 0) && <ReasonList reasons={state.card.better.reasons} empty={CARD_TEXT.noReason}
                active={active?.list === 'better' ? active.index : null}
                onSelect={(i) => onSelect(active?.list === 'better' && active.index === i ? null : { list: 'better', index: i })} />}
            </section>
          )}
        </>
      )}
      </div>
      </WorkspaceList>
    </div>
  );
}
