/**
 * The Game report's evaluation graph (#374, plan A4 and A5). Replaces `EvalGraph`
 * inside the report (the old file stays until the switch, plan B5/C2).
 *
 * DRAWN IN PIXELS, NOT STRETCHED. The old graph drew a 1000x250 viewBox into a box of
 * another shape, so it kept its own shape and drew at less than half its box, with
 * dots shrinking to about 1.4px on a phone. Here a ResizeObserver gives the width and
 * the drawing uses it, so the graph fills its box and the dots stay round at 8px.
 *
 * COLOURS ARE ROLES (#761: drawn as the progress moment's rating graph, the line in `link`): the `move-*` roles
 * for the dots, `link` for the current move; every mark has a `popover` ring so it
 * stands out from both areas (contrast.test.ts, "the report graph").
 *
 * THE SCALE IS UNCHANGED (content): a logistic squeeze whose constant follows the game
 * (between 2.5 and 4 pawns). An advantage of that size reaches about halfway to the
 * edge, and the edge is near 10 pawns.
 *
 * INTERACTION (plan A5):
 *   - mouse: hover shows the value; a click goes to that move (as before);
 *   - touch: a tap marks the point and shows the value with a "Go to move" button,
 *     which goes there. A tap no longer jumps at once, so a phone can read values;
 *   - keyboard: focus the graph, arrows move the mark, Home/End go to the ends, Enter
 *     goes to the marked move.
 * Positions count from 0 (the start); position p is the position after move p - 1.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ClassKey, ReportPhase } from './reportView';

export interface GraphDot { position: number; key: ClassKey }

const DOT_FILL: Partial<Record<ClassKey, string>> = {
  brilliant: 'hsl(var(--move-brilliant))',
  inaccuracy: 'hsl(var(--move-inaccuracy))',
  mistake: 'hsl(var(--move-mistake))',
  blunder: 'hsl(var(--move-blunder))',
  severe_blunder: 'hsl(var(--move-severe-blunder))',
};

/** "After 17. Nd4" / "After 17... Nd4" / "Start". */
export function positionLabel(position: number, sans?: string[]): string {
  if (position <= 0) return 'Start';
  const mi = position - 1;
  const n = Math.floor(mi / 2) + 1;
  const san = sans?.[mi];
  return `After ${n}${mi % 2 === 0 ? '.' : '...'}${san ? ` ${san}` : ''}`;
}

export function evalText(cp: number): string {
  if (Math.abs(cp) >= 9000) return cp > 0 ? 'White mates' : 'Black mates';
  return `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(2)}`;
}

/** The go-to label for a position: "Go to move 17" or "Go to the start". */
export function goToLabel(position: number): string {
  return position <= 0 ? 'Go to the start' : `Go to move ${Math.floor((position - 1) / 2) + 1}`;
}

