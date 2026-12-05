/**
 * The opening trainer's board, for the one-panel view (one-panel plan A4). The same props as today's view gives its
 * board (`pages/OpeningTrainer.tsx`, `LegacyTrainerView`), kept as a copy so that view stays as it was (A2); the copy
 * goes with the two-lane view once the one panel is everyone's page.
 */
import type { Key } from '@lichess-org/chessground/types';
import { ChessBoard } from '@/components/chess/ChessBoard';
import type { OpeningTrainerModel } from '../model/useOpeningTrainerModel';

export function TrainerBoard({ m }: { m: OpeningTrainerModel }) {
  const {
    attachWheel, endDemo, training, tFen, tOrientation, tLast, canPlay, train, revealShapes, marks, brushes, currentTheme,
    example, learnFen, orientation, learnLast, learnDests, learnTurn, learnMovable, learnMove, guide, learnShapes,
  } = m;
  return (
    <div ref={attachWheel} data-skeleton-card="board" className="w-full" role="group" aria-label="Opening trainer board" onPointerDownCapture={endDemo}>
      {/* D3: Opening principles shows the starting position and its examples, over a line too */}
      {training && guide !== 'principles' ? (
        <ChessBoard
          fen={tFen}
          orientation={tOrientation}
          lastMove={tLast}
          /* Never view-only: ChessBoard reads draggability when it mounts, and this board mounts while the
             repertoire loads. Off our turn it simply has no legal moves to offer. */
          viewOnly={false}
          dests={canPlay ? train.board!.dests : new Map()}
          turnColor={train.board?.turnColor}
          movableColor={canPlay ? train.board!.turnColor : undefined}
          onMove={canPlay ? train.playerMove : undefined}
          shapes={[...revealShapes, ...marks.shapes]}
          brushes={brushes}
          squareClasses={marks.squares}
          className="reason-marks-board"
          themeId={currentTheme.id}
        />
      ) : (
        <ChessBoard
          fen={example?.fen ?? learnFen}
          orientation={orientation}
          lastMove={example ? example.lastMove as Key[] | undefined : learnLast}
          viewOnly={false}
          dests={learnDests}
          turnColor={learnTurn}
          movableColor={learnMovable ? learnTurn : undefined}
          onMove={learnMovable ? learnMove : undefined}
          shapes={example ? marks.shapes : [...learnShapes, ...marks.shapes]}
          brushes={brushes}
          squareClasses={marks.squares}
          className="reason-marks-board"
          themeId={currentTheme.id}
        />
      )}
    </div>
  );
}
