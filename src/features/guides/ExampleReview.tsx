/**
 * AN EXAMPLE REVIEW on /guides (#1307, owner 31 December 2026): the accuracy, the graph and the move table of one real club
 * game, drawn by the review's own components, each with the question it raises and the guide that answers it. Pressing the
 * graph or a move in the table moves the graph's mark; the line under the graph says where it stands.
 * The data: scripts/guides/build-example-review.ts.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MoveClassTable } from '@/components/game-analysis/MoveClassTable';
import type { ClassKey, ReportClass, ReportPhase } from '@/components/game-analysis/reportView';
import data from './exampleReview.json';

const ReportGraph = lazy(() => import('@/components/game-analysis/ReportGraph').then((m) => ({ default: m.ReportGraph })));

const CLASSES = data.classes as ReportClass[];
const DOTTED: ClassKey[] = ['brilliant', 'inaccuracy', 'mistake', 'blunder'];
const GRAPH_HEIGHT = 150;
/** The brilliant 18...Bxb2+, the move of the accuracy guide's second board: the graph opens on it. */
const START = 36;

function where(position: number): string {
  if (position <= 0) return 'The start of the game';
  const san = data.sans[position - 1];
  const move = `${Math.floor((position - 1) / 2) + 1}${position % 2 ? '.' : '...'}${san}`;
  const cp = data.evals[position];
  if (san.endsWith('#')) return `${move} is checkmate`;
  if (Math.abs(cp) >= 9000) return `After ${move}: ${cp > 0 ? 'White' : 'Black'} can mate`;
  return `After ${move}: ${cp > 0 ? '+' : cp < 0 ? '\u2212' : ''}${(Math.abs(cp) / 100).toFixed(1)}`;
}

const Ask = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="text-link underline underline-offset-2">{children}</Link>
);

function Side({ side, rating, accuracy, result }: { side: string; rating: number; accuracy: number; result: string }) {
  return (
    <div className="last:text-right">
      <p className="text-sm text-muted-foreground">{side}, {rating}</p>
      <p className="text-4xl font-bold tabular-nums leading-tight text-foreground">{accuracy}</p>
      <p className="text-sm text-muted-foreground">{result}</p>
    </div>
  );
}

export function ExampleReview() {
  const [position, setPosition] = useState(START);
  const [ready, setReady] = useState(false); // the graph measures its box: drawn in the browser, its room held before
  useEffect(() => setReady(true), []);
  const dots = useMemo(() => CLASSES.filter((c) => DOTTED.includes(c.key)).flatMap((c) => c.moves.map((m) => ({ position: m.position, key: c.key }))), []);
  return (
    <section aria-labelledby="example-review" className="mt-8 rounded-lg border border-border bg-card p-4 sm:p-6" data-example-review>
      <h2 id="example-review" className="mb-4 text-base font-semibold text-foreground sm:text-lg">An example: a real game between two club players</h2>
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
        <div className="min-w-0">
          <h3 className="report-label mb-2">Accuracy</h3>
          <div className="flex justify-between">
            <Side side="White" rating={data.white} accuracy={data.whiteAccuracy} result="Lost" />
            <Side side="Black" rating={data.black} accuracy={data.blackAccuracy} result="Won" />
          </div>
          <p className="mt-2"><Ask to="/guides/what-is-a-good-accuracy-in-chess">Is {data.blackAccuracy} a good accuracy?</Ask></p>
          <div className="report-rule" aria-hidden />
          <h3 className="report-label mb-2">The game</h3>
          <div style={{ height: GRAPH_HEIGHT + 22 }}>
            {ready && (
              <Suspense fallback={null}>
                <ReportGraph evals={data.evals} phases={data.phases as ReportPhase[]} dots={dots} currentPosition={position}
                  onMoveClick={setPosition} sans={data.sans} height={GRAPH_HEIGHT} spot />
              </Suspense>
            )}
          </div>
          <p className="mt-1 h-5 text-sm tabular-nums text-muted-foreground" aria-live="polite" data-example-where>{where(position)}</p>
          <p className="mt-2 text-foreground">The red dots are the blunders. Look at those first. <Ask to="/guides/review-chess-com-games-free#ten-minutes">How to learn from a review</Ask></p>
        </div>
        <div className="min-w-0">
          <h3 className="report-label mb-2">Moves</h3>
          <MoveClassTable classes={CLASSES} onMoveClick={setPosition} />
          <p className="mt-4"><Ask to="/guides/blunder-mistake-inaccuracy">What makes a move a blunder?</Ask></p>
        </div>
      </div>
    </section>
  );
}
