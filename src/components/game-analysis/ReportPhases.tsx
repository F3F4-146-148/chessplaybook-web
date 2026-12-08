/**
 * The phases row (#374, plan B4; #761: the scores in one row, as in the owner's mock).
 */
import type { ReportView } from './reportView';

/* #761 (the owner's mock, 2026-12-08): under its "By phase" label, each phase's name and its score in one row. */
export function ReportPhases({ phases, bonus }: { phases: ReportView['phases']; bonus: string | null }) {
  if (phases.length === 0 && !bonus) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2" data-report-phases>
      {phases.map(p => (
        <span key={p.name} className="whitespace-nowrap">
          {p.name}<b className="ml-2 text-[1.3em] tabular-nums text-foreground">{Math.round(p.score)}</b>
        </span>
      ))}
      {bonus && <span className="text-[0.85em] text-muted-foreground">{bonus}</span>}
    </div>
  );
}
