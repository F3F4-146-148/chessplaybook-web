import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Key } from '@lichess-org/chessground/types';
import { BarChart3, ChevronLeft, ChevronRight, Circle, ListOrdered, Minimize2, Trophy, List, Radio, User } from 'lucide-react';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { EndCard, KingResults, ResultPoints } from './BoardResult';
import { PLAIN_REVIEW, reviewQuestion } from './reviewQuestion';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { PlayerCard, PLAYER_CLOCK_CLASS } from '@/components/chess/PlayWorkspaceCards';
import { useBoardStepInput } from '@/components/chess/useBoardStepInput';
import { Workspace, WorkspaceList, type WorkspaceMode } from '@/components/workspace/Workspace';
import { slot, footSlot } from '@/components/workspace/slots';
import { useChrome } from '@/app/SiteShell';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { PuzzleAppearanceCard } from '@/features/puzzles/components/PuzzleAppearanceCard';
import { PuzzleAnalysisCard } from '@/features/puzzles/components/PuzzleAnalysisCard';
import { ChessClock } from '@/features/online/components/ChessClock';
import { parseGame, viewerClocks } from '@/lib/game/gameModel';
import type { ChessGame } from '@/types/chess';
import { GameReviewActions } from './GameReviewActions';
import { ViewerGameReview } from './ViewerGameReview';
import type { GameReviewBoardView } from '@/features/game-review/useGameReviewPanel';
import { ReviewEvalBar } from '@/features/game-review/ReviewEvalBar';
import type { ReviewEval } from '@/features/game-review/reviewBoardEval';
import { GamePicker, type GamePickerConfig } from './GamePicker';
import { GamePgnActions } from '@/features/games/GamePgnActions';
import type { PgnExportMode, PgnExportSurface } from '@/services/analytics';

/**
 * A game on the Workspace, for every viewer (layout redesign E4b, E5; 2026-10-10).
 *
 * The owner's composition (plan §7 *E4a findings*): the context lane holds the game,
 * the two players and Go to; the activity lane holds the moves, kept in focus mode,
 * over the one-line analysis band; the toolbar steps through the game. The champion
 * viewers add Game report and Explain position; the live viewer adds running clocks
 * and follows new moves.
 *
 * The game is read with the E1 model, so a step is an index into its plies and the
 * board, the list, the clocks and the band all follow that one number. A page keys
 * this component by the game, so a different game starts fresh while a longer PGN of
 * the same game is new moves.
 *
 * THE BOARD CANNOT BE MOVED ON, but it can be drawn on (owner, E0: arrows carried
 * over from the Lichess viewer). A view-only chessground ignores drawing too, so the
 * board is interactive with no movable colour and no destinations: nothing can be
 * selected or moved, and a right-drag still draws.
 */
export interface ViewerPlayer {
  name: string;
  title?: string;
  rating?: number;
  /** One short line under the name: the result for that side, or "Live". */
  detail: string;
  /** A round portrait beside the name. */
  portrait?: string;
  /** A flag, as a badge on the portrait. */
  flag?: ReactNode;
  /** In place of White/Black, while the colours are not known (before the drawing of lots). */
  label?: string;
}

export interface ViewerGoTo {
  label: string;
  /** A route, or an action on the same page (`/analysis` review mode back to its live board). */
  to?: string;
  onClick?: () => void;
  /** A chevron pointing back or on. */
  direction: 'back' | 'forward';
}

/** One side's line on its players card, from the PGN result. */
export function sideResult(side: 'white' | 'black', result: string | undefined): string {
  if (result === '1-0') return side === 'white' ? 'Won' : 'Lost';
  if (result === '0-1') return side === 'black' ? 'Won' : 'Lost';
  if (result === '1/2-1/2') return 'Draw';
  return 'Game in progress';
}

/**
 * The main-line note (contract §9.2): the page shows the main line only and says
 * so when the PGN had more. Null when nothing was dropped, which is always the case
 * for champion and live games.
 */
