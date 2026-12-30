/**
 * WHAT AN EXPLANATION LOOKS LIKE (owner, 2026-12-30, #1306): one real answer of the review on its landing page, with
 * the board beside it. The reasons and their marks are the server's own for 7.Qb3 (POST /api/game-review/move,
 * production, 2026-12-30), kept word for word; read it again when the explainer changes. A press shows a reason on the
 * board, as in the review itself.
 *
 * The board is loaded only near the screen (chessground stays out of the page's first load); its square is held before.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Key } from '@lichess-org/chessground/types';
import { ReasonList } from '@/features/openings/components/ReasonList';
import { boardMarks, reasonBrushes } from '@/features/openings/reasonBoardMarks';

const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

/** The moves to 7.Qb3, and the position after it. */
export const EXAMPLE_LINE = 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3';
export const EXAMPLE_FEN = 'rn1qkb1r/ppp2ppp/5n2/4p3/2B1P3/1Q6/PPP2PPP/RNB1K2R b KQkq - 3 7';
const LAST_MOVE: Key[] = ['f3', 'b3'];
const REASONS = [
  { key: 'attacks', text: 'attacks the undefended pawn on b7', marks: 'b3b7' },
  { key: 'win_threat', text: 'threatens to win the pawn on f7', marks: 'b3f7' },
  { key: 'check_threat', text: 'threatens Qa4+', marks: 'a4' },
  { key: 'check_threat', text: 'threatens Qb5+', marks: 'b5' },
  { key: 'battery', text: 'forms a queen and bishop battery on the a2-g8 diagonal, aiming at the pawn on f7', marks: 'a2 g8 !f7' },
  { key: 'guards_loose', text: 'defends the bishop on c4', marks: 'c4' },
];

export function ExplanationExample() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); seen.disconnect(); }
    }, { rootMargin: '400px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const marks = useMemo(() => boardMarks(REASONS[active].marks, 'white'), [active]);
  // the colours are read from the page's theme, so only once the board is drawn
  const brushes = useMemo(() => (near ? reasonBrushes() : undefined), [near]);
  const held = <div className="aspect-square w-full rounded-md bg-muted" aria-hidden />;
  return (
    <div className="home-glass game-review-example" data-explanation-example>
      <div ref={box} className="game-review-example-board">
        <div className="recap-diagram aspect-square w-full">
          {near ? (
            <Suspense fallback={held}>
              <ChessBoard fen={EXAMPLE_FEN} lastMove={LAST_MOVE} squareClasses={marks.squares} shapes={marks.shapes} brushes={brushes} viewOnly coordinates className="w-full aspect-square" />
            </Suspense>
          ) : held}
        </div>
      </div>
      <div className="min-w-0">
        <h3 className="game-review-h3">7.Qb3</h3>
        <p className="game-review-text game-review-example-game">Morphy&apos;s Opera Game, 1858</p>
        <ReasonList reasons={REASONS} empty="" active={active} onSelect={setActive} />
      </div>
    </div>
  );
}
