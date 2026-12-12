/**
 * Train before Start, in the one panel (plan C2, the owner's mock): the Master says what Start does and how he picks,
 * one summary row says what the next session trains ("Next: Due for review · 6 positions") with Change, and one Start.
 * Paused: where the player stopped, Resume and Start new.
 *
 * What Start trains is `pickNext`'s, unless the player chose in Change (C3): that choice wins for this opening until it
 * changes, and is not stored. Until the training state and the repertoire have loaded the row says "Loading." and Start
 * waits, so the row never says one thing and then another.
 */
import { ChevronRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AskBuyer } from '@/features/premium/AskBuyer';
import { dailyLimitMessage } from '@/services/freePlanLimit';
import { BEFORE_START_NOTE, beforeStart } from './panelLines';
import type { TrainingFocus, TrainingScope } from '../services/openingsApi';
import { pickNext, type NextPick } from '../training/pickNext';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { percent } from '../training/score';
import { MasterSays } from './LearnMasterCard';
import { TrainRecap } from './TrainChange';

export type TrainChoice = { scope: TrainingScope; focus: TrainingFocus | null };

/** What Start does now: the player's choice from Change, else the trainer's pick. null while loading. */
export function nextSession(m: OpeningTrainerModel, chosen: TrainChoice | null): { pick: NextPick; fresh: NextPick } | null {
  const { train, sess, dueNow, mistakesHere, fromLines } = m;
  if (!train.data || !sess.state) return null;
  const input = { open: !!sess.resumable, due: dueNow.length, mistakes: mistakesHere.length, lastScope: sess.state.lastScope };
  const auto = pickNext(input, fromLines);
  // "Start new" beside Resume: what a session would train were nothing open
  const autoFresh = pickNext({ ...input, open: false }, fromLines);
  const mine: NextPick | null = chosen ? { kind: 'start', ...chosen } : null;
  return {
    pick: auto.kind === 'resume' ? auto : mine ?? auto,
    fresh: mine ?? autoFresh,
  };
}


export function TrainIdleMaster({ m, next }: { m: OpeningTrainerModel; next: ReturnType<typeof nextSession> }) {
  const name = m.tRep?.name ?? m.rep?.name ?? '';
  return (
    <div className="openings-panel-master" data-trainer-master>
      {/* C6: at the free plan's limit he says so (the limit's own sentence, never when it comes back: owner, 2026-11-28). */}
      <MasterSays m={m}>
        {m.refusedLimit ? dailyLimitMessage(m.refusedLimit)
          : beforeStart(name)}
      </MasterSays>
      {m.refusedLimit ? (
        m.sess.resumable && !m.refusedResume && <p className="openings-master-note">You can still finish the session you paused.</p>
      ) : (
        <p className="openings-master-note">{BEFORE_START_NOTE}</p>
      )}
      <TrainRecap m={m} startTrainsMistakes={next?.pick.kind === 'start' && next.pick.focus === 'mistakes'} />
    </div>
  );
}

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

/** What "N% known" is, on hover. */
export const KNOWN_TITLE = 'Your moves scored 1 right first time, 0.5 on the second try or with a hint, 0 when shown or after more tries; a move not played yet counts 0. The moves you are most likely to meet count most.';

