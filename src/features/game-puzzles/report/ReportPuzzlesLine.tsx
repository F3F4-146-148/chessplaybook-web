/**
 * The Game report's puzzles line (#510): the box before the puzzles are made, then what became of
 * them, with "Solve them" opening a run of this game's puzzles on /puzzles (R4: a replay).
 */
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { PuzzlePieceIcon } from '@/features/home/PuzzlePieceIcon';
import { logGA4Event } from '@/services/analytics';
import type { ReportPuzzlesState } from './useReportPuzzles';

export function ReportPuzzlesLine({ state, wanted, onWanted, onRetry, className = '' }: {
  state: ReportPuzzlesState;
  wanted: boolean;
  onWanted: (on: boolean) => void;
  onRetry: () => void;
  className?: string;
}) {
  const base = `flex min-w-0 items-center gap-2 text-sm ${className}`;

  if (state.kind === 'idle') {
    return (
      <label className={`${base} cursor-pointer text-muted-foreground`} data-report-puzzles="idle">
        <input
          type="checkbox" checked={wanted} onChange={(e) => onWanted(e.target.checked)}
          className="h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
        />
        <span className="truncate">Make puzzles from this game</span>
      </label>
    );
  }
  if (state.kind === 'making') {
    return (
      /* A turning icon and the normal text colour (owner, 2026-12-13: the muted line was easy to miss while the
         puzzles were being made). Same size as the other states' icon, so nothing moves. */
      <p className={`${base} text-foreground`} data-report-puzzles="making" aria-live="polite">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-link motion-reduce:animate-none" aria-hidden />
        <span className="truncate">Making puzzles from this game…</span>
      </p>
    );
  }
  if (state.kind === 'saved') {
    const n = state.ids.length;
    return (
      <p className={base} data-report-puzzles="saved" aria-live="polite">
        <PuzzlePieceIcon className="v2-gold-icon h-[18px] w-[18px] shrink-0 text-link" aria-hidden />
        <span className="truncate">{n} {n === 1 ? 'puzzle' : 'puzzles'} from this game.</span>
        <Link
          to={`/puzzles#run=game&game=${state.hash}`}
          onClick={() => logGA4Event({ name: 'report_puzzles_solve_clicked', params: { puzzles: n } })}
          className="shrink-0 font-medium text-link underline-offset-2 hover:underline"
        >
          Solve {n === 1 ? 'it' : 'them'}
        </Link>
      </p>
    );
  }
  if (state.kind === 'none') {
    return (
      <p className={`${base} text-muted-foreground`} data-report-puzzles="none">
        <PuzzlePieceIcon className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate" title={state.text}>{state.text}</span>
      </p>
    );
  }
  if (state.kind === 'limit') {
    return (
      <p className={`${base} text-muted-foreground`} data-report-puzzles="limit">
        <PuzzlePieceIcon className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate">No puzzles today: the free plan&apos;s limit is reached.</span>
        <Link to="/premium" className="shrink-0 font-medium text-link underline-offset-2 hover:underline">Premium</Link>
      </p>
    );
  }
  return (
    <p className={`${base} text-muted-foreground`} data-report-puzzles="failed">
      <PuzzlePieceIcon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="truncate">The puzzles could not be made.</span>
      <button type="button" onClick={onRetry} className="shrink-0 font-medium text-link underline-offset-2 hover:underline">
        Try again
      </button>
    </p>
  );
}
