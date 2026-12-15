/**
 * The game review as one piece (#761 E2, owner 2026-12-09: "this whole review should be encapsulated so we can reuse
 * it in any game", to replace the Game report dialog on games played here and online).
 *
 * A page gives it the game (its plies and start position), the move on the board and a way to move it; it returns the
 * review column (the report, the move card, the folding move list) and what the board must draw for it (a reason's
 * marks, and the better move's position and arrow while one of its reasons is pressed). The page keeps the board, the
 * toolbar, the players and the layout.
 *
 * At the start position the whole report shows; once the reader steps into the game, the graph alone with a spot on
 * the move, and the move card under it (owner, 2026-12-09). The report starts by itself once (`autoStart`).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Key } from '@lichess-org/chessground/types';
import { ChevronDown, ChevronUp, ListOrdered, Play } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { WorkspaceList } from '@/components/workspace/Workspace';
import { pliesBefore } from '@/lib/game/moveSpeech';
import type { GamePly } from '@/lib/game/gameModel';
import { useGameReview } from '@/components/game-analysis/useGameReview';
import { buildReportView, type ClassKey } from '@/components/game-analysis/reportView';
import { ReportHeader } from '@/components/game-analysis/ReportHeader';
import { gameRatings, timeClassOf } from '@/lib/rating-estimate/gameRating';
import { ReportGraph } from '@/components/game-analysis/ReportGraph';
import { ReportSummary } from '@/components/game-analysis/ReportSummary';
import { MoveClassTable } from '@/components/game-analysis/MoveClassTable';
import { useReportPuzzles } from '@/features/game-puzzles/report/useReportPuzzles';
import { ReportPuzzlesLine } from '@/features/game-puzzles/report/ReportPuzzlesLine';
import { boardMarks, NO_MARKS, reasonBrushes, type BoardMarks } from '@/features/openings/reasonBoardMarks';
import type { ChessGame } from '@/types/chess';
import { Chess } from 'chessops/chess';
import { parseFen } from 'chessops/fen';
import { makeSan } from 'chessops/san';
import { parseUci } from 'chessops/util';
import { MoveCard, type ActiveReason, type ReasonCue } from './MoveCard';
import { useMoveCard } from './useMoveCard';
import { classBadgeSvg, evalLabel, type ReviewEval } from './reviewBoardEval';

const INITIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const isInitialPosition = (fen: string) => fen.trim().split(/\s+/).slice(0, 4).join(' ') === INITIAL;

/** The SAN of a UCI move in a position, for "Better was ..."; the UCI itself if it cannot be read. */
/** A line of UCI moves as numbered SAN from a position ("29...Rxh3 30.gxh3 Qxh3"); `ply` counts half-moves before it.
 *  Stops at the first move it cannot read. */
function lineSan(fen: string, ucis: string[], ply: number): string {
  const out: string[] = [];
  try {
    const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
    for (let i = 0; i < ucis.length; i++) {
      const m = parseUci(ucis[i]);
      if (!m || !pos.isLegal(m)) break;
      const n = ply + i, white = n % 2 === 0;
      const san = makeSan(pos, m);
      out.push(white ? `${Math.floor(n / 2) + 1}.${san}` : i === 0 ? `${Math.floor(n / 2) + 1}...${san}` : san);
      pos.play(m);
    }
  } catch { /* the line read so far */ }
  return out.join(' ');
}

function sanOf(fen: string, uci: string): string {
  try {
    const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
    const m = parseUci(uci);
    return m ? makeSan(pos, m) : uci;
  } catch { return uci; }
}

/** The classes the move list marks: the ones a player looks for. Best, excellent and good are most moves. */
const MARKED: ClassKey[] = ['brilliant', 'inaccuracy', 'mistake', 'blunder', 'severe_blunder'];
const GRAPH_DOTS: ClassKey[] = ['brilliant', 'inaccuracy', 'mistake', 'blunder', 'severe_blunder'];

