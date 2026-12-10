/**
 * #761 E2e: the review of a game just played on /play (and on /play-online, in its moves card), in the one panel (owner, 2026-12-09: "replace the game report
 * we have now for the user played games"). Shown when the player presses "Review this game" after the game; Close in its
 * top row goes back to the panel after the game (owner, 2026-12-09). Mounted per game (the page keys it by the moves), so a new game never sees the old one's state.
 *
 * The board stays the page's: this lifts what the review draws (a reason's marks, the better move's position and
 * arrow) through `onBoard`.
 */
import { useEffect } from 'react';
import { BarChart3, X } from 'lucide-react';
import type { GamePly } from '@/lib/game/gameModel';
import type { ChessGame } from '@/types/chess';
import { logGA4Event } from '@/services/analytics';
import { useGameReviewPanel, type GameReviewBoardView } from '@/features/game-review/useGameReviewPanel';

export function PlayGameReview({ plies, startFen, ply, stepTo, metadata, gameResult, playerColor, onClose, reportFirst = true, footActions, onBoard, source = 'play_computer' }: {
  plies: GamePly[];
  startFen: string;
  /** The move on the board, -1 at the start position. */
  ply: number;
  stepTo: (ply: number) => void;
  metadata: ChessGame;
  gameResult: 'white' | 'black' | 'draw';
  playerColor: 'white' | 'black';
  /** Back to the panel after the game, without the review. */
  onClose: () => void;
  /** The whole report first (default); false when put back on a move the player had stepped to. */
  reportFirst?: boolean;
  footActions?: React.ReactNode;
  /** What the board draws for the review; null when this review leaves. */
  onBoard: (view: GameReviewBoardView | null) => void;
  /** The page, for GA4 (`game_review_report_shown`): /play or /play-online. */
  source?: 'play_computer' | 'play_online';
}) {
  const { panel, board } = useGameReviewPanel({
    plies, startFen, readable: true, ply, stepTo, metadata, gameResult,
    storage: 'play_review', reportFirst, puzzlesPerspective: playerColor, footActions,
    onReportShown: () => logGA4Event({ name: 'game_review_report_shown', params: { source } }),
    head: (
      <div className="review-head">
        <span className="card-label inline-flex items-center gap-[0.35em]"><BarChart3 className="text-link" aria-hidden />Game review</span>
        <button type="button" onClick={onClose} className="review-another inline-flex items-center gap-[0.3em]" data-play-review-close><X className="h-[1em] w-[1em]" aria-hidden />Close</button>
      </div>
    ),
  });
  useEffect(() => { onBoard(board); }, [board, onBoard]);
  useEffect(() => () => onBoard(null), [onBoard]);
  return panel;
}
