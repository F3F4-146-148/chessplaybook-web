/**
 * THE EVALUATION BAR (owner, 2026-12-15, after chess.com's review): beside the review board, never taking its width.
 *
 * Vertical, left of the board, where the window leaves room there (every wide window: 104-346px free, measured); else
 * a thin bar under the board (near-square windows and phones, where the board fills the width). White's share from
 * White's side of the board, as the report's own winning chances; the number at the leading side's end.
 *
 * It is rendered inside the board's own wrapper and placed outside it, so it never changes the board's size; the
 * board column lets it show (`.workspace-centre:has([data-review-eval-bar])`, workspace.css).
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { evalBarLabel, whiteLeads, whiteShare, type ReviewEval } from './reviewBoardEval';

/** The bar's width: 5% of the board as chess.com's, between 14 and 36px. */
const barWidth = (board: number) => Math.round(Math.min(36, Math.max(14, board * 0.05)));
const GAP = 6;

/** How much of the bar a live evaluation must move before the bar follows (`steady`): 1.5%, about 10px on a 650px bar. */
const STEADY = 0.015;

export function ReviewEvalBar({ evaluation: next, orientation, steady = false }: {
  evaluation: ReviewEval | null;
  orientation: 'white' | 'black';
  /**
   * A live engine's evaluation (/analysis), which refines at every depth: the bar follows only a real change. Sampled
   * on /analysis, each step moved it 5-8 times by 0.2-1% for about a second, each a new 0.3 s slide, which the owner
   * felt as the moves not being fluent (2026-12-16). The review board's numbers are final: it shows each exactly.
   */
  steady?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  /* While the engine has no number yet for a new position (stepping through the moves on /analysis), the bar keeps the
     last one: drawn as level it fell to the middle and climbed back on every move (owner, 2026-12-16), a swing the
     game never had. */
  const lastRef = useRef<ReviewEval | null>(null);
  if (next) {
    const last = lastRef.current;
    const moved = !last || !steady || Math.abs(whiteShare(next) - whiteShare(last)) >= STEADY
      || (next.mate !== null) !== (last.mate !== null) || evalBarLabel(next) === '1-0' || evalBarLabel(next) === '0-1';
    if (moved) lastRef.current = next;
  }
  const evaluation = next && !steady ? next : lastRef.current;
  const [fit, setFit] = useState<{ vertical: boolean; width: number } | null>(null);

  /* Room to the left of the board: up to the context lane when the page has one showing, else the page's own edge. */
  useLayoutEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const measure = () => {
      const board = host.getBoundingClientRect();
      const lane = host.closest('.workspace-canvas')?.querySelector<HTMLElement>('.workspace-lane[data-lane="context"]:not([hidden])');
      const laneRect = lane?.getBoundingClientRect();
      const leftEdge = laneRect && laneRect.width > 0 && laneRect.right <= board.left ? laneRect.right : 0;
      const width = barWidth(board.width);
      setFit({ vertical: board.left - leftEdge >= width + GAP + 4, width });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const share = evaluation ? whiteShare(evaluation) : 0.5;
  const label = evaluation ? evalBarLabel(evaluation) : '';
  const leads = evaluation ? whiteLeads(evaluation) : true;
  /* White's end: the bottom (vertical) or the left (horizontal) when White is at the bottom of the board. */
  const whiteAtStart = orientation === 'white';
  const pct = `${(share * 100).toFixed(1)}%`;

  if (!fit) return <div ref={ref} hidden data-review-eval-bar />;
  return fit.vertical ? (
    <div ref={ref} className="review-eval-bar" data-review-eval-bar="vertical" aria-hidden
      style={{ width: fit.width, right: `calc(100% + ${GAP}px)` }}>
      <div className="review-eval-bar-white" style={whiteAtStart ? { bottom: 0, height: pct } : { top: 0, height: pct }} />
      {evaluation && (
        <span className={`review-eval-bar-label ${leads ? 'on-white' : 'on-black'}`}
          style={(leads === whiteAtStart) ? { bottom: 4 } : { top: 4 }}>{label}</span>
      )}
    </div>
  ) : (
    <div ref={ref} className="review-eval-bar review-eval-bar-h" data-review-eval-bar="horizontal" aria-hidden>
      <div className="review-eval-bar-white" style={whiteAtStart ? { left: 0, width: pct } : { right: 0, width: pct }} />
    </div>
  );
}
