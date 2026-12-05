/**
 * How the trainer works (one-panel plan D4), owner-approved copy (2026-12-05), voiced in E2 (panelLines.ts).
 */
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';
import { MasterSays } from '../panel/LearnMasterCard';
import { HOW_INTRO, HOW_PARTS } from '../panel/panelLines';

export function HowGuide({ m }: { m: OpeningTrainerModel }) {
  return (
    <div className="flex flex-col gap-[0.9em] pb-[0.4em]" data-trainer-guide-body="how">
      <MasterSays m={m}>{HOW_INTRO}</MasterSays>
      <ol className="openings-steps" aria-label="How the trainer works">
        {HOW_PARTS.map(([title, paras], i) => (
          <li key={title}>
            <span className="openings-step-num" aria-hidden>{i + 1}</span>
            <span className="flex flex-col gap-[0.35em]">
              <b>{title}</b>
              {paras.map((p) => <span key={p} className="text-muted-foreground">{p}</span>)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