/** The summary row: what the next session trains, the position trained from, Change. */
export function TrainSummary({ m, next, onChange }: {
  m: OpeningTrainerModel;
  next: ReturnType<typeof nextSession>;
  onChange: () => void;
}) {
  const { sess, dueNow, mistakesHere, scopeScore, fromLines, fromLabel, from, leaveFrom, scopeLabel, reviewWhen, levels, level, tStatus, train, user, repertoireId } = m;
  let what: React.ReactNode;
  if (tStatus.kind === 'error') {
    what = <>The repertoire could not be loaded.{' '}<button type="button" onClick={train.reload} className="openings-text-link">Try again</button></>;
  } else if (!next) {
    what = sess.loadError ? 'Your saved progress could not be loaded.' : 'Loading.';
  } else if (next.pick.kind === 'resume' && sess.resumable) {
    what = `You paused in ${scopeLabel(sess.resumable.scope)}, ${plural(sess.resumable.currentLine.length, 'move')} into a line.`;
  } else if (next.pick.kind === 'none') {
    what = 'No lines go through this position.';
  } else if (next.pick.kind === 'start') {
    const { scope, focus } = next.pick;
    if (focus === 'review') {
      what = dueNow.length
        ? <>Next: <b>Due for review</b> <span className="text-muted-foreground">· {plural(dueNow.length, 'position')}</span></>
        : <>Review: <span className="text-muted-foreground">next {sess.nextReviewAt ? reviewWhen(sess.nextReviewAt) : 'later'}</span></>;
    } else if (focus === 'mistakes') {
      what = mistakesHere.length
        ? <>Next: <b>My mistakes</b> <span className="text-muted-foreground">· {plural(mistakesHere.length, 'position')}</span></>
        : <>Next: <b>My mistakes</b> <span className="text-muted-foreground">· all put right</span></>;
    } else {
      const lines = fromLines ? fromLines[scope] : null;
      const sc = scopeScore?.[scope];
      what = (
        <>Next: <b>{scopeLabel(scope)}</b>{levels && level !== null && <> to move {level}</>}{' '}
          <span className="text-muted-foreground" title={KNOWN_TITLE}>
            · {lines !== null ? (lines ? plural(lines, 'line') : 'no lines here') : sc != null ? `${percent(sc)} known` : ''}
          </span>
        </>
      );
    }
  }
  const fromText = fromLabel(from);
  return (
    <div className="openings-panel-second openings-summary" data-trainer-second>
      {fromText && (
        <div className="openings-summary-row">
          <span className="min-w-0 truncate">From {fromText}</span>
          <button type="button" onClick={leaveFrom} className="openings-text-link shrink-0 font-normal">Whole repertoire</button>
        </div>
      )}
      <div className="openings-summary-row" data-trainer-next>
        <span className="min-w-0">{what}</span>
        {next && !(next.pick.kind === 'resume') && (
          <button type="button" onClick={onChange} className="openings-text-link shrink-0" data-trainer-change-open>
            Change
          </button>
        )}
      </div>
      {sess.loadError && (
        <p className="text-[0.86em] text-destructive">
          You can still train.{' '}
          <button type="button" onClick={sess.retry} className="text-link hover:underline">Try again</button>
        </p>
      )}
      {sess.saveError && <p className="text-[0.86em] text-destructive">{sess.saveError}</p>}
      {/* Soft accounts: offered when progress has just been saved, never blocking (today's view's line). */}
      {sess.justEnded && !user && (
        <p className="text-[0.86em] text-foreground" data-trainer-signin>
          Your progress lives on this device.{' '}
          <Link to={`/login#returnTo=${encodeURIComponent(`/openings#mode=train&repertoire=${repertoireId}`)}`} className="openings-text-link">Sign in</Link>
          {' '}and it follows you.
        </p>
      )}
    </div>
  );
}

/** Start, or Resume and Start new when a session is paused. */
export function TrainIdleActions({ m, next }: { m: OpeningTrainerModel; next: ReturnType<typeof nextSession> }) {
  const { sess, dueNow, mistakesHere, refusedLimit, refusedResume, limitPlan, limitCountry, limitBuy, setLimitBuy, toPremium, refusedButton } = m;
  /*
    C6, the free plan's refusal (#472, as today's view): the refused button becomes Buy at the visitor's own price, never
    a dead button; a Resume of today's session stays free and takes the row whole.
  */
  const buyer = refusedLimit && limitPlan ? (
    <AskBuyer key={limitPlan.key} plan={limitPlan} country={limitCountry ?? null} place="opening_button" onChange={setLimitBuy} onFailed={toPremium} />
  ) : null;
  const buy = (
    <button type="button" onClick={limitBuy?.onBuy ?? toPremium} disabled={sess.busy} data-limit-buy="" className="card-btn card-btn-primary w-full disabled:opacity-50">
      {refusedButton}
    </button>
  );
  if (refusedLimit && (next?.pick.kind === 'resume' || sess.resumable)) {
    return (
      <div className="openings-actions" data-trainer-actions>
        {buyer}
        {refusedResume ? buy : (
          <button type="button" onClick={sess.resume} disabled={sess.busy} className="card-btn card-btn-primary w-full disabled:opacity-50">
            <Play aria-hidden />
            Resume
          </button>
        )}
      </div>
    );
  }
  if (refusedLimit) return <div className="openings-actions" data-trainer-actions>{buyer}{buy}</div>;
  const startable = (p: NextPick) => p.kind === 'start'
    && (p.focus === 'review' ? dueNow.length > 0 : p.focus === 'mistakes' ? mistakesHere.length > 0 : true);
  if (next?.pick.kind === 'resume') {
    return (
      <div className="openings-actions" data-trainer-actions>
        <button type="button" onClick={sess.resume} disabled={sess.busy} className="card-btn card-btn-primary w-full disabled:opacity-50">
          <Play aria-hidden />
          Resume
        </button>
        <button
          type="button"
          onClick={() => next.fresh.kind === 'start' && sess.startWith({ scope: next.fresh.scope, focus: next.fresh.focus })}
          disabled={sess.busy || !startable(next.fresh)}
          className="card-btn w-full disabled:opacity-50"
        >
          Start new
          <ChevronRight aria-hidden />
        </button>
      </div>
    );
  }
  const p = next?.pick;
  return (
    <div className="openings-actions" data-trainer-actions>
      <button
        type="button"
        onClick={() => p && p.kind === 'start' && sess.startWith({ scope: p.scope, focus: p.focus })}
        disabled={!p || sess.busy || !startable(p)}
        className="card-btn card-btn-primary w-full disabled:opacity-50"
      >
        <Play aria-hidden />
        Start
      </button>
    </div>
  );
}