const INITIAL_BOARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
/** The board as every game starts, whatever the move counters say. */
function isStartPosition(fen: string): boolean {
  return fen.trim().split(/\s+/).slice(0, 4).join(' ') === INITIAL_BOARD;
}

export function droppedNote(dropped: { variations: boolean; comments: boolean; nags: boolean }): string | null {
  const notes = dropped.comments || dropped.nags;
  if (dropped.variations && notes) return 'Side lines and comments not shown';
  if (dropped.variations) return 'Side lines not shown';
  if (notes) return 'Comments not shown';
  return null;
}

export interface GameViewerWorkspaceProps {
  pgn: string;
  /** The game card: a headline, then up to two lines, then the status. */
  info: { headline: string; lines: string[]; status: string; live?: boolean; picker?: GamePickerConfig };
  players: { white: ViewerPlayer; black: ViewerPlayer };
  goTo: ViewerGoTo[];
  /** Live: the side to move's clock runs, and new moves are followed (D31). */
  live?: boolean;
  /** Where the board opens: the starting position or the latest move. */
  initialPly: 'start' | 'latest' | number;
  /** Game report and Explain position, for a finished game (the champion viewers). */
  review?: {
    metadata: ChessGame; gameResult: 'white' | 'black' | 'draw';
    /** Start the Game report once, without a press (a game sent from /game-review, #761). */
    autoReport?: boolean; onAutoReportStarted?: () => void;
  };
  analyticsSurface: 'champion_game' | 'live_game' | 'analysis' | 'shared_game';
  boardLabel: string;
  /** The position on the board, for the page's engagement event. */
  onPositionChange?: (fen: string) => void;
  /**
   * Something above the moves in the Moves card (the match pages' trailer, 2026-11-20). `half`: it takes the upper
   * half of the card and the list the lower; otherwise it is one row.
   */
  movesMedia?: { content: ReactNode; half: boolean };
  /** A finished game's result, printed under the last move, centred under the moves, as on /play (2026-11-26). */
  result?: '1-0' | '0-1' | '1/2-1/2';
  /**
   * Copy PGN and Download PGN (#416's buttons) in a row at the top of the Moves card (owner, 2026-12-02: every
   * board, live and champion games and /analysis too). The PGN is the one this page shows, read at the press.
   * `shareId`: a stored game's public link (/game/<id>), for games played here.
   */
  pgnExport?: { fileName: string; mode: PgnExportMode; surface: PgnExportSurface; shareId?: string | null };
  /** #898: a control beside the export buttons (/analysis's Save). */
  exportExtra?: ReactNode;
  /** #898: half-moves played after each step (a saved game keeps its move left). */
  onPlyChange?: (played: number) => void;
  /** Open on the game's review, as if its button had been pressed. */
  startReview?: boolean;
}

const LINES_MIN_HEIGHT = 480;
const onHeight = (changed: () => void) => {
  window.addEventListener('resize', changed);
  return () => window.removeEventListener('resize', changed);
};

