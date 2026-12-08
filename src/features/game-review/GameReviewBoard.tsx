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
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { Key } from '@lichess-org/chessground/types';
import { BarChart3, ChevronDown, ChevronUp, Lightbulb, ListOrdered, RotateCcw } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { BoardThemePicker } from '@/components/chess/BoardThemePicker';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { Workspace, WorkspaceList, type WorkspaceMode } from '@/components/workspace/Workspace';
import { slot } from '@/components/workspace/slots';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { useChrome } from '@/app/SiteShell';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { parseGame } from '@/lib/game/gameModel';
import { pliesBefore } from '@/lib/game/moveSpeech';
import { useGameReview } from '@/components/game-analysis/useGameReview';
import { buildReportView, type ClassKey } from '@/components/game-analysis/reportView';
import { ReportHeader } from '@/components/game-analysis/ReportHeader';
import { ReportGraph } from '@/components/game-analysis/ReportGraph';
import { ReportSummary } from '@/components/game-analysis/ReportSummary';
import { MoveClassTable } from '@/components/game-analysis/MoveClassTable';
import { ExplanationOverlay } from '@/components/game-analysis/ExplanationOverlay';
import { useReportPuzzles } from '@/features/game-puzzles/report/useReportPuzzles';
import { ReportPuzzlesLine } from '@/features/game-puzzles/report/ReportPuzzlesLine';
import { OnePanelOverlay, PanelBarButtons } from '@/features/puzzles/components/OnePanelCards';
import { GamePgnActions } from '@/features/games/GamePgnActions';
import { gamePgnFileName, pgnTagDate } from '@/features/games/gamePgn';
import { logGA4Event } from '@/services/analytics';
import type { ChessGame } from '@/types/chess';
import { ImportBox } from './ImportBox';
import { readReviewGame, saveReviewGame } from './reviewGameStore';
import type { ImportedGame } from './useGameImport';

const INITIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const isInitialPosition = (fen: string) => fen.trim().split(/\s+/).slice(0, 4).join(' ') === INITIAL;

