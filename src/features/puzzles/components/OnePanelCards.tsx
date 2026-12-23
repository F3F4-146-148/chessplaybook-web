/**
 * THE ONE PANEL'S OWN CARDS (board pages plan, the owner's layout B and its organisation, 2026-12-03; arm `c`).
 *
 * The panel holds only this puzzle and this session (Fable's proposal, owner-approved on the mock's frames 2b-2e):
 * under the puzzle card, PRACTICE says what you are practising (one row, Change opens the choices) and starts a run
 * in one tap; TODAY is one line that opens the training record. How the board behaves sits on the board's bar (Focus,
 * How it works, the gear); history and the rankings have their own pages.
 */
import { isAppMode } from '@/app/appMode';
import { CalendarDays, ChevronRight, Crown, Play, Settings, Info, Maximize2, Minimize2, X } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Chip } from './PuzzleRunSetupCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const LENGTHS = [5, 10, 20];
const ROW = 'flex items-center gap-[0.5em] min-w-0 py-[0.3em] text-[length:var(--card-type,14px)]';
const LINK = 'shrink-0 font-semibold text-link hover:underline';

export interface PracticePlanDue {
  /** "Endgame · 15 positions" */
  label: string;
  onStart: () => void;
  busy?: boolean;
}

export function PuzzlePracticeCard({
  summary, onChange, onOptions, total, onTotalChange, onStartRun, startBlocked = null, onBlockedPress, busy = false,
  planDue = null, run, onStop,
}: {
  /** "All themes · Matched to you · Rated" */
  summary: string;
  onChange: () => void;
  /** "options": the same choices, opened at the run's options. */
  onOptions: () => void;
  total: number;
  onTotalChange: (n: number) => void;
  onStartRun: () => void;
  startBlocked?: string | null;
  onBlockedPress?: () => void;
  busy?: boolean;
  planDue?: PracticePlanDue | null;
  /**
   * The run, while it goes and once it is over (the mock's one line, frame 2b): "Run of 10 · 3 of 10", its dots,
   * Stop; then "Run over · 7 of 10 solved", Close. Its result (the performance) is the puzzle card's.
   */
  run: { total: number; at: number; solved: number; over: boolean; plan: boolean } | null;
  onStop: () => void;
}) {
  const [resultClosed, setResultClosed] = useState(false);
  const over = run?.over ?? false;
  useEffect(() => { if (!over) setResultClosed(false); }, [over]);
  if (run && !(over && resultClosed)) {
    return (
      <>
        <span className="card-label">{run.plan ? "Today's plan session" : 'Practice'}</span>
        <div className="card-body" style={{ gap: 0 }} data-testid="panel-run">
          <div className={`${ROW} border-b border-border/60`}>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{summary}</span>
          </div>
          <div className={ROW}>
            {over ? (
              <span className="min-w-0 flex-1 truncate">Run over <span className="text-muted-foreground">·</span> <b>{run.solved} of {run.total}</b> solved</span>
            ) : (
              <>
                <span className="shrink-0">{run.plan ? 'Session' : 'Run'} <span className="text-muted-foreground">·</span> <b className="tabular-nums">{run.at} of {run.total}</b></span>
                <span className="flex min-w-0 flex-1 flex-wrap gap-[0.25em]" aria-hidden>
                  {Array.from({ length: run.total }, (_, i) => (
                    <i key={i} className={`block h-[0.5em] w-[0.5em] rounded-full ${i < run.at - 1 ? 'bg-link' : 'ring-1 ring-inset ring-muted-foreground'}`} />
                  ))}
                </span>
              </>
            )}
            <button type="button" onClick={over ? () => setResultClosed(true) : onStop} className={LINK} data-testid={over ? 'panel-run-close' : 'panel-run-stop'}>
              {over ? 'Close' : 'Stop'}
            </button>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <span className="card-label">Practice</span>
      <div className="card-body" style={{ gap: 0 }} data-testid="panel-practice">
        {planDue && (
          <div className={`${ROW} border-b border-border/60`}>
            <CalendarDays className="w-[1em] h-[1em] shrink-0 text-link" />
            <span className="min-w-0 flex-1 truncate"><b>Today's plan session</b> <span className="text-muted-foreground">· {planDue.label}</span></span>
            <button type="button" onClick={planDue.onStart} disabled={planDue.busy} className={LINK} data-testid="panel-plan-start">Start</button>
          </div>
        )}
        <div className={`${ROW} border-b border-border/60`}>
          <span className="min-w-0 flex-1 truncate" data-testid="panel-practice-summary">{summary}</span>
          <button type="button" onClick={onChange} className={LINK} data-testid="panel-practice-change">Change</button>
        </div>
        <div className={ROW}>
          <button
            type="button"
            disabled={busy || (startBlocked !== null && !onBlockedPress)}
            onClick={startBlocked !== null ? onBlockedPress : onStartRun}
            className="card-btn shrink-0 pr-[0.5em] border border-primary/60 bg-primary/10 font-medium text-foreground hover:bg-primary/20 disabled:opacity-50"
            data-testid="train-start-run"
          >
            <Play />
            {startBlocked ?? 'Run of'}
          </button>
          {startBlocked === null && (
            <div className="flex shrink-0 gap-[0.3em]" role="group" aria-label="How many puzzles">
              {LENGTHS.map(n => (
                <Chip key={n} selected={total === n} onClick={() => onTotalChange(n)}>{n}</Chip>
              ))}
            </div>
          )}
          <button type="button" onClick={onOptions} className="ml-auto shrink-0 text-link hover:underline" style={{ fontSize: '0.9em' }} data-testid="panel-run-options">
            Options
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * THE DAY'S FREE COUNT under the Master (the mocks 2b-2e): "4 of 5 free today", a dot a puzzle, and the way to
 * unlimited ("Unlimited with Premium", "Get unlimited" where the row is narrow, owner 2026-12-03). Nothing for Premium.
 */
export function PanelFreeCount({ left, limit, onPremium }: { left: number; limit: number; onPremium: () => void }) {
  const shown = Math.max(0, Math.min(left, limit));
  return (
    <div className="panel-count" data-testid="panel-count">
      <span className="shrink-0">{shown} of {limit} free today</span>
      <span className="panel-dots" aria-hidden>
        {Array.from({ length: limit }, (_, i) => <i key={i} className={i < shown ? '' : 'off'} />)}
      </span>
      <span className="flex-1" />
      {!isAppMode() && <Link to="/premium" onClick={onPremium} className="panel-prem">
        <Crown className="w-[0.95em] h-[0.95em] shrink-0" aria-hidden />
        <span className="panel-prem-long">Unlimited with Premium</span>
        <span className="panel-prem-short">Get unlimited</span>
      </Link>}
    </div>
  );
}

/** Today in one line: the rating (and its change today), puzzles solved today, days in a row; opens the record. */
/** The least rated results a performance is shown over (the server's `SESSION_PERFORMANCE_MIN`, a run's shortest length). */
export const PERFORMANCE_MIN = 5;

/**
 * #902 (owner, 2026-12-13): the performance of this session or, during a run, of the run. `value` is null below
 * `PERFORMANCE_MIN` rated results, and then nothing is shown (an "after 5" line took a third line at 1080x810).
 */
export interface TodayPerformance { run: boolean; value: number | null }

export function PuzzleTodayCard({ rating, provisional, change, solvedToday, daysInARow, performance = null, graph = null }: {
  /** Today's rating graph, in the space the lane leaves (`TodayGraph bare`). */
  graph?: ReactNode;
  rating: number | null;
  provisional: boolean;
  change: number | null;
  solvedToday: number | null;
  daysInARow: number | null;
  performance?: TodayPerformance | null;
}) {
  /* Each part with the class of its wrapper, so a hidden part takes its separator with it. */
  const parts: { node: ReactNode; cls?: string }[] = [
    { node: <span>Rating <b className="tabular-nums">{rating ?? '-'}</b>{provisional ? <span className="text-muted-foreground"> est.</span> : null}
      {change != null && change !== 0 && (
        <span className={`font-semibold ${change > 0 ? 'text-success' : 'text-destructive'}`}> {change > 0 ? '▲' : '▼'}{Math.abs(change)}</span>
      )}</span> },
  ];
  const perf = performance?.value != null ? performance : null;
  if (perf) {
    parts.push({ node: (
      <span data-testid="panel-performance" title={perf.run ? 'How strong this run was, from the puzzles in it' : 'How strong this session was, from its rated puzzles'}>
        {perf.run ? 'Run performance' : 'Performance'} <b className="tabular-nums">{/* no thousands separator: Rating reads "1218" */}{perf.value}</b>
      </span>
    ) });
  }
  /* With the performance shown, a narrow row drops "solved", a phone's also "days in a row": `.today-row` in index.css. */
  if (solvedToday != null) parts.push({ node: <span>{solvedToday} solved</span>, cls: 'today-solved' });
  if (daysInARow != null && daysInARow > 0) parts.push({ node: <span>{daysInARow} {daysInARow === 1 ? 'day' : 'days'} in a row</span>, cls: 'today-days' });
  return (
    <>
      <span className="card-label">Today</span>
      <div className="card-body" style={{ gap: 0 }} data-testid="panel-today">
        <div className={`${ROW} today-row`} data-perf={perf ? '' : undefined}>
          <span className="min-w-0 flex-1">
            {/* A part never breaks inside ("Performance" and its number on two lines, 1920x947): the line wraps at the dots. */}
            {parts.map((p, i) => <span key={i} className={p.cls}>{i > 0 && <span className="text-muted-foreground"> · </span>}<span className="whitespace-nowrap">{p.node}</span></span>)}
          </span>
          <Link to="/puzzles/progress" className={`${LINK} inline-flex items-center`} data-testid="panel-record-link">
            Record<ChevronRight className="w-[1em] h-[1em]" />
          </Link>
        </div>
        {graph}
      </div>
    </>
  );
}

/** The three buttons the one panel adds to the board's bar, after Flip. */
export function PanelBarButtons({ onFocus, focused = false, onAbout, onSettings }: {
  onFocus?: () => void;
  /** In focus mode this button is the way out (owner, 2026-12-04: no floating button over the puzzle card). */
  focused?: boolean;
  /** How it works; /play has no such panel, so its bar has no button for it. */
  onAbout?: () => void;
  onSettings: () => void;
}) {
  return (
    <>
      {onFocus && (
        <button
          type="button"
          onClick={onFocus}
          className="board-controls__fbt"
          title={focused ? 'Leave focus mode (Esc)' : 'Focus mode'}
          aria-label="Focus mode"
          aria-pressed={focused}
          data-pressed={focused || undefined}
          data-testid="panel-focus"
        >
          {focused ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      )}
      {onAbout && (
        <button type="button" onClick={onAbout} className="board-controls__fbt" title="How it works" aria-label="How it works" data-testid="panel-about">
          <Info className="w-5 h-5" />
        </button>
      )}
      <button type="button" onClick={onSettings} className="board-controls__fbt" title="Settings" aria-label="Settings" data-testid="panel-settings">
        <Settings className="w-5 h-5" />
      </button>
    </>
  );
}

/** A card opened over the panel: its title, a close, its content. */
export function OnePanelOverlay({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  /* Focus moves in when it opens: the card that opened it turns inert under it (code review, 2026-12-04). The page
     hands focus back to the opener when it closes (`TrainerLayoutSkeleton`). */
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  return (
    /*
      Outside a card, so it gives its content what a card would: its width (`--card-w`, registered with 0px, which
      put every row's icon against its label) and its type. Its bodies take their own height, never a share of the
      overlay's (`.card-body` grows in a card, which opened a gap the height of the panel between two of them).
    */
    <div
      className="flex flex-col gap-[0.75em] p-[0.9em] h-full overflow-auto [container-type:inline-size] [&_.card-body]:flex-none"
      style={{ '--card-w': '100cqw', '--card-type': 'clamp(14px, 1em, 17px)' } as CSSProperties}
      /* Escape closes the panel and goes no further (code review, 2026-12-04): on /play a guided warning's Escape is
         Play on and focus mode's is leave, both listening on the window, under a panel the player is looking at. */
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        /* An open dropdown inside the panel (React events bubble through portals) closes the dropdown only. */
        if (e.defaultPrevented || (e.target as Element).closest?.('[role="listbox"], [role="option"], [aria-expanded="true"]')) return;
        e.preventDefault(); e.stopPropagation(); onClose();
      }}
    >
      <div className="flex items-center justify-between">
        <span className="card-label">{title}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={`Close ${title}`} className="p-[0.25em] text-muted-foreground hover:text-foreground">
          <X className="w-[1.1em] h-[1.1em]" />
        </button>
      </div>
      {children}
    </div>
  );
}

export interface ChoicesProps {
  rated: boolean;
  onRatedChange: (v: boolean) => void;
  theme: string;
  onThemeChange: (v: string) => void;
  filterMode: 'auto' | 'manual';
  onFilterModeChange: (v: 'auto' | 'manual') => void;
  ratingRange: { min: number; max: number };
  onRatingRangeChange: (v: { min: number; max: number }) => void;
  bandIsFarFromRating?: boolean;
  /** The run's modes, from the server; a mode not available yet shows disabled. */
  modes: { id: string; available: boolean }[];
  selection: string;
  onSelectionChange: (v: string) => void;
  areas: readonly string[];
  area: string | null;
  onAreaChange: (v: string | null) => void;
  onDone: () => void;
  /** Which choices: what to practise (Change) or the run's own ("options"). Never both, so the two differ. */
  part: 'practice' | 'run';
}

const ALL = 'all';

/** One setting: its label on the left, a dropdown on the right, a divider under it (owner, 2026-12-04). */
function SelectRow({ label, items, value, onChange, testId }: {
  label: string;
  items: { value: string; label: string; disabled?: boolean }[];
  value: string;
  onChange: (v: string) => void;
  testId: string;
}) {
  return (
    <div className="flex items-center justify-between gap-[1em] py-[0.6em] border-b border-border/60" data-testid={testId}>
      <span className="text-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-[2.4em] w-[12em] max-w-[60%] text-[1em]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map(i => <SelectItem key={i.value} value={i.value} disabled={i.disabled}>{i.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

/**
 * WHAT TO PRACTISE, opened by Practice's Change (the mock's frame 2d, owner-approved 2026-12-03): every choice shown
 * as dropdowns, one per row (owner, 2026-12-04); the run's options are their own panel; the training plan is not a
 * setting, so it is not here (owner).
 * Changes apply at once (the next puzzle drawn follows them); Done only closes.
 */
export function PuzzleChoicesPanel(p: ChoicesProps & {
  themes: { value: string; label: string }[];
  presets: { label: string; min: number; max: number }[];
  selectionLabel: Record<string, string>;
  areaLabel: Record<string, string>;
  onChanged?: (kind: 'theme' | 'strength' | 'mode' | 'area' | 'rated', value: string) => void;
}) {
  const strength = p.filterMode === 'auto'
    ? 'auto'
    : p.presets.find(x => x.min === p.ratingRange.min && x.max === p.ratingRange.max)?.label ?? 'auto';
  const weak = p.selection === 'weak_areas';
  return (
    <div className="flex flex-col text-[length:var(--card-type,15px)]" data-testid="panel-choices">
      {p.part === 'practice' ? (<>
      <SelectRow testId="choices-theme" label="Theme" value={p.theme || ALL}
        items={p.themes.map(t => ({ value: t.value || ALL, label: t.value ? t.label : 'All themes' }))}
        onChange={(v) => { const t = v === ALL ? '' : v; p.onChanged?.('theme', t || 'all'); p.onThemeChange(t); }} />
      <SelectRow testId="choices-strength" label="Strength" value={strength}
        items={[{ value: 'auto', label: 'Matched to you' }, ...p.presets.map(x => ({ value: x.label, label: `${x.label} (${x.min}-${x.max})` }))]}
        onChange={(v) => {
          p.onChanged?.('strength', v);
          if (v === 'auto') { p.onFilterModeChange('auto'); return; }
          const preset = p.presets.find(x => x.label === v);
          if (!preset) return;
          p.onFilterModeChange('manual');
          p.onRatingRangeChange({ min: preset.min, max: preset.max });
        }} />
      {p.bandIsFarFromRating && (
        <p className="pt-[0.4em] text-[0.85em] text-muted-foreground">This band is far from your rating, so these solves will not move it.</p>
      )}
      <SelectRow testId="choices-rated" label="Rating" value={p.rated ? 'rated' : 'practice'}
        items={[{ value: 'rated', label: 'Rated' }, { value: 'practice', label: 'Practice (unrated)' }]}
        onChange={(v) => { p.onChanged?.('rated', v); p.onRatedChange(v === 'rated'); }} />
      </>) : (<>
      <SelectRow testId="choices-mode" label="Puzzles from" value={p.selection}
        items={p.modes.map(m => ({ value: m.id, label: p.selectionLabel[m.id] ?? m.id, disabled: !m.available }))}
        onChange={(v) => { p.onChanged?.('mode', v); p.onSelectionChange(v); }} />
      <SelectRow testId="choices-area" label="Area" value={weak ? ALL : p.area ?? ALL}
        items={[{ value: ALL, label: weak ? 'Chosen for you' : 'All areas' }, ...p.areas.map(a => ({ value: a, label: p.areaLabel[a] ?? a, disabled: weak }))]}
        onChange={(v) => { p.onChanged?.('area', v); p.onAreaChange(v === ALL ? null : v); }} />
      </>)}
      <button type="button" onClick={p.onDone} className="card-btn card-btn-primary w-full mt-[1.1em]" data-testid="choices-done">Done</button>
    </div>
  );
}