export function GameViewerWorkspace({
  pgn, info, players, goTo, live = false, initialPly, review, analyticsSurface, boardLabel, onPositionChange, movesMedia, result, pgnExport,
  exportExtra, onPlyChange, startReview = false,
}: GameViewerWorkspaceProps) {
  const parsed = useMemo(() => parseGame(pgn), [pgn]);
  const model = parsed.ok ? parsed.game : null;
  const plies = model?.plies ?? [];
  const last = plies.length - 1;
  // A number is that many half-moves played (a link's `?ply=`, #654: a champion's famous game opens at its moment).
  const [ply, setPly] = useState(() => (
    initialPly === 'latest' ? last
      : typeof initialPly === 'number' ? Math.min(Math.max(Math.floor(initialPly), 0), last + 1) - 1
        : -1));

  /*
    A NEW MOVE MOVES THE BOARD ONLY IF THE READER WAS AT THE LATEST ONE (D31).
    The Lichess viewer pulled the board to the newest position whatever the reader
    was looking at, and left its move list on the old PGN. Here the list, the clocks
    and the board all read the same plies, and a reader stepping back stays put.
  */
  const lastSeen = useRef(last);
  useEffect(() => {
    const previous = lastSeen.current;
    lastSeen.current = last;
    setPly(p => (p === previous ? last : Math.min(p, last)));
  }, [last]);

  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const current = ply >= 0 ? plies[ply] : null;
  const fen = current?.fen ?? model?.startFen ?? '';
  // Read through a ref: the page passes a new function on every render.
  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;
  useEffect(() => { if (fen) onPositionChangeRef.current?.(fen); }, [fen]);
  const onPlyChangeRef = useRef(onPlyChange);
  onPlyChangeRef.current = onPlyChange;
  useEffect(() => { onPlyChangeRef.current?.(ply + 1); }, [ply]);

  /* A game that ends while it is watched says so on the board, until it is closed or a move is stepped to. */
  const [endCard, setEndCard] = useState(false);
  const wasLive = useRef(live);
  useEffect(() => {
    if (wasLive.current && !live && result) setEndCard(true);
    wasLive.current = live;
  }, [live, result]);

  const stepTo = (to: number) => { setEndCard(false); setPly(Math.max(-1, Math.min(last, to))); };
  const attachWheel = useBoardStepInput({
    enabled: last >= 0,
    onBack: () => { setEndCard(false); setPly(p => Math.max(-1, p - 1)); },
    onForward: () => { setEndCard(false); setPly(p => Math.min(last, p + 1)); },
  });

  /* Focus mode, as on /play: columns only, and only where focus itself holds. */
  const [focusMode, setFocusMode] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode | null>(null);
  const canFocus = workspaceMode?.mode === 'columns' && workspaceMode.focusHolds;
  useEffect(() => { if (workspaceMode?.mode === 'stacked') setFocusMode(false); }, [workspaceMode]);
  const { setChromeHidden } = useChrome();
  useEffect(() => {
    setChromeHidden(focusMode);
    return () => setChromeHidden(false);
  }, [focusMode, setChromeHidden]);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape' && focusMode) setFocusMode(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);
  const { currentTheme, changeTheme } = useBoardTheme();

  /*
    #761 E2f: THE GAME REVIEW IN THE MOVES CARD, in place of the Game report dialog (owner, 2026-12-09). A page's own
    review details, else a finished game's from its PGN (a broadcast game, a shared game). Not from a set-up position
    (the report replays from the start, D36). A game sent with `autoReport` opens on its review.
  */
  const reviewInfo = useMemo(() => {
    if (review) return { metadata: review.metadata, gameResult: review.gameResult };
    if (live || !model || !result) return null;
    const h = model.headers;
    return {
      metadata: {
        playerName: '', white: h.white, black: h.black, result, event: h.event ?? '', site: '', date: h.date ?? '', eco: h.eco, opening: h.opening,
        whiteElo: h.whiteElo?.toString(), blackElo: h.blackElo?.toString(), timeControl: h.timeControl,
      } as ChessGame,
      gameResult: (result === '1-0' ? 'white' : result === '0-1' ? 'black' : 'draw') as 'white' | 'black' | 'draw',
    };
  }, [review, live, model, result]);
  const canReview = !!reviewInfo && !!model && plies.length > 0 && isStartPosition(model.startFen);
  const [reviewing, setReviewing] = useState(() => !!review?.autoReport || startReview);
  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (!review?.autoReport || autoStartedRef.current) return;
    autoStartedRef.current = true;
    setReviewing(true);
    review.onAutoReportStarted?.();
  }, [review?.autoReport]); // eslint-disable-line react-hooks/exhaustive-deps
  const reviewLabel = analyticsSurface === 'live_game' ? reviewQuestion(result, pgn) : PLAIN_REVIEW;
  /* From the card on the board: on a phone the review opens below the fold, so the page goes to it. */
  const goToReview = useRef(startReview);
  const reviewFromEndCard = () => { setEndCard(false); goToReview.current = true; setReviewing(true); };
  useEffect(() => {
    if (!reviewing || !goToReview.current || !workspaceMode) return;
    goToReview.current = false;
    if (workspaceMode?.mode === 'stacked') document.querySelector('[data-review-panel]')?.closest('.workspace-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [reviewing, workspaceMode]);
  const [reviewBoard, setReviewBoard] = useState<GameReviewBoardView | null>(null);
  const showReview = reviewing && canReview && !!model && !!reviewInfo;
  const reviewDraws = showReview && reviewBoard ? reviewBoard : null;
  /* /analysis (owner, 2026-12-16): the analysis band's evaluation as the review's bar, before a review is opened. */
  const [bandEvaluation, setBandEvaluation] = useState<ReviewEval | null>(null);

  /* The clocks at the viewed move (E3): still when stepping back, running live. */
  const clocks = model ? viewerClocks(model, ply, { live }) : {};

  const playerCard = (side: 'white' | 'black') => {
    const player = players[side];
    const clock = clocks[side];
    return (
      <PlayerCard
        /* A light dot for White and a dark one for Black, both outlined so each reads
           on the card; a hollow ring read as "empty" rather than "black". */
        icon={player.label ? <User aria-hidden /> : <Circle className={side === 'white' ? 'fill-foreground' : 'fill-background'} aria-hidden />}
        label={player.label ?? (side === 'white' ? 'White' : 'Black')}
        portrait={player.portrait}
        flag={player.flag}
        name={player.name}
        title={player.title ?? (side === 'white' ? model?.headers.whiteTitle : model?.headers.blackTitle)}
        rating={player.rating ?? (side === 'white' ? model?.headers.whiteElo : model?.headers.blackElo)}
        detail={player.detail}
        clock={clock ? <ChessClock timeMs={clock.timeMs} isActive={clock.running} isGameOver={!clock.running} className={PLAYER_CLOCK_CLASS} /> : undefined}
      />
    );
  };

  /*
    STACKED, A LIVE EVENT'S GAME: each player on a line at their side of the board (owner, 2026-12-27: on a phone the
    cards with the names, the clocks and the result are screens below). Columns have the cards beside the board.
  */
  const playerLine = (side: 'white' | 'black') => {
    const player = players[side];
    const clock = clocks[side];
    const title = player.title ?? (side === 'white' ? model?.headers.whiteTitle : model?.headers.blackTitle);
    const rating = player.rating ?? (side === 'white' ? model?.headers.whiteElo : model?.headers.blackElo);
    return (
      <div className="flex w-full min-w-0 items-center gap-2" data-viewer-player-line={side}>
        <Circle className={`h-3 w-3 shrink-0 text-muted-foreground ${side === 'white' ? 'fill-foreground' : 'fill-background'}`} aria-label={side === 'white' ? 'White' : 'Black'} />
        <span className="min-w-0 truncate font-semibold text-foreground">
          {title && <span className="mr-1 text-[0.85em] text-link">{title}</span>}{player.name}
        </span>
        {rating && <span className="shrink-0 tabular-nums text-muted-foreground">{rating}</span>}
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {result && <ResultPoints result={result} side={side} />}
          {clock && <ChessClock timeMs={clock.timeMs} isActive={clock.running} isGameOver={!clock.running} className="px-[0.5em] py-0 text-[1.1em] leading-snug" />}
        </span>
      </div>
    );
  };
  // A phone held sideways keeps its board: two lines would take a quarter of it.
  const tallEnough = useSyncExternalStore(onHeight, () => window.innerHeight >= LINES_MIN_HEIGHT, () => false);
  const atTop = orientation === 'white' ? 'black' : 'white';
  const boardLines = analyticsSurface === 'live_game' && workspaceMode?.mode === 'stacked' && tallEnough && model
    ? { above: playerLine(atTop), below: playerLine(orientation) } : undefined;

  /* A clock or a portrait needs `playPlayer`'s fourth row; without either the player is three lines (#184). Both
     cards take the same type, so White and Black always read at one size. */
  const playerType = clocks.white || clocks.black || players.white.portrait || players.black.portrait ? 'playPlayer' : 'viewerPlayer';

  const goToRow = 'card-row w-full py-[0.16em] text-left hover:text-foreground';

  /* Two lines under the headline; the main-line note, when there is one, takes the
     second, so the card keeps its declared four rows. */
  const note = model ? droppedNote(model.dropped) : null;
  const infoLines = info.lines.filter(Boolean).slice(0, note ? 1 : 2).concat(note ? [note] : []);

  return (
    <>
      {focusMode && (
        <button
          type="button"
          onClick={() => setFocusMode(false)}
          className="surface-card fixed right-4 top-4 z-50 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Minimize2 className="h-4 w-4" aria-hidden />
          Leave focus mode
          <kbd className="rounded border border-border px-1 text-[10px] text-muted-foreground">Esc</kbd>
        </button>
      )}
      <Workspace
        focus={focusMode}
        onModeChange={setWorkspaceMode}
        evalBar={analyticsSurface === 'analysis'}
        boardLines={boardLines}
        board={
          <div ref={attachWheel} data-skeleton-card="board" className="relative w-full" role="group" aria-label={boardLabel}>
            <ChessBoard
              fen={reviewDraws?.fen ?? fen}
              orientation={orientation}
              lastMove={current && (!reviewDraws || reviewDraws.showingMove) ? (current.lastMove as Key[]) : undefined}
              check={current?.check && (!reviewDraws || reviewDraws.showingMove) ? (current.color === 'white' ? 'black' : 'white') : undefined}
              turnColor={(reviewDraws?.fen ?? fen).split(' ')[1] === 'b' ? 'black' : 'white'}
              themeId={currentTheme.id}
              shapes={reviewDraws?.shapes}
              brushes={reviewDraws?.brushes}
              squareClasses={reviewDraws?.squareClasses}
            />
            {analyticsSurface === 'live_game' && result && !reviewDraws && (
              <>
                {ply === last && last >= 0 && <KingResults fen={fen} orientation={orientation} result={result} />}
                {endCard && <EndCard result={result} white={players.white.name} black={players.black.name} onClose={() => setEndCard(false)}
                  review={canReview ? { label: reviewLabel, onOpen: reviewFromEndCard } : undefined} />}
              </>
            )}
            {reviewDraws
              ? <ReviewEvalBar evaluation={reviewDraws.evaluation} orientation={orientation} />
              : analyticsSurface === 'analysis' && fen && <ReviewEvalBar evaluation={bandEvaluation} orientation={orientation} steady />}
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
          />
        }
        activity={{
          title: 'Moves',
          cards: [
            slot('viewer-moves', 'viewerMoves', showReview && model && reviewInfo ? (
              <ViewerGameReview plies={plies} startFen={model.startFen} ply={ply} stepTo={stepTo}
                metadata={reviewInfo.metadata} gameResult={reviewInfo.gameResult} source={analyticsSurface}
                puzzles={analyticsSurface === 'analysis' || analyticsSurface === 'shared_game'}
                onClose={() => setReviewing(false)} onBoard={setReviewBoard}
                footActions={pgnExport ? (
                  <span className="inline-flex items-center gap-[0.9em]">
                    {exportExtra}
                    <GamePgnActions pgn={() => pgn} fileName={pgnExport.fileName} mode={pgnExport.mode} surface={pgnExport.surface} shareId={pgnExport.shareId} />
                  </span>
                ) : undefined} />
            ) : (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <ListOrdered className="text-link" />
                  Moves
                </span>
                <div className="card-body">
                  {/* The export row: the card's title row holds only its title (owner rule), so the buttons sit in the body. */}
                  {pgnExport && (
                    <span className="card-row justify-end gap-[0.9em]" data-viewer-pgn-export>
                      {exportExtra}
                      <GamePgnActions pgn={() => pgn} fileName={pgnExport.fileName} mode={pgnExport.mode} surface={pgnExport.surface} shareId={pgnExport.shareId} />
                    </span>
                  )}
                  {movesMedia && (movesMedia.half
                    ? <div className="flex min-h-0 flex-1 flex-col">{movesMedia.content}</div>
                    : movesMedia.content)}
                  <div className="flex min-h-0 flex-1 flex-col">
                    <WorkspaceList label="Moves">
                      <GameMoveList moves={plies.map(p => p.san)} startFen={model?.startFen} currentMoveIndex={ply} onMoveClick={stepTo} scrolls={false} result={result} className="text-[0.92em]" />
                    </WorkspaceList>
                  </div>
                  {(reviewInfo || review) && model && (
                    /* #761 E2f: Review this game opens the review in this card; Explain position stays where the page had it. */
                    <div className="grid" style={{ gap: 'calc(var(--card-air) * 2)', gridTemplateColumns: canReview && review ? '1fr 1fr' : '1fr' }}>
                      {canReview && (
                        <button type="button" onClick={() => setReviewing(true)} className="card-btn w-full justify-center gap-[0.35em]" data-viewer-review-open>
                          <BarChart3 className="shrink-0 text-link" aria-hidden />
                          <span className="truncate">{reviewLabel}</span>
                        </button>
                      )}
                      {review && (
                        <GameReviewActions fen={fen} startFen={model.startFen} plies={plies} ply={ply} onGoTo={stepTo} metadata={review.metadata} gameResult={review.gameResult} report={false} />
                      )}
                    </div>
                  )}
                </div>
              </>
            ), 1, true),
          ],
          foot: footSlot('analysis', (
            <PuzzleAnalysisCard enabled={!!fen} fen={fen} orientation={orientation} surface={analyticsSurface}
              onEvaluation={analyticsSurface === 'analysis' ? setBandEvaluation : undefined} />
          )),
        }}
        context={{
          title: 'Game',
          cards: [
            slot('viewer-info', 'viewerInfo', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  {info.live ? <Radio className="text-live" /> : <Trophy className="text-link" />}
                  Game
                </span>
                <div className="card-body">
                  {info.picker
                    ? <GamePicker headline={info.headline} picker={info.picker} />
                    : <span className="card-row"><span className="truncate font-semibold text-foreground">{info.headline}</span></span>}
                  {infoLines.map(line => (
                    <span key={line} className="card-row text-[length:max(10px,0.86em)]"><span className="truncate">{line}</span></span>
                  ))}
                  <span className="card-row">
                    <span className={`font-semibold tabular-nums ${info.live ? 'text-live' : 'text-foreground'}`}>{info.status}</span>
                  </span>
                </div>
              </>
            ), 2),
            /* #538 (owner): each player's card sits on their side of the board, as on /play: the side at the top of
               the board first. Flip swaps them. */
            ...(orientation === 'white' ? (['black', 'white'] as const) : (['white', 'black'] as const))
              .map(side => slot(`viewer-${side}`, playerType, playerCard(side))),
            slot('viewer-go-to', 'viewerGoTo', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <List />
                  Go to
                </span>
                <div className="card-body" style={{ gap: 0 }}>
                  {goTo.map(item => {
                    const content = (
                      <>
                        <span>{item.label}</span>
                        {item.direction === 'back'
                          ? <ChevronLeft className="ml-auto shrink-0" />
                          : <ChevronRight className="ml-auto shrink-0" />}
                      </>
                    );
                    return item.to
                      ? <Link key={item.to + item.label} to={item.to} className={goToRow}>{content}</Link>
                      : <button key={item.label} type="button" onClick={item.onClick} className={goToRow}>{content}</button>;
                  })}
                </div>
              </>
            )),
          ],
          foot: footSlot('theme-focus', (
            <PuzzleAppearanceCard currentThemeId={currentTheme.id} onThemeChange={changeTheme} analyticsSurface={analyticsSurface} focusMode={focusMode} onToggleFocusMode={canFocus ? () => setFocusMode(value => !value) : undefined} />
          )),
        }}
      />
    </>
  );
}
