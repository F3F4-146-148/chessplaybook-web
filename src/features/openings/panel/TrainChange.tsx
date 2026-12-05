/**
 * Change, and the recap (one-panel plan C3, the owner's mock). Change shows the choices as radios with their counts in
 * their own units (positions for Due and Mistakes, lines for the scopes), the trainer's own pick first ("Let me
 * choose"), Reset progress with today's two-step confirmation; Done closes it. From a position (Train from here) only
 * the scopes, with their lines through it: no review or mistakes there (C1). The recap after a session is today's
 * (#338): the positions that need work and Train them now, in the Master's card.
 */
import { Play } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { SCOPES } from '../model/trainerText';
import { LEVELS } from '../model/useOpeningTrainerModel';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { percent } from '../training/score';
import type { TrainChoice } from './TrainIdle';

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

function Radio({ on, disabled, onPick, label, count }: { on: boolean; disabled?: boolean; onPick: () => void; label: string; count?: string }) {
  return (
    <button type="button" role="radio" aria-checked={on} disabled={disabled} onClick={onPick} className="openings-radio" data-on={on || undefined}>
      <i aria-hidden />
      <span className="min-w-0 flex-1">{label}</span>
      {count && <span className="openings-radio-count">{count}</span>}
    </button>
  );
}

export function TrainChange({ m, chosen, onChoose }: { m: OpeningTrainerModel; chosen: TrainChoice | null; onChoose: (c: TrainChoice | null) => void }) {
  const { sess, dueNow, mistakesHere, scopeScore, fromLines, from, confirmReset, setConfirmReset, scopeLabel, reviewWhen, levels, level, setLevel } = m;
  const is = (scope: string, focus: string | null) => !!chosen && chosen.scope === scope && chosen.focus === focus;
  const fromHere = !!fromLines;
  return (
    <div className="openings-panel-master openings-change" data-trainer-change>
      <span className="openings-eyebrow">What to train</span>
      <WorkspaceList label="What to train">
        <div role="radiogroup" aria-label="What to train" className="flex flex-col">
          <Radio on={!chosen} onPick={() => onChoose(null)}
            label={fromHere ? 'Let me choose: main lines, then sidelines' : 'Let me choose: due, then mistakes, then main lines'} />
          {!fromHere && (dueNow.length > 0 || sess.nextReviewAt) && (
            <Radio on={is('both', 'review')} disabled={dueNow.length === 0} onPick={() => onChoose({ scope: 'both', focus: 'review' })}
              label="Due for review" count={dueNow.length ? plural(dueNow.length, 'position') : `next ${reviewWhen(sess.nextReviewAt!)}`} />
          )}
          {!fromHere && mistakesHere.length > 0 && (
            <Radio on={is('both', 'mistakes')} onPick={() => onChoose({ scope: 'both', focus: 'mistakes' })}
              label="My mistakes" count={plural(mistakesHere.length, 'position')} />
          )}
          <span className="openings-radio-sep" aria-hidden />
          {SCOPES.map(({ id }) => {
            const here = fromLines?.[id];
            const sc = scopeScore?.[id];
            const count = here !== undefined ? (here ? `${plural(here, 'line')} here` : 'no lines here') : sc != null ? `${percent(sc)} known` : undefined;
            return (
              <Radio key={id} on={is(id, null)} disabled={here === 0} onPick={() => onChoose({ scope: id, focus: null })}
                label={scopeLabel(id)} count={count} />
            );
          })}
        </div>
      </WorkspaceList>
      {levels && (
        <div className="openings-level-row">
          <span className="openings-eyebrow">How deep</span>
          <div className="openings-mode openings-level" role="radiogroup" aria-label="How deep" data-trainer-level>
            {LEVELS.map((l) => (
              <button key={String(l.id)} type="button" role="radio" aria-checked={level === l.id} data-on={level === l.id || undefined}
                onClick={() => setLevel(l.id)}>
                {l.id === null ? 'Whole lines' : `Move ${l.id}`}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="openings-change-foot">
        {confirmReset ? (
          <div className="flex items-center justify-between gap-[0.4em] text-[0.92em]">
            <span className="text-foreground">{from.length ? 'Reset the progress from this position?' : "Reset this repertoire's progress?"}</span>
            <span className="inline-flex gap-[0.8em]">
              <button type="button" onClick={() => { setConfirmReset(false); sess.reset(); }} className="openings-text-link">Reset</button>
              <button type="button" onClick={() => setConfirmReset(false)} className="text-muted-foreground hover:text-foreground">Keep</button>
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={sess.busy || !sess.state || sess.state.linesPlayed === 0}
            className="openings-text-link self-center font-normal disabled:pointer-events-none disabled:text-muted-foreground disabled:no-underline"
          >
            Reset progress
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Today's recap (#338), in his card after a session: the positions that need work, and one press to train them. The
 * press is offered only when Start would train something else (a choice in Change): beside "Next: My mistakes" it was
 * a second gold button doing what Start does.
 */
export function TrainRecap({ m, startTrainsMistakes }: { m: OpeningTrainerModel; startTrainsMistakes: boolean }) {
  const { sess, mistakeLabel } = m;
  const recap = sess.recap;
  if (sess.resumable || !recap || recap.length === 0) return null;
  return (
    <div className="openings-recap" data-trainer-recap>
      <span className="font-semibold text-foreground">
        {recap.length === 1 ? 'This position needs work' : `These ${recap.length} positions need work`}
      </span>
      <WorkspaceList label="Positions that need work">
        <ul className="flex flex-col gap-[0.1em] text-[0.92em]">
          {recap.map((x) => {
            const l = mistakeLabel(x);
            return (
              <li key={x.key} className="flex items-baseline justify-between gap-[0.5em]">
                <span className="font-medium text-foreground">{l.san}</span>
                <span className="text-muted-foreground">{l.how}</span>
              </li>
            );
          })}
        </ul>
      </WorkspaceList>
      {!startTrainsMistakes && (
        <button type="button" onClick={sess.startMistakes} disabled={sess.busy} className="card-btn w-full disabled:opacity-50">
          <Play aria-hidden />
          Train them now
        </button>
      )}
    </div>
  );
}
