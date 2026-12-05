/**
 * Train in a line, in the one panel (plan C4-C5, the owner's mock).
 *
 * The Master's card holds today's Training card: the move just played with whose it was, the status (your move, right,
 * the playable alternative, other book, outside the book with its grade, revealed), the hints, the opponent's reasons,
 * the line's result (trained, comes back, being saved) and why the line ended. The second card is the progress row
 * (what is trained, how far, Pause, Stop) over the line played. The action row changes by state and never moves: Hint
 * and Reveal at our turn (held, greyed, while the opponent replies), Continue with or Try again on another book move,
 * Try again and Reveal the move outside the book, Play the move once revealed, Next line at the end.
 *
 * Today's words, with "opponent" for "their" (#729).
 */
import { useEffect, useRef } from 'react';
import { scrollRowTo } from './lineRowScroll';
import { Check, ChevronRight, Eye, Flag, Lightbulb, Pause, RotateCcw, Square } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { buildPositionHref } from '@/lib/positionDeepLink';
import { ReasonList } from '../components/ReasonList';
import { NO_REASON, lineText } from '../model/trainerText';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { percent } from '../training/score';
import { KNOWN_TITLE } from './TrainIdle';
import { MasterSays } from './LearnMasterCard';

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

export function TrainLineMaster({ m }: { m: OpeningTrainerModel }) {
  const { lineScore, tStatus, train, tRep, tLastLabel, tLastExpl, tShowReasons, showingHints, missedText, gradeText, outside, tAfter, tOrientation, activeReason, pickReason } = m;
  const last = train.last;
  const head = last && tLastLabel ? (
    <span className="openings-move-head">
      <b>{tLastLabel}</b>
      <span>{last.ours ? (tStatus.kind === 'right' ? 'right' : 'your move') : "opponent's move"}{!last.ours && tStatus.kind === 'your-move' ? '. Your move.' : ''}</span>
    </span>
  ) : null;

  let bubble: React.ReactNode = head;
  let under: React.ReactNode = null;
  switch (tStatus.kind) {
    case 'loading': bubble = 'Loading the repertoire.'; break;
    case 'error':
      bubble = 'The repertoire could not be loaded.';
      under = <button type="button" onClick={train.reload} className="openings-text-link self-start">Try again</button>;
      break;
    case 'your-move':
      if (!last) bubble = `${tRep?.name ?? ''}${tRep?.rootSan.length ? `, after ${lineText(tRep.rootSan)}` : ''}. Play the repertoire's move.`;
      break;
    case 'their-move':
      bubble = <>{head}<span className="openings-bubble-sub">The opponent's reply comes next.</span></>;
      break;
    case 'right':
      bubble = <>{head}<span className="openings-bubble-sub">{tStatus.move.flag === 2 ? 'Right, the playable alternative. The opponent\'s reply comes next.' : "Right. The opponent's reply comes next."}</span></>;
      break;
    case 'other-book':
      bubble = `${tStatus.played.san} is theory, but not this repertoire's line. The repertoire plays ${tStatus.chosen.san}.`;
      break;
    case 'outside':
      bubble = 'That move is not in the book.';
      under = (
        <div className="flex flex-col gap-[0.3em]">
          <p className={outside.grade ? 'text-foreground' : 'text-muted-foreground'} aria-live="polite">{gradeText}</p>
          {tAfter && (
            /* F7: analyse the move, or play on from it against the engine, each in a new tab; the trainer waits here. */
            <p className="flex gap-[1.2em] text-[0.92em]">
              <a href={buildPositionHref('/analysis', tAfter.fen, tOrientation, 'opening')} target="chessplaybook-analysis" className="openings-text-link">Analyse it</a>
              <a href={buildPositionHref('/play', tAfter.fen, tOrientation, 'opening')} target="chessplaybook-play" className="openings-text-link">Play on</a>
            </p>
          )}
        </div>
      );
      break;
    case 'revealed':
      bubble = `The repertoire plays ${tStatus.chosen.san}. Play it on the board.`;
      break;
    case 'line-end': {
      under = (
        <div className="flex flex-col gap-[0.4em]" aria-live="polite">
          {train.lineResult === true && (
            <div className="openings-result" data-trainer-result="trained">
              <span className="inline-flex items-center gap-[0.4em] font-semibold text-link"><Check aria-hidden />Line trained</span>
              <span>Every move was right first time. You know this line 100%.</span>
            </div>
          )}
          {train.lineResult === false && (
            <div className="openings-result" data-trainer-result="again">
              <span className="inline-flex items-center gap-[0.4em] font-semibold text-link"><RotateCcw aria-hidden />This line will come back</span>
              <span>{lineScore != null && <>You know this line {percent(lineScore)}. </>}{missedText || 'Not every move was right first time.'}</span>
            </div>
          )}
          {train.lineResult === null && <p className="text-muted-foreground" data-trainer-result="saving">Saving the line.</p>}
          {focusDone(m) && (
            <p className="text-foreground" data-trainer-focus-done>{m.sess.session?.focus === 'review' ? 'Nothing else is due for review today.' : 'Every mistake is put right.'} Press Finish to end the session.</p>
          )}
        </div>
      );
      break;
    }
    default: break;
  }

  if (m.suggestGuide) {
    under = (
      <>
        {under}
        <button type="button" onClick={() => m.openGuide('principles', 'master')} className="openings-text-link self-start text-[0.92em]" data-trainer-suggest>
          Refresh: Opening principles
        </button>
      </>
    );
  }

  return (
    <div className="openings-panel-master" data-trainer-master>
      {bubble && <MasterSays m={m}>{bubble}</MasterSays>}
      {/* At a line's end the last move's reasons come first, then the result; the end itself is marked in the line
          played, after its last move (owner, 2026-12-05). */}
      {tStatus.kind !== 'line-end' && under}
      {showingHints && (
        /* E4: the hints, least pointing first; quiet, nothing on the board moves. */
        <div className="openings-result openings-hints" aria-live="polite" data-trainer-hints>
          <span className="inline-flex items-center gap-[0.4em] font-semibold text-link"><Lightbulb aria-hidden />{train.hints.length > 1 ? 'Hints' : 'Hint'}</span>
          <ul className="flex flex-col gap-[0.4em]">
            {train.hints.map((h, i) => <li key={i} className="font-medium text-foreground">{h}</li>)}
          </ul>
        </div>
      )}
      {tShowReasons && !showingHints && (
        <div className="openings-reasons" data-trainer-reason data-sized={tStatus.kind === 'line-end' || undefined}>
          <WorkspaceList label="Reasons for the move">
            <ReasonList reasons={(tLastExpl?.r ?? []).map((r) => ({ key: r.k, text: r.t }))} empty={NO_REASON} active={activeReason} onSelect={pickReason} />
          </WorkspaceList>
        </div>
      )}
      {tStatus.kind === 'line-end' && under}
    </div>
  );
}

