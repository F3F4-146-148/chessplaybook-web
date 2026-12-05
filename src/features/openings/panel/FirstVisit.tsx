/**
 * The first visit in the one panel (plan B5, the owner's mock): no opening chosen yet. He says how the trainer works,
 * three steps say it (the mock's words), the openings are listed open, grouped by side, a press opens Learn; then
 * "New to openings? Read Opening principles". The list comes from the written starters, so it is there before the
 * server answers.
 *
 * Opening principles is a guide (D3): the goals of the opening in his card, with their voice, examples and marks.
 */
import { BookOpen, ChevronRight, Play } from 'lucide-react';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { MasterSays } from './LearnMasterCard';
import { SideDot, type OpeningOption } from './OpeningPicker';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { FIRST_VISIT_INTRO, STEPS, WELCOME_BACK } from './panelLines';

const SIDES: ReadonlyArray<['white' | 'black', string]> = [['white', 'For White'], ['black', 'For Black']];

export function FirstVisit({ m, options }: { m: OpeningTrainerModel; options: ReadonlyArray<OpeningOption> }) {
  const { openGuide, chooseRepertoire, noneChosen, repertoireId, openRepertoire } = m;
  // THE MAIN PAGE (owner, 2026-12-05): a returning player sees Continue (the last opening, Learn or Train) where a
  // first visit sees the three steps; every opening and the principles below in both.
  const last = noneChosen ? null : options.find((o) => o.id === repertoireId) ?? null;

  return (
    <div className="openings-first" data-trainer-master data-trainer-main>
      <MasterSays m={m}>{last ? WELCOME_BACK : FIRST_VISIT_INTRO}</MasterSays>
      {last ? (
        <div className="openings-continue" data-trainer-continue>
          <span className="openings-eyebrow">Continue</span>
          <div className="openings-continue-row">
            <span className="min-w-0">
              <span className="openings-picker-name justify-start"><span className="inline-flex items-center gap-[0.45em]"><SideDot side={last.side} />{last.name}</span></span>
              {last.line && <small className="text-muted-foreground">{last.line}</small>}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[0.5em]">
            <button type="button" onClick={() => openRepertoire(last.id, 'learn')} className="card-btn w-full"><BookOpen aria-hidden />Learn</button>
            <button type="button" onClick={() => openRepertoire(last.id, 'train')} className="card-btn card-btn-primary w-full"><Play aria-hidden />Train</button>
          </div>
        </div>
      ) : (
      <ol className="openings-steps" aria-label="How it works">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="openings-step-num" aria-hidden>{i + 1}</span>
            <span><b>{title}</b> <span className="text-muted-foreground">{text}</span></span>
          </li>
        ))}
      </ol>
      )}
      <div className="openings-first-list" data-trainer-openings>
        <WorkspaceList label="Openings">
          {SIDES.map(([side, heading]) => {
            const group = options.filter((o) => o.side === side);
            if (!group.length) return null;
            return (
              <div key={side} role="group" aria-label={heading}>
                <div className="openings-picker-group" aria-hidden>{heading}</div>
                {group.map((o) => (
                  <button key={o.id} type="button" onClick={() => chooseRepertoire(o.id)} className="openings-first-option">
                    <span className="openings-picker-name">
                      <span className="inline-flex items-center gap-[0.45em]"><SideDot side={o.side} />{o.name}</span>
                      <ChevronRight aria-hidden className="openings-first-chevron" />
                    </span>
                    {o.line && <small>{o.line}</small>}
                  </button>
                ))}
              </div>
            );
          })}
        </WorkspaceList>
      </div>
      <p className="openings-first-foot">
        New to openings? Read{' '}
        <button type="button" onClick={() => openGuide('principles', 'first_visit')} className="openings-text-link">Opening principles</button>.
      </p>
    </div>
  );
}