export function ReportGraph({
  evals, phases, dots, currentPosition, onMoveClick, height = 120, sans, spot = false,
}: {
  evals: number[];
  phases: ReportPhase[];
  dots: GraphDot[];
  /** The position the board is on. */
  currentPosition: number;
  /** A spot on the line at the position shown, moving with it (the review board while stepping through the game). */
  spot?: boolean;
  onMoveClick: (position: number) => void;
  height?: number;
  sans?: string[];
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const last = Math.max(1, evals.length - 1);
  const clipId = useId();

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sigmoid = useMemo(() => {
    const rawMax = evals.length ? Math.max(...evals.map(cp => Math.abs(cp))) : 0;
    const effectiveMax = Math.max(Math.min(rawMax, 400), 250);
    return (cp: number) => {
      const c = Math.max(-1000, Math.min(1000, cp));
      return 2 / (1 + Math.exp(-c / effectiveMax)) - 1;
    };
  }, [evals]);

  /* #968: room inside every edge for a dot's radius (6px) and its outline, so a dot at the top or bottom value (a mate)
     and the first and last moves' dots are drawn whole, not cut in half by the graph's edge. */
  const PAD = 8;
  const mid = height / 2;
  const span = Math.max(1, width - 2 * PAD);
  const x = useCallback((p: number) => PAD + (p / last) * span, [last, span]);
  const y = useCallback((cp: number) => mid - sigmoid(cp) * (mid - PAD), [mid, sigmoid]);

  /* #761 (owner, 2026-12-08: "looks very good" on the mock): drawn as the rating graph of the Master's progress moment,
     a glowing line in the accent (gold in dark, blue in light) with its fade under it, no box. */
  const linePath = useMemo(() => {
    if (!width || evals.length === 0) return '';
    return evals.map((cp, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(cp).toFixed(1)}`).join(' ');
  }, [evals, width, x, y]);
  const areaPath = linePath ? `${linePath} L${x(evals.length - 1).toFixed(1)},${height} L${x(0).toFixed(1)},${height} Z` : '';
  const fadeId = `${clipId}-fade`;

  /* The marked point: a tap (touch) or the keyboard sets it; null when none. */
  const [mark, setMark] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [touchMarked, setTouchMarked] = useState(false);
  useEffect(() => { setMark(null); setTouchMarked(false); }, [currentPosition]);

  /* The same margin as x(): a click maps back to the move drawn under it. */
  const posAt = (clientX: number, rect: DOMRect) =>
    Math.max(0, Math.min(last, Math.round(((clientX - rect.left - PAD) / Math.max(1, rect.width - 2 * PAD)) * last)));

  const shown = hover ?? mark;
  const marker = mark ?? currentPosition;

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse') return;
    const p = posAt(e.clientX, e.currentTarget.getBoundingClientRect());
    setMark(p);
    setTouchMarked(true);
  };
  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    // A touch tap also fires click; pointer type is not on MouseEvent, so a mark set
    // by the pointer-down of a touch means the click came from that tap.
    if (touchMarked) return;
    onMoveClick(posAt(e.clientX, e.currentTarget.getBoundingClientRect()));
  };
  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const from = mark ?? currentPosition;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = Math.min(last, from + 1);
    else if (e.key === 'ArrowLeft') next = Math.max(0, from - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else if (e.key === 'Enter') { e.preventDefault(); onMoveClick(from); return; }
    if (next === null) return;
    e.preventDefault();
    setMark(next);
  };

  const captions = phases.length > 1 || phases.some(p => p.from > 0 || p.to < last);
  /* #968: the move's label is kept wholly inside the graph, measured: centred on its point, held off both edges by
     half its own width. Held by a percentage before, a long label ("After 4. Qxf7# · White mates") ran past the card's
     edge near the end of the game and the card scrolled sideways. */
  const labelRef = useRef<HTMLDivElement>(null);
  const [labelWidth, setLabelWidth] = useState(0);
  useLayoutEffect(() => { setLabelWidth(labelRef.current?.offsetWidth ?? 0); }, [shown, sans]);
  const tipLeft = shown === null ? 0
    : Math.max(labelWidth / 2, Math.min(width - labelWidth / 2, x(shown)));

  return (
    <div className="flex flex-col gap-1">
      {captions && (
        <div className="flex text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground" aria-hidden>
          {phases.map((ph, i) => (
            <span
              key={ph.name}
              data-phase-caption={ph.name}
              className={`overflow-hidden whitespace-nowrap ${i > 0 ? 'border-l border-border pl-1.5' : ''}`}
              style={{ width: `${((ph.to - ph.from) / last) * 100}%` }}
            >
              {/* A label too wide for its phase's strip is left out, the divider kept (owner, 14 Dec: "OPEI MIDDLEGAME"
                  after a short opening). 10px a letter at 10.5px in capitals with the tracking (measured: "OPENING" 69px), and
                  the divider's padding. */}
              {((ph.to - ph.from) / last) * width >= ph.name.length * 10 + (i > 0 ? 8 : 0) ? ph.name : ''}
            </span>
          ))}
        </div>
      )}
      <div className="report-graph-sides relative">
      <div ref={wrapRef} className="relative w-full" style={{ height }}>
        {/* Inside the graph's corners, White's half above and Black's below (owner, 15 Dec: option 1). */}
        <span className="report-graph-side top-1" aria-hidden>White better</span>
        <span className="report-graph-side bottom-1" aria-hidden>Black better</span>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            className="block cursor-pointer touch-manipulation overflow-visible rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            role="img"
            tabIndex={0}
            aria-label="Evaluation graph. Arrow keys move along the game, Enter goes to the move."
            data-report-graph
            onPointerDown={onPointerDown}
            onPointerMove={e => { if (e.pointerType === 'mouse') setHover(posAt(e.clientX, e.currentTarget.getBoundingClientRect())); }}
            onPointerLeave={e => { if (e.pointerType === 'mouse') setHover(null); }}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onBlur={() => { if (!touchMarked) setMark(null); }}
          >
            <defs>
              <linearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--link))" stopOpacity={0.32} />
                <stop offset="100%" stopColor="hsl(var(--link))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <g>
              <line x1={0} x2={width} y1={mid} y2={mid} stroke="hsl(var(--border))" strokeWidth={1} />
              {phases.slice(1).map(ph => (
                <line key={ph.name} data-phase-line={ph.name} x1={x(ph.from)} x2={x(ph.from)} y1={0} y2={height}
                  stroke="hsl(var(--border))" strokeWidth={1} strokeDasharray="4 4" />
              ))}
              <path d={areaPath} fill={`url(#${fadeId})`} data-graph-area />
              <path d={linePath} fill="none" stroke="hsl(var(--link))" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round"
                className="report-graph-line" data-graph-line />
              <line data-graph-marker x1={x(marker)} x2={x(marker)} y1={0} y2={height} stroke="hsl(var(--foreground) / 0.55)" strokeWidth={1.5} />
              {dots.map(d => DOT_FILL[d.key] && evals[d.position] !== undefined && (
                <circle key={`${d.position}-${d.key}`} data-graph-dot={d.key} cx={x(d.position)} cy={y(evals[d.position])} r={4}
                  fill={DOT_FILL[d.key]} stroke="hsl(var(--background))" strokeWidth={1.5} />
              ))}
              {spot && evals[marker] !== undefined && (
                <circle data-graph-spot cx={x(marker)} cy={y(evals[marker])} r={6} fill="hsl(var(--link))"
                  stroke="hsl(var(--background))" strokeWidth={2} className="report-graph-line" aria-hidden />
              )}
              {!spot && evals.length > 0 && (
                <circle cx={x(evals.length - 1)} cy={y(evals[evals.length - 1])} r={5} fill="hsl(var(--link))" className="report-graph-line" aria-hidden />
              )}
            </g>
          </svg>
        )}
        {shown !== null && evals[shown] !== undefined && (
          <div
            className="pointer-events-none absolute top-1.5 -translate-x-1/2 whitespace-nowrap rounded border border-border-strong bg-popover px-1.5 py-0.5 text-[11px] tabular-nums text-popover-foreground"
            ref={labelRef}
            style={{ left: `${tipLeft}px`, visibility: labelWidth ? 'visible' : 'hidden' }}
            data-graph-label
          >
            {positionLabel(shown, sans)} · {evalText(evals[shown])}
          </div>
        )}
        {touchMarked && mark !== null && (
          <button
            type="button"
            className="absolute bottom-1.5 min-h-[32px] -translate-x-1/2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground shadow"
            style={{ left: `${Math.min(80, Math.max(20, (mark / last) * 100))}%` }}
            onClick={() => onMoveClick(mark)}
            data-graph-goto
          >
            {goToLabel(mark)}
          </button>
        )}
      </div>
      </div>
    </div>
  );
}