/** Why a training line ended, in today's words. */
function endWhy(m: OpeningTrainerModel) {
  const r = m.train.here?.endReason;
  return r === 'repetition' ? 'The position repeats one from earlier in the line.'
    : r === 'level' ? `You chose lines to move ${m.level}.`
    : r === 'scope' ? 'The main line ends here; the sidelines go further.' : 'The book ends here.';
}

/** The progress row (what is trained, how far, Pause and Stop) over the line played; at a line's end, the end. */
export function TrainProgress({ m }: { m: OpeningTrainerModel }) {
  const { sess, train, dueNow, mistakesHere, scopeScore, scopeLabel, fromLabel, tRootPlies, tBrowse, tStatus, levels, level } = m;
  const ended = tStatus.kind === 'line-end';
  const s = sess.session!;
  const what = s.focus === 'review'
    ? <><b>Review</b> <span className="text-muted-foreground">· {dueNow.length ? `${plural(dueNow.length, 'position')} left` : 'done for today'}</span></>
    : s.focus === 'mistakes'
      ? <><b>My mistakes</b> <span className="text-muted-foreground">· {mistakesHere.length ? `${plural(mistakesHere.length, 'position')} left` : 'all put right'}</span></>
      : <><b>{scopeLabel(s.scope)}</b>{levels && level !== null && <> to move {level}</>} {scopeScore?.[s.scope] != null && <span className="text-muted-foreground" title={KNOWN_TITLE}>· {percent(scopeScore[s.scope]!)} known</span>}</>;
  const sans = train.line.map((x) => x.san);
  const fromText = fromLabel(train.fromLine);
  // Past three rows the line scrolls: the newest move stays in view (measured: at a line's end it was below the row).
  const rowRef = useRef<HTMLOListElement>(null);

  // At a line's end the moves can be pressed: the board shows the position after the move (owner, 2026-12-04).
  const shown = tBrowse ? tBrowse.ply - 1 : sans.length - 1;
  // In view: the move on the board, or at a line's end the end mark after the last move.
  const inView = ended && shown === sans.length - 1 ? sans.length : shown;
  useEffect(() => { const r = rowRef.current; scrollRowTo(r, r?.children[inView] as HTMLElement | null); }, [inView, sans.length]);
  return (
    <div className="openings-panel-second openings-summary" data-trainer-second>
      <div className="openings-summary-row" data-trainer-progress>
        <span className="min-w-0">{what}</span>
        <span className="inline-flex shrink-0 gap-[0.9em]">
          <button type="button" onClick={() => sess.pause(train.ucis)} disabled={sess.busy} className="openings-text-link inline-flex items-center gap-[0.25em] disabled:opacity-50">
            <Pause aria-hidden className="h-[1em] w-[1em]" />Pause
          </button>
          <button type="button" onClick={sess.stop} disabled={sess.busy} className="openings-text-link inline-flex items-center gap-[0.25em] disabled:opacity-50">
            <Square aria-hidden className="h-[1em] w-[1em]" />Stop
          </button>
        </span>
      </div>
      {fromText && <span className="truncate text-[0.92em] text-muted-foreground">From {fromText}</span>}
      {sans.length > 0 ? (
        <ol ref={rowRef} className="openings-line-row" aria-label="The line played" data-trainer-line data-workspace-list>
          {sans.map((san, i) => {
            const before = tRootPlies + i;
            const num = before % 2 === 0 ? `${before / 2 + 1}.` : i === 0 ? `${Math.floor(before / 2) + 1}...` : null;
            return (
              <li key={i}>
                {num && <span className="openings-line-num" aria-hidden>{num}</span>}
                {tBrowse ? (
                  <button
                    type="button"
                    onClick={() => tBrowse.goTo(i + 1)}
                    aria-current={i === shown ? 'step' : undefined}
                    className="openings-line-move"
                    data-on={i === shown || undefined}
                  >
                    {san}
                  </button>
                ) : (
                  <span className="openings-line-move" data-on={i === shown || undefined}>{san}</span>
                )}
              </li>
            );
          })}
          {ended && (
            <li className="openings-line-end" data-trainer-end>
              <Flag aria-hidden className="h-[1em] w-[1em] self-center text-link" />
              <span><span className="font-semibold text-foreground">End of the line.</span> <span className="text-muted-foreground">{endWhy(m)}</span></span>
            </li>
          )}
        </ol>
      ) : <span className="text-[0.92em] text-muted-foreground">The moves you play appear here.</span>}
      {sess.saveError && <p className="text-[0.86em] text-destructive">{sess.saveError}</p>}
    </div>
  );
}