export interface GameReviewPanelOptions {
  /** The game's plies; empty when it could not be read. */
  plies: GamePly[];
  startFen: string;
  /** False when the game could not be read at all. */
  readable: boolean;
  /** The move on the board, -1 at the start position. */
  ply: number;
  stepTo: (ply: number) => void;
  metadata: ChessGame;
  gameResult: 'white' | 'black' | 'draw';
  /** Where the report is kept in the tab's session storage (`useGameReview`). */
  storage: string;
  /** The column's top row (its title and the page's own button). */
  head: ReactNode;
  /** Beside the Moves fold at the foot (copy and download). */
  footActions?: ReactNode;
  /** Once, when a report is first shown (the page's analytics). */
  onReportShown?: () => void;
  /** Start the report by itself (default true). */
  autoStart?: boolean;
  /** Show the whole report where the review opens, until the move shown changes (/play opens on the last move). */
  reportFirst?: boolean;
  /** The player's side for the report's puzzles (a game played here); null makes both sides' puzzles. */
  puzzlesPerspective?: 'white' | 'black' | null;
  /** Offer puzzles from the game (default true); never a champion's or a broadcast game (#510 R2). */
  puzzles?: boolean;
}

export interface GameReviewBoardView {
  /** The position the board shows: the move's, or the one before it while a better move's reason is pressed. */
  fen: string;
  /** False while the better move is shown: no last move, no check from the move played. */
  showingMove: boolean;
  shapes: BoardMarks['shapes'];
  brushes: ReturnType<typeof reasonBrushes>;
  squareClasses: BoardMarks['squares'];
  /** The evaluation of the position shown, White's side, from the report (null before it is ready): the eval bar. */
  evaluation: ReviewEval | null;
}

