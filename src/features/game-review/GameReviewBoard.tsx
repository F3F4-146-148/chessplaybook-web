/**
 * /game-review/game, the review board (#761 D, owner 2026-12-08).
 *
 * The game a visitor brought to /game-review, reviewed on a board page in the board pages' look: the board on the
 * left, ONE review column on the right (as /play and /puzzles), the Game report in the column instead of a dialog,
 * and "Review another game" in the column, so the visitor never leaves the review.
 *
 * TWO ROUTES THAT READ AS ONE PAGE (owner's choice after Fable and Codex, 2026-12-08): a route's kind is fixed, and
 * /game-review is a Document (it carries the text Google reads) while this is a Workspace (it fits the window).
 * The game is kept in the tab's session storage (`reviewGameStore`), so a reload keeps the review; with nothing
 * kept, the page goes back to the landing. A new game REPLACES this entry in the history, so Back always returns to
 * the landing, never through older games.
 *
 * The review itself is keyed by the game: a new game remounts it, which drops every state of the old one and stops
 * its engine pass (`useGameReview`'s run is aborted on unmount).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { Key } from '@lichess-org/chessground/types';
import { BarChart3, RotateCcw } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { BoardThemePicker } from '@/components/chess/BoardThemePicker';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { Workspace, type WorkspaceMode } from '@/components/workspace/Workspace';
import { slot } from '@/components/workspace/slots';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { useChrome } from '@/app/SiteShell';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { parseGame } from '@/lib/game/gameModel';
import { OnePanelOverlay, PanelBarButtons } from '@/features/puzzles/components/OnePanelCards';
import { GamePgnActions } from '@/features/games/GamePgnActions';
import { gamePgnFileName, pgnTagDate } from '@/features/games/gamePgn';
import { logGA4Event } from '@/services/analytics';
import type { ChessGame } from '@/types/chess';
import { ImportBox } from './ImportBox';
import { useGameReviewPanel } from './useGameReviewPanel';
import { readReviewGame, saveReviewGame } from './reviewGameStore';
import type { ImportedGame } from './useGameImport';

function ReviewPlayerLine({ name, detail, side }: { name: string; detail: string; side: 'top' | 'bottom' }) {
  return (
    <div className="play-line" data-player-line={side}>
      <span className="play-line-mark" aria-hidden>{name.charAt(0)}</span>
      <span className="play-line-name">{name}</span>
      <span className="play-line-detail">{detail}</span>
    </div>
  );
}

function resultWord(side: 'white' | 'black', result: string | undefined): string {
  if (result === '1-0') return side === 'white' ? 'Won' : 'Lost';
  if (result === '0-1') return side === 'black' ? 'Won' : 'Lost';
  if (result === '1/2-1/2') return 'Draw';
  return side === 'white' ? 'White' : 'Black';
}

function Review({ game, onAnother, importing, onCancelImport, onGame }: {
  game: ImportedGame;
  onAnother: () => void;
  /** "Review another game" is open: the box over the column, the board and this game still there underneath. */
  importing: boolean;
  onCancelImport: () => void;
  onGame: (game: ImportedGame) => void;
}) {
  const parsed = useMemo(() => parseGame(game.pgn), [game.pgn]);
  const model = parsed.ok ? parsed.game : null;
  const plies = useMemo(() => model?.plies ?? [], [model]);
  const last = plies.length - 1;
  const [ply, setPly] = useState(-1);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const current = ply >= 0 ? plies[ply] : null;
  const stepTo = (to: number) => setPly(Math.max(-1, Math.min(last, to)));
  const attachWheel = useBoardStepInput({
    enabled: last >= 0,
    onBack: () => setPly(p => Math.max(-1, p - 1)),
    onForward: () => setPly(p => Math.min(last, p + 1)),
  });

  const meta = game.metadata;
  const gameResult: 'white' | 'black' | 'draw' = meta.result === '1-0' ? 'white' : meta.result === '0-1' ? 'black' : 'draw';
  const metadata: ChessGame = useMemo(() => ({
    playerName: '', white: meta.white || '', black: meta.black || '', result: meta.result || '',
    event: meta.event || '', site: '', date: meta.date || '', eco: meta.eco, opening: meta.opening,
  }), [meta]);
  const onReportShown = useCallback(() => logGA4Event({ name: 'game_review_report_shown', params: { source: game.source } }), [game.source]);
  const { panel, board } = useGameReviewPanel({
    plies, startFen: model?.startFen ?? '', readable: !!model, ply, stepTo, metadata, gameResult,
    storage: 'game_review', onReportShown,
    head: (
      <div className="review-head">
        <span className="card-label inline-flex items-center gap-[0.35em]"><BarChart3 className="text-link" aria-hidden />Game review</span>
        <button type="button" onClick={onAnother} className="review-another" data-review-another>
          <RotateCcw className="h-[1em] w-[1em]" aria-hidden />
          Review another game
        </button>
      </div>
    ),
    footActions: <GamePgnActions pgn={() => game.pgn} fileName={gamePgnFileName(meta.white || 'white', meta.black || 'black', pgnTagDate(game.pgn))} mode="imported" surface="analysis" />,
  });

  /* Focus mode and settings, as /play's one panel. */
  const [focusMode, setFocusMode] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode | null>(null);
  const canFocus = workspaceMode?.mode === 'columns' && workspaceMode.focusHolds;
  useEffect(() => { if (workspaceMode?.mode === 'stacked') setFocusMode(false); }, [workspaceMode]);
  const { setChromeHidden } = useChrome();
  useEffect(() => { setChromeHidden(focusMode); return () => setChromeHidden(false); }, [focusMode, setChromeHidden]);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape' && focusMode) setFocusMode(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);
  const { currentTheme, changeTheme } = useBoardTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const white = meta.white || 'White';
  const black = meta.black || 'Black';
  const top = orientation === 'white' ? 'black' : 'white';
  const lineFor = (side: 'white' | 'black', where: 'top' | 'bottom') => (
    <ReviewPlayerLine side={where} name={side === 'white' ? white : black} detail={resultWord(side, meta.result)} />
  );

  return (
    <>
      <BoardBackdrop quiet={focusMode} />
      <Workspace
        focus={focusMode}
        onModeChange={setWorkspaceMode}
        lanes="one"
        boardLines={{ above: lineFor(top, 'top'), below: lineFor(top === 'white' ? 'black' : 'white', 'bottom') }}
        board={
          <div ref={attachWheel} data-skeleton-card="board" className="w-full" role="group" aria-label={`Chess board, ${white} against ${black}`}>
            <ChessBoard
              fen={board.fen}
              orientation={orientation}
              lastMove={board.showingMove && current ? (current.lastMove as Key[]) : undefined}
              shapes={board.shapes}
              brushes={board.brushes}
              squareClasses={board.squareClasses}
              className="reason-marks-board"
              check={board.showingMove && current?.check ? (current.color === 'white' ? 'black' : 'white') : undefined}
              turnColor={board.fen.split(' ')[1] === 'b' ? 'black' : 'white'}
              themeId={currentTheme.id}
            />
          </div>
        }
        toolbar={
          <BoardControls
            onStart={() => stepTo(-1)}
            onBack={() => stepTo(ply - 1)}
            onForward={() => stepTo(ply + 1)}
            onReset={() => stepTo(last)}
            onFlip={() => setOrientation(o => (o === 'white' ? 'black' : 'white'))}
            historyDisabled={last < 0}
            extra={(
              <PanelBarButtons
                onFocus={canFocus ? () => setFocusMode(f => !f) : undefined}
                focused={focusMode}
                onSettings={() => setSettingsOpen(o => !o)}
              />
            )}
          />
        }
        activity={{
          title: 'Game review',
          cards: [slot('review-panel', 'reviewPanel', panel, 1, true)],
          overlay: importing ? {
            label: 'Review another game',
            content: (
              <OnePanelOverlay title="Review another game" onClose={onCancelImport}>
                <div className="review-import" data-review-import>
                  <ImportBox idPrefix="review-another" autoFocus rememberWay rows={5} onGame={onGame}
                    extra={<button type="button" className="home-btn home-btn-gold-line" onClick={onCancelImport}>Cancel</button>} />
                </div>
              </OnePanelOverlay>
            ),
          } : settingsOpen ? {
            label: 'Settings',
            content: (
              <OnePanelOverlay title="Settings" onClose={() => setSettingsOpen(false)}>
                <div className="card-body" style={{ gap: 0 }}>
                  <div data-testid="settings-board-theme">
                    <div className="mb-[0.6em] text-foreground">Board theme</div>
                    <BoardThemePicker large currentThemeId={currentTheme.id} onSelect={(id: string) => {
                      logGA4Event({ name: 'board_theme_changed', params: { theme_id: id, surface: 'game_review' } });
                      changeTheme(id);
                    }} />
                  </div>
                </div>
              </OnePanelOverlay>
            ),
          } : null,
        }}
      />
    </>
  );
}

export default function GameReviewBoard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [game, setGame] = useState<ImportedGame | null>(
    () => (location.state as { game?: ImportedGame } | null)?.game ?? readReviewGame(),
  );
  const [importing, setImporting] = useState(false);

  if (!game) return <Navigate to="/game-review" replace />;

  /* A new game replaces this history entry: Back always goes to the landing (Fable). */
  const openGame = (next: ImportedGame) => {
    saveReviewGame(next);
    setImporting(false);
    setGame(next);
    navigate('/game-review/game', { replace: true, state: { game: next } });
  };

  return (
    <main className="contents">
      <SeoHead routeKey="game-review/game" />
      <h1 className="sr-only">Game review: {game.metadata.white || 'White'} against {game.metadata.black || 'Black'}</h1>
      <Review key={game.pgn} game={game} importing={importing} onCancelImport={() => setImporting(false)} onGame={openGame}
        onAnother={() => {
          logGA4Event({ name: 'game_review_another', params: { step: 'opened' } });
          setImporting(true);
        }} />
    </main>
  );
}