/**
 * C6: a session of mistakes or of positions due, with none left (put right during this session): its last line ends it,
 * as Next line would only replay lines already right.
 */
function focusDone(m: OpeningTrainerModel) {
  const f = m.sess.session?.focus;
  return (f === 'mistakes' && m.mistakesHere.length === 0) || (f === 'review' && m.dueNow.length === 0);
}

/** The action row in a line, by state. Hint and Reveal hold their place while the opponent replies. */
export function TrainLineActions({ m }: { m: OpeningTrainerModel }) {
  const { tStatus, train } = m;
  const row = (children: React.ReactNode) => <div className="openings-actions" data-trainer-actions>{children}</div>;
  switch (tStatus.kind) {
    case 'other-book':
      return row(<>
        <button type="button" onClick={train.tryAgain} className="card-btn w-full"><RotateCcw aria-hidden />Try again</button>
        <button type="button" onClick={train.playChosen} className="card-btn card-btn-primary w-full">Continue with {tStatus.chosen.san}</button>
      </>);
    case 'outside':
      return row(<>
        <button type="button" onClick={train.reveal} className="card-btn w-full"><Eye aria-hidden />Reveal the move</button>
        <button type="button" onClick={train.tryAgain} className="card-btn card-btn-primary w-full"><RotateCcw aria-hidden />Try again</button>
      </>);
    case 'revealed':
      return row(<button type="button" onClick={train.playChosen} className="card-btn card-btn-primary w-full">Play {tStatus.chosen.san}</button>);
    case 'line-end':
      return row(<>
        <button type="button" onClick={train.lineAgain} className="card-btn w-full"><RotateCcw aria-hidden />Train it again</button>
        {focusDone(m) ? (
          <button type="button" onClick={m.sess.stop} disabled={m.sess.busy} className="card-btn card-btn-primary w-full disabled:opacity-50"><Check aria-hidden />Finish</button>
        ) : (
          <button type="button" onClick={train.nextLine} className="card-btn card-btn-primary w-full">Next line<ChevronRight aria-hidden /></button>
        )}
      </>);
    case 'error':
      return null;
    default: {
      const ours = tStatus.kind === 'your-move';
      return row(<>
        <button type="button" onClick={train.hint} disabled={!ours || !train.moreHints} className="card-btn w-full disabled:opacity-50">
          <Lightbulb aria-hidden />
          {train.hints.length ? 'Another hint' : 'Hint'}
        </button>
        <button type="button" onClick={train.reveal} disabled={!ours} className="card-btn w-full disabled:opacity-50">
          <Eye aria-hidden />
          Reveal
        </button>
      </>);
    }
  }
}