export function useGameReviewPanel(o: GameReviewPanelOptions): { panel: ReactNode; board: GameReviewBoardView } {
  const { plies, startFen, ply, stepTo, metadata, gameResult } = o;
  const current = ply >= 0 ? plies[ply] : null;
  const fen = current?.fen ?? startFen;
  const uci = useMemo(() => plies.map(p => p.uci), [plies]);
  const sans = useMemo(() => plies.map(p => p.san), [plies]);
  const canReport = o.readable && isInitialPosition(startFen) && plies.length > 0;

  const review = useGameReview({ currentFen: fen, moves: uci, gameResult, metadata, moveIndex: ply + 1, storage: o.storage });

  /* Once per game (the review is keyed by the game). A restored report is already ready, and one without its summary
     runs again (b598f4bc). */
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !canReport || o.autoStart === false) return;
    started.current = true;
    if (review.reportButtonState === 'ready' && review.gameSummary) return;
    void review.handleGameReport();
  }, [canReport]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useRef(false);
  const onReportShown = o.onReportShown;
  useEffect(() => {
    if (shown.current || !review.gameAnalysis) return;
    shown.current = true;
    onReportShown?.();
  }, [review.gameAnalysis, onReportShown]);

  const reportPuzzles = useReportPuzzles({
    offered: canReport && o.puzzles !== false,
    ready: review.reportButtonState === 'ready',
    arrays: review.reportArrays,
    moves: uci,
    sans,
    metadata,
    gameResult,
    perspective: o.puzzlesPerspective ?? null,
  });

  const analysis = review.gameAnalysis;
  /* The report's evaluation of a position (0 = the start), White's side; null before the report or past its end. */
  const mates = review.reportArrays?.mateIn;
  const positionEval = useCallback((position: number): ReviewEval | null => {
    const cp = analysis?.evalGraph[position];
    return cp === undefined ? null : { cp, mate: mates?.[position] ?? null };
  }, [analysis, mates]);
  const view = useMemo(
    () => (analysis ? buildReportView({ analysis, summary: review.gameSummary, metadata, sans, gameResult }) : null),
    [analysis, review.gameSummary, metadata, sans, gameResult],
  );
  /* Each side's level of play (#900): from both players' ratings in the game and their accuracies, by the time class's
     function. A game without both ratings shows none (owner, option 1). */
  const levels = useMemo(() => (analysis
    ? gameRatings({
      whiteRating: Number(metadata.whiteElo) || null, blackRating: Number(metadata.blackElo) || null,
      whiteAccuracy: analysis.whiteAccuracy, blackAccuracy: analysis.blackAccuracy,
      timeClass: timeClassOf(metadata.timeControl),
    })
    : null), [analysis, metadata.whiteElo, metadata.blackElo, metadata.timeControl]);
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
  /* How the reader took their first step, for `game_review_started`; the board's own controls when nothing here set it. */
  const startHow = useRef<'button' | 'report' | 'list' | null>(null);
  const goPosition = (position: number) => { startHow.current ??= 'report'; stepTo(position - 1); };
  const stepFromList = (p: number) => { startHow.current ??= 'list'; stepTo(p); };

  /* The moves fold, as on /play's guided game (owner, 2026-12-08), remembered in the browser; closed by default. */
  const [movesOpen, setMovesOpen] = useState(() => { try { return localStorage.getItem('cp_review_moves_open') === '1'; } catch { return false; } });
  const toggleMoves = () => setMovesOpen(v => { try { localStorage.setItem('cp_review_moves_open', v ? '0' : '1'); } catch { /* private window */ } return !v; });

  const firstPly = pliesBefore(startFen);
  const moveLabel = (p: number) => `${Math.floor((firstPly + p) / 2) + 1}${(firstPly + p) % 2 === 0 ? '.' : '...'} ${plies[p]?.san ?? ''}`;
  const classified = useMemo(() => analysis?.classifiedMoves.find(m => m.moveIndex === ply), [analysis, ply]);
  const reportReady = review.reportButtonState === 'ready' && !!analysis;
  /* Opened on a move (/play: the last one), the whole report first; the move card from the first step (owner, 2026-12-09). */
  const [openedAt] = useState(ply);
  const [stepped, setStepped] = useState(false);
  const startLogged = useRef(false);
  useEffect(() => {
    if (ply === openedAt) return;
    setStepped(true);
    if (startLogged.current || !reportReady) return;
    startLogged.current = true;
    logGA4Event({ name: 'game_review_started', params: { how: startHow.current ?? 'board' } });
  }, [ply, openedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const browsing = ply >= 0 && !movesOpen && !(o.reportFirst && !stepped);
  /* START REVIEW (owner, 2026-12-13, after chess.com's big button): in the move card's place at the start of the game,
     every time the reader is back there (owner: it showed only before the first step); on a page that opens on a move,
     until the first step. It goes to move 1 and its card. */
  const showStart = canReport && reportReady && !movesOpen && (ply < 0 || (!!o.reportFirst && !stepped));
  const startReview = () => { startHow.current ??= 'button'; stepTo(0); };
  const card = useMoveCard({ ply, moves: uci, classified, fenAfter: current?.fen ?? '', enabled: reportReady && canReport });
  const [activeReason, setActiveReason] = useState<ActiveReason>(null);
  /* The hand cue (MoveCard), in every review until the reader's first press on a reason in it (owner, 2026-12-13: once a
     browser hid it from every later game); then held invisible for the rest of that move and gone from the next. The
     review is mounted per game, so this state is the review's. */
  const [cueSeen, setCueSeen] = useState(false);
  const [cueFadingAt, setCueFadingAt] = useState<number | null>(null);
  const preselectedAt = useRef<number | null>(null);
  /* ANY PRESS ON A REASON ANSWERS THE CUE (owner, 2026-12-15: it took two). The first reason starts selected, so the
     first press on it unselects it (a is null); that press counted for nothing and the cue stayed for a second one. */
  const selectReason = (a: ActiveReason) => {
    if (!cueSeen) {
      setCueSeen(true);
      setCueFadingAt(ply);
      logGA4Event({ name: 'game_review_reason_shown', params: { list: (a ?? activeReason)?.list ?? 'played' } });
    }
    setActiveReason(a);
  };
  const cue: ReasonCue = !cueSeen ? 'show' : cueFadingAt === ply ? 'fading' : null;
  useEffect(() => { setActiveReason(null); preselectedAt.current = null; setCueFadingAt(null); }, [ply]);
  /* THE FIRST REASON STARTS SELECTED (owner, 2026-12-13): something is on the board from the start. Only a reason of the
     move played and with marks: a better move's reason would turn the board back to the position before the move.
     Once per visit to a move (a reader who unselects it keeps it unselected while there; going back to it selects it
     again, the defect the owner found going back to the start); never counted as the cue answered. */
  useEffect(() => {
    if (card.status !== 'ready' || preselectedAt.current === ply) return;
    preselectedAt.current = ply;
    const i = card.card.played?.findIndex(r => r.marks.length > 0) ?? -1;
    if (i >= 0) setActiveReason({ list: 'played', index: i });
  }, [ply, card]); // eslint-disable-line react-hooks/exhaustive-deps
  const fenBeforeMove = ply > 0 ? plies[ply - 1].fen : startFen;
  const bestSan = card.status === 'ready' && card.card.better ? sanOf(fenBeforeMove, card.card.better.move) : null;
  /* The report's best move for the move shown, with its number, for the comment's "(best move: 23...Rxc4)". */
  /* SF'S LINE FOR THE RECOMMENDED MOVE (owner, 2026-12-13: "indicate that variation of SF ... with sacrifices or the
     alternative we recommend"): the report's own depth-16 line from the position before the move, its first 6 moves,
     only when it starts with the best move the card names. */
  const bestLineText = useMemo(() => {
    const line = review.bestLines?.[ply];
    if (!classified || classified.isBestMove || !line?.length || line[0] !== classified.bestMove || ply < 0) return null;
    return lineSan(fenBeforeMove, line.slice(0, 6), firstPly + ply) || null;
  }, [review.bestLines, classified, fenBeforeMove, firstPly, ply]);
  const bestMoveLabel = useMemo(() => {
    if (!classified || classified.isBestMove || !classified.bestMove || ply < 0) return null;
    try {
      const san = sanOf(fenBeforeMove, classified.bestMove);
      return `${Math.floor((firstPly + ply) / 2) + 1}${(firstPly + ply) % 2 === 0 ? '.' : '...'}${san}`;
    } catch { return null; }
  }, [classified, fenBeforeMove, firstPly, ply]);
  const brushes = useMemo(() => reasonBrushes(), []);
  const reasonMarksOnBoard = useMemo(() => {
    if (card.status !== 'ready' || !activeReason || !current) return NO_MARKS;
    const list = activeReason.list === 'played' ? card.card.played : card.card.better?.reasons;
    const r = list?.[activeReason.index];
    return r ? boardMarks(r.marks.join(' '), current.color) : NO_MARKS;
  }, [card, activeReason, current]);
  /* A reason of the better move is shown on the position BEFORE the move, with the better move as an arrow in the
     trainer's move colour; its marks belong to that position. */
  const showingBetter = activeReason?.list === 'better' && card.status === 'ready' && !!card.card.better;
  const progress = review.reportProgress;
  const status = !canReport
    ? (o.readable ? 'This game starts from a set-up position, so it has no report. You can step through its moves.' : 'This game could not be read.')
    : review.reportButtonState === 'analyzing'
      ? (review.reportStage === 'brilliant' ? 'Checking brilliant moves' : progress ? `Analysing move ${Math.max(1, progress.current - 1)} of ${progress.total - 1}` : 'Starting the engine')
      : null;
  const result = metadata.result === '1-0' || metadata.result === '0-1' || metadata.result === '1/2-1/2' ? metadata.result : undefined;

  /* MORE BELOW (owner, 2026-12-13: most of the report sat under the card's edge with nothing saying so). The report
     dialog's pill, on the report's own scroller: shown while more is below, gone at the bottom. A scrollbar is not
     enough: a Mac or a phone hides it until used. */
  const reportListRef = useRef<HTMLDivElement>(null);
  const [reportMore, setReportMore] = useState(false);
  const measureReportMore = useCallback(() => {
    const el = reportListRef.current;
    setReportMore(!!el && el.scrollHeight - el.scrollTop - el.clientHeight > 12);
  }, []);
  useEffect(() => {
    const el = reportListRef.current;
    if (!el) return;
    measureReportMore();
    el.addEventListener('scroll', measureReportMore, { passive: true });
    if (typeof ResizeObserver === 'undefined') return () => el.removeEventListener('scroll', measureReportMore);
    const ro = new ResizeObserver(measureReportMore);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => { el.removeEventListener('scroll', measureReportMore); ro.disconnect(); };
  }, [measureReportMore]);

  const panel = (
    <div className="card-body review-panel" data-review-panel data-browsing={browsing || undefined}>
      {o.head}

      <WorkspaceList label="Game report" listRef={reportListRef}>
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
              {!browsing && <ReportHeader view={view} levels={levels} />}
              {!browsing && <div className="report-rule" aria-hidden />}
              <div>
                <ReportGraph evals={analysis.evalGraph} phases={view.phases} dots={dots} currentPosition={ply + 1}
                  onMoveClick={goPosition} sans={sans} height={88} spot={browsing} />
              </div>
              {!browsing && review.gameSummary && (
                <>
                  <div className="report-rule" aria-hidden />
                  <ReportSummary summary={review.gameSummary} critical={view.critical} onMoveClick={goPosition} clamp />
                </>
              )}
              {/* The puzzles just above the moves table (owner, 2026-12-15). */}
              {!browsing && canReport && o.puzzles !== false && (
                <div className="report-puz-strip mt-3">
                  <ReportPuzzlesLine state={reportPuzzles.state} wanted={reportPuzzles.wanted}
                    onWanted={reportPuzzles.setWanted} onRetry={() => void reportPuzzles.retry()} />
                </div>
              )}
              {/* THE ESTABLISHED TABLE (owner, 2026-12-08): White's count, the kind of move, Black's count, as the report
                  dialog and chess.com show it. A row with moves opens to them; each goes to its move. */}
              {!browsing && (
                <>
                  <div className="report-rule" aria-hidden />
                  <span className="report-label">Moves</span>
                  <div className="mt-2"><MoveClassTable classes={view.classes} onMoveClick={goPosition} /></div>
                </>
              )}
            </div>
          )}
        </div>
        {reportMore && (
          <div className="pointer-events-none sticky bottom-0 h-0" aria-hidden data-report-more>
            <div className="report-more report-more-panel">
              <button type="button" tabIndex={-1} className="pointer-events-auto"
                onClick={() => reportListRef.current?.scrollBy({ top: reportListRef.current.clientHeight * 0.7, behavior: 'smooth' })}>
                More below <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </WorkspaceList>

      {showStart && (
        <div className="review-start" data-review-start>
          <button type="button" className="review-start-button" onClick={startReview}>
            <Play aria-hidden />
            Start review
          </button>
        </div>
      )}
      {!movesOpen && !showStart && (
        <div className="review-moves" data-review-move-card>
          <MoveCard label={ply >= 0 ? moveLabel(ply) : null} ply={ply}
              classKey={classified ? (classified.classification as ClassKey | 'book') : null}
              state={card} evalText={ply >= 0 ? (() => { const e = positionEval(ply + 1); return e ? evalLabel(e) : null; })() : null} bestSan={bestSan} bestMove={bestMoveLabel} bestLine={bestLineText} active={activeReason} onSelect={selectReason} cue={cue}
              reportReady={reportReady || !canReport} />
        </div>
      )}
      <div id="review-moves" className={movesOpen ? 'review-moves' : 'hidden'}>
        <WorkspaceList label="Moves">
          <GameMoveList moves={sans} startFen={startFen} currentMoveIndex={ply} onMoveClick={stepFromList} scrolls={false}
            result={result} marks={marks} className="text-[0.92em]" />
        </WorkspaceList>
      </div>
      <div className="review-moves-head">
        <button type="button" onClick={toggleMoves} aria-expanded={movesOpen} aria-controls="review-moves" className="inline-flex items-center gap-[0.3em] uppercase tracking-wide hover:text-foreground" data-review-moves-toggle>
          <ListOrdered className="text-link" aria-hidden />
          Moves
          {movesOpen ? <ChevronDown className="shrink-0" aria-hidden /> : <ChevronUp className="shrink-0" aria-hidden />}
        </button>
        {o.footActions}
      </div>
    </div>
  );

  /* One object per change of what the board draws, so a page can lift it into its own state without a loop. */
  const betterMove = showingBetter && card.status === 'ready' ? card.card.better?.move ?? null : null;
  /* THE MOVE'S CLASS ON ITS SQUARE (owner, 2026-12-15, as chess.com's review): a badge on the square the move landed on,
     while the move played is shown. */
  const badgeTo = !showingBetter && classified && current ? (current.uci.slice(2, 4) as Key) : null;
  const badgeKey = classified ? (classified.classification as ClassKey | 'book') : null;
  const board = useMemo<GameReviewBoardView>(() => ({
    fen: showingBetter ? fenBeforeMove : fen,
    showingMove: !showingBetter,
    shapes: [
      ...(betterMove ? [{ orig: betterMove.slice(0, 2) as Key, dest: betterMove.slice(2, 4) as Key, brush: 'move' }] : []),
      ...reasonMarksOnBoard.shapes,
      ...(badgeTo && badgeKey ? [{ orig: badgeTo, brush: '', customSvg: { html: classBadgeSvg(badgeKey) } }] : []),
    ],
    brushes,
    squareClasses: reasonMarksOnBoard.squares,
    evaluation: showingBetter ? positionEval(ply) : positionEval(ply + 1),
  }), [showingBetter, fenBeforeMove, fen, betterMove, reasonMarksOnBoard, brushes, badgeTo, badgeKey, positionEval, ply]);

  return { panel, board };
}
