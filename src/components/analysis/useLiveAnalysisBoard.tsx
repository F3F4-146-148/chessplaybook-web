/**
 * useLiveAnalysisBoard — the interactive board for free analysis.
 *
 * Users can move pieces freely (both sides). Every position change feeds
 * the FEN to the parent, which passes it to the AnalysisService.
 * Maintains a move history with back/forward navigation.
 *
 * A HOOK THAT RETURNS TWO PIECES (layout redesign D3b). The Workspace places the
 * board and its toolbar in separate slots and sizes the board itself, so the
 * component that wrapped both in one box sized to the window
 * (`useBoardSize` with a declared budget) became this.
 */

import { useState, useCallback, useRef, useEffect, type ReactNode } from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { ReviewEvalBar } from '@/features/game-review/ReviewEvalBar';
import type { ReviewEval } from '@/features/game-review/reviewBoardEval';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { BoardControls } from '@/components/chess/BoardControls';
import type { Key } from '@lichess-org/chessground/types';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

interface LiveAnalysisBoardOptions {
  disabled?: boolean;
  initialFen?: string;
  initialOrientation?: 'white' | 'black';
  onPositionChange?: (fen: string) => void;
  /** The evaluation bar beside the board (the review board's): undefined draws none. */
  barEvaluation?: ReviewEval | null;
}

export function useLiveAnalysisBoard({
  disabled = false,
  initialFen = START_FEN,
  initialOrientation = 'white',
  onPositionChange,
  barEvaluation,
}: LiveAnalysisBoardOptions): { board: ReactNode; toolbar: ReactNode; pgn: () => string } {
  /*
    ONE SOURCE OF TRUTH (#732): the line of moves played (SAN) and how many of
    them are on the board. Every position is rebuilt from the two, so the board,
    its legal moves and the history can never disagree. They are refs because the
    toolbar's hold-to-repeat and the wheel call the handlers from timers and
    listeners that would otherwise read the line and the ply of an earlier render.

    Before this, a move played after stepping back went onto a board object the
    hook had just replaced: the history gained the move, the board did not, the
    other side's pieces could not be dropped, and every Back threw
    "Invalid move" while replaying the history.
  */
  const baseFenRef = useRef(initialFen);
  // Read at call time, so a parent passing a new callback each render never
  // re-runs the reset below (which would wipe the line on every render).
  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;
  const lineRef = useRef<string[]>([]);
  const plyRef = useRef(0);
  const chessRef = useRef(new Chess(initialFen));
  const [fen, setFen] = useState(initialFen);
  const [orientation, setOrientation] = useState<'white' | 'black'>(initialOrientation);
  const [lastMove, setLastMove] = useState<Key[] | undefined>(undefined);
  const [lineLength, setLineLength] = useState(0);

  // Compute legal dests for current position
  const getDests = useCallback(() => {
    const chess = chessRef.current;
    const dests = new Map<Key, Key[]>();
    const moves = chess.moves({ verbose: true });
    for (const move of moves) {
      const from = move.from as Key;
      if (!dests.has(from)) dests.set(from, []);
      dests.get(from)!.push(move.to as Key);
    }
    return dests;
  }, []);

  const [dests, setDests] = useState(() => getDests());

  const turnColor = chessRef.current.turn() === 'w' ? 'white' : 'black';
  const isCheck = chessRef.current.isCheck();

  // Puts the position after `ply` moves of the line on the board.
  const show = useCallback((ply: number) => {
    const chess = new Chess(baseFenRef.current);
    for (const san of lineRef.current.slice(0, ply)) chess.move(san);
    chessRef.current = chess;
    plyRef.current = ply;
    const played = chess.history({ verbose: true });
    const last = played[played.length - 1];
    setLastMove(last ? [last.from as Key, last.to as Key] : undefined);
    const newFen = chess.fen();
    setFen(newFen);
    setDests(getDests());
    onPositionChangeRef.current?.(newFen);
  }, [getDests]);

  // Handle piece move: from an earlier position it cuts the line there.
  const handleMove = useCallback((orig: Key, dest: Key) => {
    if (disabled) return;
    const probe = new Chess(chessRef.current.fen());
    let san: string;
    try {
      san = probe.move({ from: orig, to: dest, promotion: 'q' }).san;
    } catch {
      show(plyRef.current); // not legal here: put the board back as it was
      return;
    }
    const line = [...lineRef.current.slice(0, plyRef.current), san];
    lineRef.current = line;
    setLineLength(line.length);
    show(line.length);
  }, [disabled, show]);

  // Navigation
  const goToStart = useCallback(() => show(0), [show]);

  const goBack = useCallback(() => {
    if (plyRef.current > 0) show(plyRef.current - 1);
  }, [show]);

  const goForward = useCallback(() => {
    if (plyRef.current < lineRef.current.length) show(plyRef.current + 1);
  }, [show]);

  const resetBoard = useCallback(() => {
    lineRef.current = [];
    setLineLength(0);
    show(0);
  }, [show]);

  const flipBoard = useCallback(() => {
    setOrientation(prev => prev === 'white' ? 'black' : 'white');
  }, []);

  /*
    Arrow keys and wheel-to-step (owner, 2026-08-09), never while typing in the
    PGN import box beside the board (D28). Only when there is something to step
    through: with no moves played the wheel scrolls the page as usual.
  */
  const attachWheel = useBoardStepInput({
    enabled: lineLength > 0,
    onBack: goBack,
    onForward: goForward,
  });

  // Reset when a reusable analysis tab receives another linked position.
  useEffect(() => {
    baseFenRef.current = initialFen;
    lineRef.current = [];
    setLineLength(0);
    setOrientation(initialOrientation);
    show(0);
  }, [initialFen, initialOrientation, show]);


  const board = (
    <div className="relative w-full" ref={attachWheel}>
      <ChessBoard
        fen={fen}
        orientation={orientation}
        dests={disabled ? undefined : dests}
        turnColor={turnColor}
        movableColor={disabled ? undefined : 'both'}
        lastMove={lastMove}
        check={isCheck ? turnColor : undefined}
        viewOnly={disabled}
        onMove={handleMove}
      />
      {barEvaluation !== undefined && <ReviewEvalBar evaluation={barEvaluation} orientation={orientation} steady />}
      {disabled && (
        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center rounded-sm">
          <div className="bg-card border border-border rounded-lg px-4 py-3 text-center shadow-lg">
            <p className="text-sm font-medium">Analysis disabled</p>
            <p className="text-xs text-muted-foreground mt-1">You have an active online game</p>
          </div>
        </div>
      )}
    </div>
  );

  const toolbar = (
    <BoardControls
      onStart={goToStart}
      onBack={goBack}
      onForward={goForward}
      onFlip={flipBoard}
      onReset={resetBoard}
    />
  );

  /*
    THE BOARD AS A PGN (owner, 2026-12-02: Copy and Download on /analysis too). Its starting position (SetUp and FEN
    headers when it is not the initial one, which is how Full analysis opens a live game's position) and every move
    played on it, the line as it stands, whichever move is on view.
  */
  const pgn = useCallback(() => {
    const game = new Chess(baseFenRef.current);
    for (const san of lineRef.current) game.move(san);
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    game.setHeader('Event', 'Chess Playbook analysis board');
    game.setHeader('Site', 'https://www.chessplaybook.com/analysis');
    game.setHeader('Date', today);
    return game.pgn();
  }, []);

  return { board, toolbar, pgn };
}