/** The classes the move list marks: the ones a player looks for. Best, excellent and good are most moves. */
const MARKED: ClassKey[] = ['brilliant', 'inaccuracy', 'mistake', 'blunder', 'severe_blunder'];
const GRAPH_DOTS: ClassKey[] = ['brilliant', 'inaccuracy', 'mistake', 'blunder', 'severe_blunder'];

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
  const fen = current?.fen ?? model?.startFen ?? '';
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
  const uci = useMemo(() => plies.map(p => p.uci), [plies]);
  const sans = useMemo(() => plies.map(p => p.san), [plies]);
  const canReport = !!model && isInitialPosition(model.startFen) && plies.length > 0;

  const review = useGameReview({ currentFen: fen, moves: uci, gameResult, metadata, moveIndex: ply + 1, storage: 'game_review' });

  /* "Paste a game and the review starts": once per game (the review is keyed by the game). A restored report is
     already ready, and one without its summary runs again (b598f4bc). */
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !canReport) return;
    started.current = true;
    if (review.reportButtonState === 'ready' && review.gameSummary) return;
    void review.handleGameReport();
  }, [canReport]); // eslint-disable-line react-hooks/exhaustive-deps
  const reported = useRef(false);
  useEffect(() => {
    if (reported.current || !review.gameAnalysis) return;
    reported.current = true;
    logGA4Event({ name: 'game_review_report_shown', params: { source: game.source } });
  }, [review.gameAnalysis, game.source]);

  const reportPuzzles = useReportPuzzles({
    offered: canReport,
    ready: review.reportButtonState === 'ready',
    arrays: review.reportArrays,
    moves: uci,
    sans,
    metadata,
    gameResult,
    perspective: null,
  });

  const analysis = review.gameAnalysis;
  const view = useMemo(
    () => (analysis ? buildReportView({ analysis, summary: review.gameSummary, metadata, sans, gameResult }) : null),
    [analysis, review.gameSummary, metadata, sans, gameResult],
  );
  const dots = useMemo(
    () => (analysis?.classifiedMoves ?? [])
      .filter(m => (GRAPH_DOTS as string[]).includes(m.classification))
      .map(m => ({ position: m.moveIndex + 1, key: m.classification as ClassKey })),
    [analysis],
  );
  const marks = useMemo(() => {
    if (!analysis) return undefined;
    const out: Partial<Record<number, ClassKey>> = {};
    for (const m of analysis.classifiedMoves) {
      if ((MARKED as string[]).includes(m.classification)) out[m.moveIndex] = m.classification as ClassKey;
    }
    return out;
  }, [analysis]);
  /* The report's positions count plies played (0 = the start); the board's index counts from -1. */
  const goPosition = (position: number) => stepTo(position - 1);

  /* The moves fold, as on /play's guided game (owner, 2026-12-08), remembered in the browser; closed by default. */
  const [movesOpen, setMovesOpen] = useState(() => { try { return localStorage.getItem('cp_review_moves_open') === '1'; } catch { return false; } });
  const toggleMoves = () => setMovesOpen(o => { try { localStorage.setItem('cp_review_moves_open', o ? '0' : '1'); } catch { /* private window */ } return !o; });

  /* Explain position, beside the board in the lane's overlay (as on every game page). */
  const [explainedPly, setExplainedPly] = useState<number | null>(null);
  const explainRef = useRef<HTMLButtonElement>(null);
  const explainNow = useRef(review.handleExplainPosition);
  explainNow.current = review.handleExplainPosition;
  useEffect(() => { if (explainedPly !== null && ply === explainedPly) void explainNow.current(); }, [explainedPly, ply]);
  const firstPly = pliesBefore(model?.startFen);
  const moveLabel = (p: number) => `${Math.floor((firstPly + p) / 2) + 1}${(firstPly + p) % 2 === 0 ? '.' : '...'} ${plies[p]?.san ?? ''}`;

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

  const progress = review.reportProgress;
  const status = !canReport
    ? (model ? 'This game starts from a set-up position, so it has no report. You can step through it and explain positions.' : 'This game could not be read.')
    : review.reportButtonState === 'analyzing'
      ? (review.reportStage === 'brilliant' ? 'Checking brilliant moves' : progress ? `Analysing move ${Math.max(1, progress.current - 1)} of ${progress.total - 1}` : 'Starting the engine')
      : null;

  const panel = (
    <div className="card-body review-panel" data-review-panel>
      <div className="review-head">
        <span className="card-label inline-flex items-center gap-[0.35em]"><BarChart3 className="text-link" aria-hidden />Game review</span>
        <button type="button" onClick={onAnother} className="review-another" data-review-another>
          <RotateCcw className="h-[1em] w-[1em]" aria-hidden />
          Review another game
        </button>
      </div>

      <WorkspaceList label="Game report">
        <div className={`review-report ${movesOpen ? 'review-report-short' : ''}`}>
          {status && (
            <div className="review-status" role="status" data-review-status>
              <p className="m-0">{status}</p>
              {progress && review.reportButtonState === 'analyzing' && (
                <div className="review-progress" aria-hidden><span style={{ width: `${Math.round((progress.current / progress.total) * 100)}%` }} /></div>
              )}
            </div>
          )}
          {review.reportError && canReport && review.reportButtonState !== 'analyzing' && (
            <div className="review-status" role="alert">
              <p className="m-0">The report could not be made.</p>
              <button type="button" className="report-critical" onClick={() => void review.handleGameReport()}>Try again</button>
            </div>
          )}
          {view && analysis && (
            <div className="report-v2 flex min-w-0 flex-col" data-game-report>
              <ReportHeader view={view} />
              <div className="mt-3">
                <ReportGraph evals={analysis.evalGraph} phases={view.phases} dots={dots} currentPosition={ply + 1}
                  onMoveClick={goPosition} sans={sans} height={88} />
              </div>
              {review.gameSummary && (
                <>
                  <div className="report-rule" aria-hidden />
                  <ReportSummary summary={review.gameSummary} critical={view.critical} onMoveClick={goPosition} clamp />
                </>
              )}
              {/* THE ESTABLISHED TABLE (owner, 2026-12-08): White's count, the kind of move, Black's count, as the report
                  dialog and chess.com show it. A row with moves opens to them; each goes to its move. */}
              <div className="report-rule" aria-hidden />
              <span className="report-label">Moves</span>
              <div className="mt-2"><MoveClassTable classes={view.classes} onMoveClick={goPosition} /></div>
              {canReport && (
                <div className="report-puz-strip mt-3">
                  <ReportPuzzlesLine state={reportPuzzles.state} wanted={reportPuzzles.wanted}
                    onWanted={reportPuzzles.setWanted} onRetry={() => void reportPuzzles.retry()} />
                </div>
              )}
            </div>
          )}
        </div>
      </WorkspaceList>


      <div className="review-moves-head">
        <button type="button" onClick={toggleMoves} aria-expanded={movesOpen} aria-controls="review-moves" className="inline-flex items-center gap-[0.3em] uppercase tracking-wide hover:text-foreground" data-review-moves-toggle>
          <ListOrdered className="text-link" aria-hidden />
          Moves
          {movesOpen ? <ChevronDown className="shrink-0" aria-hidden /> : <ChevronUp className="shrink-0" aria-hidden />}
        </button>
        <GamePgnActions pgn={() => game.pgn} fileName={gamePgnFileName(meta.white || 'white', meta.black || 'black', pgnTagDate(game.pgn))} mode="imported" surface="analysis" />
      </div>
      <div id="review-moves" className={movesOpen ? 'review-moves' : 'hidden'}>
        <WorkspaceList label="Moves">
          <GameMoveList moves={sans} startFen={model?.startFen} currentMoveIndex={ply} onMoveClick={stepTo} scrolls={false}
            result={meta.result === '1-0' || meta.result === '0-1' || meta.result === '1/2-1/2' ? meta.result : undefined}
            marks={marks} className="text-[0.92em]" />
        </WorkspaceList>
        {/* EXPLAIN POSITION BELONGS TO BROWSING THE GAME, not to the report (owner, 2026-12-08: the report is the game
            overall): under the open move list, once the board is on a move. */}
        {ply >= 0 && (
          <button ref={explainRef} type="button" onClick={() => setExplainedPly(ply)}
            className="card-btn mt-[0.5em] w-full shrink-0 justify-center gap-[0.35em]" data-review-explain>
            <Lightbulb className="shrink-0" aria-hidden />
            <span className="truncate">Explain position</span>
          </button>
        )}
      </div>

      <ExplanationOverlay
        open={explainedPly !== null}
        onClose={() => setExplainedPly(null)}
        returnFocusTo={explainRef}
        structured={review.positionExplanation?.structured ?? null}
        loading={review.explanationLoading}
        error={review.explanationError}
        title="Explain position"
        description={explainedPly === null ? undefined : `After ${moveLabel(explainedPly)}.`}
        notice={explainedPly !== null && ply !== explainedPly ? (
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>The board is no longer on {moveLabel(explainedPly)}.</p>
            {ply >= 0 && (
              <button type="button" onClick={() => setExplainedPly(ply)} className="card-btn w-full justify-center gap-[0.35em]">
                <Lightbulb className="shrink-0" aria-hidden />
                <span className="truncate">Explain this position</span>
              </button>
            )}
          </div>
        ) : undefined}
      />
    </div>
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
              fen={fen}
              orientation={orientation}
              lastMove={current ? (current.lastMove as Key[]) : undefined}
              check={current?.check ? (current.color === 'white' ? 'black' : 'white') : undefined}
              turnColor={fen.split(' ')[1] === 'b' ? 'black' : 'white'}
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
                  <ImportBox idPrefix="review-another" autoFocus rows={5} onGame={onGame}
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
