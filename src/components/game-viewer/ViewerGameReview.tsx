/**
 * #761 E2f: the game review in the shared game viewer's Moves card (champion games, /analysis review mode, a shared
 * game, a finished broadcast game), in place of the Game report dialog. Shown when the reader presses "Review this
 * game"; Close in its top row goes back to the moves. Mounted only while shown, so viewing a game runs no analysis.
 *
 * The board stays the viewer's: this lifts what the review draws (a reason's marks, the better move's position and
 * arrow) through `onBoard`, as /play does (`PlayGameReview`).
 */
import { useEffect } from 'react';
import { BarChart3, X } from 'lucide-react';
import type { GamePly } from '@/lib/game/gameModel';
import type { ChessGame } from '@/types/chess';
import { logGA4Event } from '@/services/analytics';
import { useGameReviewPanel, type GameReviewBoardView } from '@/features/game-review/useGameReviewPanel';

export type ViewerReviewSource = 'champion_game' | 'live_game' | 'analysis' | 'shared_game';

export function ViewerGameReview({ plies, startFen, ply, stepTo, metadata, gameResult, source, puzzles, onClose, footActions, onBoard }: {
  plies: GamePly[];
  startFen: string;
  /** The move on the board, -1 at the start position. */
  ply: number;
  stepTo: (ply: number) => void;
  metadata: ChessGame;
  gameResult: 'white' | 'black' | 'draw';
  source: ViewerReviewSource;
  /** Puzzles from the game (both sides): a game brought to /analysis or shared, never a champion's or broadcast game. */
  puzzles: boolean;
  onClose: () => void;
  footActions?: React.ReactNode;
  /** What the board draws for the review; null when this review leaves. */
  onBoard: (view: GameReviewBoardView | null) => void;
}) {
  const { panel, board } = useGameReviewPanel({
    plies, startFen, readable: true, ply, stepTo, metadata, gameResult,
    /* The viewer's Explain position keeps its report under the same name, so both read one report. */
    storage: 'analysis', reportFirst: true, puzzles, puzzlesPerspective: null, footActions,
    onReportShown: () => logGA4Event({ name: 'game_review_report_shown', params: { source } }),
    head: (
      <div className="review-head">
        <span className="card-label inline-flex items-center gap-[0.35em]"><BarChart3 className="text-link" aria-hidden />Game review</span>
        <button type="button" onClick={onClose} className="review-another inline-flex items-center gap-[0.3em]" data-viewer-review-close>
          <X className="h-[1em] w-[1em]" aria-hidden />Close
        </button>
      </div>
    ),
  });
  useEffect(() => { onBoard(board); }, [board, onBoard]);
  useEffect(() => () => onBoard(null), [onBoard]);
  return panel;
}
