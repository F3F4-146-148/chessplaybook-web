import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Color, Key } from '@lichess-org/chessground/types';
import { parseSan } from 'chessops/san';
import { makeUci } from 'chessops/util';
import { BarChart3, ChevronDown, ChevronRight, ChevronUp, Flag, Minimize2, Play, Radio, Swords, Trophy, CircleUserRound, Volume2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PlayGameReview } from '../components/PlayGameReview';
import type { GameReviewBoardView } from '@/features/game-review/useGameReviewPanel';
import { ReviewEvalBar } from '@/features/game-review/ReviewEvalBar';

import { ChessBoard } from '@/components/chess/ChessBoard';
import { BoardControls } from '@/components/chess/BoardControls';
import { GameMoveList } from '@/components/chess/GameMoveList';
import { GameReviewActions } from '@/components/game-viewer/GameReviewActions';
import { parseGame } from '@/lib/game/gameModel';
import type { ChessGame } from '@/types/chess';
import { Workspace, WorkspaceList, type WorkspaceMode } from '@/components/workspace/Workspace';
import { slot, footSlot } from '@/components/workspace/slots';
import { useAnchoredPopover } from '@/components/workspace/useAnchoredPopover';
import { PlayerCard, PLAYER_CLOCK_CLASS } from '@/components/chess/PlayWorkspaceCards';
import { useChrome } from '@/app/SiteShell';
import SeoHead from '@/components/SeoHead';
import RouteHeading from '@/components/RouteHeading';
import { PageQuestions } from '@/components/PageQuestions';
import { useBoardTheme } from '@/hooks/useBoardTheme';
import { positionFromFen, applyMove, isPromotion, toUci } from '@/components/chess/chessLogic';
import type { ChessPosition } from '@/components/chess/chessLogic';
import { PuzzleAppearanceCard } from '@/features/puzzles/components/PuzzleAppearanceCard';
import { PuzzleAnalysisCard } from '@/features/puzzles/components/PuzzleAnalysisCard';
import { ChessClock } from '@/features/online/components/ChessClock';
import { soundService } from '@/services/SoundService';
import { useComputerGame } from '../hooks/useComputerGame';
import { readPositionDeepLink } from '@/lib/positionDeepLink';
import { addressSearch } from '@/app/viewState';
import { defaultLevelId, findLevel, nearestMasterLevel, playLevels, type PlayLevel } from '../services/playLevels';
import { CHAMPION_BOT_LIVE, GUIDED_LIVE, MAIA_LIVE, MASTER_LIVE } from '@/design/designFlags';
import { MasterStrip } from '../components/MasterStrip';
import { GUIDED_INVITATION, GuidedLimitLine, GuidedPlayBlock, GuidedSummary, GuidedSwitchRow, readGuidedMock } from '../components/GuidedMock';
import { useGuidedLimit } from '../guided/useGuidedLimit';
import { GuidedAsk, GUIDED_ASK_TITLE } from '../components/GuidedAsk';
import { useGuidedSummary } from '../guided/useGuidedSummary';
import { useOpeningStage } from '../guided/useOpeningStage';
import { biggestMistakes, ENGINE_BUSY_LINE, useGuidedGame } from '../guided/useGuidedGame';
import type { GuidedLine } from '../guided/guidedApi';
import { boardMarks, NO_MARKS, reasonBrushes } from '@/features/openings/reasonBoardMarks';
import { useGuidedHelp } from '../guided/useGuidedHelp';
import { usePlayGameStore } from '../stores/gameStore';
import type { Guide } from '../hooks/useComputerGame';
import { keepEndedGame, readKeptEndedGame, type KeptEndedGame } from '../lib/endedGameKeep';
import { logGA4Event } from '@/services/analytics';
import { GamePgnActions } from '@/features/games/GamePgnActions';
import { buildGamePgn, gamePgnFileName } from '@/features/games/gamePgn';
import { fetchStoredGamePgn } from '@/features/games/storedGame';
import { useAuth } from '@/features/auth/AuthContext';
import { useMasterVoice } from '@/features/master/useMasterVoice';
import { asSpokenSentence, useReasonVoice } from '@/features/openings/reasonVoice';
import { chosenEventLine } from '@/features/master/eventLines';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { BoardThemePicker } from '@/components/chess/BoardThemePicker';
import { OnePanelOverlay, PanelBarButtons } from '@/features/puzzles/components/OnePanelCards';
import { PuzzleMaster } from '@/features/puzzles/components/PuzzleLiveCard';
import { Toggle } from '@/features/puzzles/components/TrainerUI';
import { playLayoutArm } from '../lib/playLayoutArm';
import type { MasterExpression } from '@/components/master/masterAssets';

const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const TIME_CONTROLS = [
  { id: 'unlimited', label: 'Unlimited', initial: null, increment: 0 },
  { id: '3+0', label: '3+0', initial: 180, increment: 0 },
  { id: '5+0', label: '5+0', initial: 300, increment: 0 },
  { id: '10+0', label: '10+0', initial: 600, increment: 0 },
  { id: '15+10', label: '15+10', initial: 900, increment: 10 },
] as const;

interface HistoryEntry {
  fen: string;
  lastMove?: Key[];
  turnColor: Color;
  isCheck: boolean;
}

/** The levels of this build (MASTER_CHARACTER_IMPLEMENTATION_PLAN D3): today's eight while MAIA_LIVE is off. */
const LEVELS = playLevels(MAIA_LIVE, CHAMPION_BOT_LIVE);

/** "Level 4 · Intermediate" as today; "The Master · 1400" for his levels. */
function levelLabel(level: PlayLevel): string {
  if (level.kind === 'champion') return level.name;
  return level.kind === 'master' ? `The Master · ${level.approxRating}` : `Level ${level.stockfish.level} · ${level.name}`;
}

/** The short form on the game card: "Level 4" as today, "The Master 1400" for his. */
function levelShort(level: PlayLevel): string {
  if (level.kind === 'champion') return level.name;
  return level.kind === 'master' ? `The Master ${level.approxRating}` : `Level ${level.stockfish.level}`;
}

/** #654: a champion bot's line (owner-approved wording, 2026-12-10). Too long for the bar above the board on a phone. */
const CHAMPION_LINE = 'Plays his own openings.';

function EngineLevelPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { open, setOpen, triggerRef, panelRef: menuRef, style: position, room } = useAnchoredPopover({ matchWidth: true });
  const selected = findLevel(LEVELS, value);

  return (
    <div className="flex flex-col" style={{ gap: 'var(--card-air)' }}>
      <span className="text-[0.8em] uppercase tracking-wide text-muted-foreground">Engine level</span>
      <button ref={triggerRef} type="button" onClick={() => setOpen(current => !current)} aria-expanded={open} aria-haspopup="listbox" className="flex w-full items-center justify-between rounded-[0.4em] border border-border bg-accent/20 px-[0.6em] py-[0.3em] text-left text-[0.92em] font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20">
        <span className="truncate">{levelLabel(selected)}</span><ChevronDown className={`shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && createPortal(
        <div ref={menuRef} role="listbox" aria-label="Engine level" className="fixed z-[100] overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-2xl thin-scroll" style={{ ...position, maxHeight: Math.min(320, room) }}>
          {LEVELS.map((level, i) => (
            <div key={level.id}>
              {/* With the Master: a heading over his levels, and over the computer's strong ones after them. */}
              {level.kind === 'master' && LEVELS[i - 1]?.kind !== 'master' && (
                <div role="presentation" className="px-3 pb-1 pt-2 text-[0.7rem] uppercase tracking-wide text-muted-foreground">The Master, plays like a person</div>
              )}
              {level.kind === 'stockfish' && LEVELS[i - 1]?.kind === 'master' && (
                <div role="presentation" className="px-3 pb-1 pt-2 text-[0.7rem] uppercase tracking-wide text-muted-foreground">The computer</div>
              )}
              {level.kind === 'champion' && LEVELS[i - 1]?.kind !== 'champion' && (
                <div role="presentation" className="px-3 pb-1 pt-2 text-[0.7rem] uppercase tracking-wide text-muted-foreground">World champions</div>
              )}
              <button type="button" role="option" aria-selected={level.id === value} onClick={() => { onChange(level.id); setOpen(false); }} className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-accent/60 ${level.id === value ? 'bg-primary/10 text-link' : ''}`}>
                {level.kind === 'champion' ? (
                  <span className="flex flex-col">
                    <span className="font-medium">{levelLabel(level)}</span>
                    <span className="text-xs text-muted-foreground">{CHAMPION_LINE}</span>
                  </span>
                ) : <span className="font-medium">{levelLabel(level)}</span>}
                {/* his rows already name the rating ("The Master · 1400") */}
                {level.kind === 'stockfish' && <span className="ml-3 text-xs text-muted-foreground">{level.stockfish.ratingText}</span>}
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

/**
 * A PLAYER AS A LINE ABOVE OR BELOW THE BOARD (one panel, the owner's mock frames 7-7f, 2026-12-04): the mark, the
 * name, the level or colour, his state (Thinking..., Waiting), and the clock at the line's end when the game is timed.
 * One line, never wrapped: the row is a fixed height the board gives up (`boardLines`).
 */
/* The clock on a player's line: the clock's own colours (the side to move lit), at the line's size. */
const LINE_CLOCK_CLASS = 'px-[0.5em] py-0 text-[1.1em] leading-snug';

function PlayerLine({ name, detail, status, clock, side }: { name: string; detail: string; status?: string; clock?: ReactNode; side: 'opponent' | 'you' }) {
  return (
    <div className="play-line" data-player-line={side}>
      <span className="play-line-mark" aria-hidden>{name.charAt(0)}</span>
      <span className="play-line-name">{name}</span>
      <span className="play-line-detail">{detail}</span>
      {status && <span className="play-line-status" data-muted={side === 'you' || undefined}>{status}</span>}
      {clock && <span className="play-line-clock">{clock}</span>}
    </div>
  );
}

function buildHistory(moves: string[], startFen = STARTING_FEN): HistoryEntry[] {
  let position = positionFromFen(startFen);
  if (!position) return [];
  const history: HistoryEntry[] = [{
    fen: startFen,
    turnColor: position.turnColor,
    isCheck: position.isCheck,
  }];
  for (const san of moves) {
    const move = parseSan(position.chess, san);
    if (!move) break;
    const uci = makeUci(move);
    const next = applyMove(position, uci);
    if (!next) break;
    position = next;
    history.push({
      fen: next.fen,
      lastMove: [uci.slice(0, 2) as Key, uci.slice(2, 4) as Key],
      turnColor: next.turnColor,
      isCheck: next.isCheck,
    });
  }
  return history;
}

export function PlayComputer() {
  const navigate = useNavigate();
  const location = useLocation();
  /*
    A POSITION TO PLAY ON FROM (opening trainer E3b, F7): `?fen=...&orientation=...`, as /analysis takes it. The
    trainer opens it in a new tab after a move outside the book. Without it, /play is unchanged.
  */
  const fromPosition = useMemo(() => readPositionDeepLink(addressSearch(location.search, location.hash)).value, [location.search, location.hash]);
  /* #428 A4: the guided game's DEV-only mock (`?guidedMock=1` or `=warn`); null in a production build. */
  const guidedMock = useMemo(() => readGuidedMock(location.search), [location.search]);
  /* The switch is ON by default (owner, 2026-11-26) and remembered per browser once changed (analysis 4.2). */
  const [guidedOn, setGuidedOnState] = useState(() => { if (guidedMock === 'warn') return true; try { return localStorage.getItem('cp_guided_on') !== '0'; } catch { return true; } });
  const setGuidedOn = (on: boolean) => { setGuidedOnState(on); try { localStorage.setItem('cp_guided_on', on ? '1' : '0'); } catch { /* private window */ } };
  /* In a guided game the move list starts collapsed, remembered per browser (owner, 2026-11-26: beginners do not read
     the notation yet, "point the squares"), so his speech area can take the card. */
  const [guidedMovesOpen, setGuidedMovesOpen] = useState(() => { try { return localStorage.getItem('cp_guided_moves_open') === '1'; } catch { return false; } });
  const toggleGuidedMoves = () => setGuidedMovesOpen((o) => { try { localStorage.setItem('cp_guided_moves_open', o ? '0' : '1'); } catch { /* private window */ } return !o; });
  const startFen = fromPosition?.fen ?? STARTING_FEN;
  const startTurn: Color = positionFromFen(startFen)?.turnColor ?? 'white';
  /* #428 B4: the guided game's guide, given to the computer game; a ref, since the two hooks need each other */
  const guideRef = useRef<Guide | null>(null);
  const [gameState, actions] = useComputerGame({ guideRef });
  const { timeout } = actions;
  const [selectedColor, setSelectedColor] = useState<Color>(fromPosition?.orientation ?? 'white');
  useEffect(() => { if (fromPosition) setSelectedColor(fromPosition.orientation); }, [fromPosition]);
  const [activeColor, setActiveColor] = useState<Color>('white');
  /* An opponent chosen in the address (`?level=champion-fischer`, from a champion's page); only an id /play offers. */
  const linkedLevelId = useMemo(() => {
    const id = new URLSearchParams(addressSearch(location.search, location.hash)).get('level');
    return id && LEVELS.some((l) => l.id === id) ? id : null;
  }, [location.search, location.hash]);
  const [selectedLevelId, setSelectedLevelId] = useState(() => linkedLevelId ?? defaultLevelId(MAIA_LIVE));
  useEffect(() => { if (linkedLevelId) setSelectedLevelId(linkedLevelId); }, [linkedLevelId]);
  const [selectedTimeControl, setSelectedTimeControl] = useState<(typeof TIME_CONTROLS)[number]>(TIME_CONTROLS[0]);
  const [activeTimeControl, setActiveTimeControl] = useState<(typeof TIME_CONTROLS)[number]>(TIME_CONTROLS[0]);
  const [whiteMs, setWhiteMs] = useState<number | null>(null);
  const [blackMs, setBlackMs] = useState<number | null>(null);
  const previousPlyRef = useRef(0);
  const [focusMode, setFocusMode] = useState(false);
  /* #428 E2: a warning is held (set below, once the guided game is known); focus mode's Escape stands aside then. */
  const warningHeldRef = useRef(false);
  const [soundEnabled, setSoundEnabled] = useState(soundService.enabled);
  const [viewPly, setViewPly] = useState<number | null>(null);
  const [reviewPosition, setReviewPosition] = useState<{ position: ChessPosition; lastMove: Key[] } | null>(null);
  /*
    THE WORKSPACE SIZES EVERYTHING (layout redesign D1). The tier widths, the
    board chrome, `useBoardSize`, `useNavTotal` and `layoutMode` are gone: the
    board and the lanes are CSS from the layout tokens, as on /puzzles.

    FOCUS MODE IS COLUMNS-ONLY and offered only where focus itself stays columns
    (owner, 2026-10-08; the rule /puzzles follows): the Workspace reports its
    mode from its container query, and stacking leaves focus mode.
  */
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode | null>(null);
  /* One panel (board pages plan C1): `c` unless the tab asked for `?layout=b`. Read once; the built page is `c`. */
  const [arm] = useState(() => playLayoutArm());
  const oneLane = arm === 'c';
  /* One panel: the gear opens Settings, Your game's Change opens the choices, both over the panel. */
  const [panelOpen, setPanelOpen] = useState<'settings' | 'game' | null>(null);
  /* Where focus goes back to when a panel closes: the control that opened it (as /puzzles). */
  const panelOpener = useRef<HTMLElement | null>(null);
  /* One panel: his face reports whether its speaker fits, and he says nothing where it does not (he never talks where
     he cannot be muted, as on /puzzles; code review, 2026-12-04: on small phones the face is under the speaker's size). */
  const [faceShown, setFaceShown] = useState(true);
  const openPanel = useCallback((which: 'settings' | 'game') => {
    const active = document.activeElement;
    panelOpener.current = active instanceof HTMLElement && active !== document.body ? active : null;
    setPanelOpen(which);
  }, []);
  useEffect(() => {
    if (panelOpen !== null || !panelOpener.current) return;
    const opener = panelOpener.current;
    panelOpener.current = null;
    requestAnimationFrame(() => { if (opener.isConnected) opener.focus(); });
  }, [panelOpen]);
  const canFocus = workspaceMode?.mode === 'columns' && workspaceMode.focusHolds;
  useEffect(() => {
    if (workspaceMode?.mode === 'stacked') setFocusMode(false);
  }, [workspaceMode]);
  /* Focus mode asks the shell to hide the nav, and gives it back on unmount. */
  const { setChromeHidden } = useChrome();
  useEffect(() => {
    setChromeHidden(focusMode);
    return () => setChromeHidden(false);
  }, [focusMode, setChromeHidden]);
  const { currentTheme, changeTheme } = useBoardTheme();
  const [gameStartFen, setGameStartFen] = useState(startFen);
  const history = useMemo(() => buildHistory(gameState.sanMoves, gameStartFen), [gameState.sanMoves, gameStartFen]);
  const latestPly = history.length - 1;
  const currentPly = viewPly ?? latestPly;
  const historyEntry = viewPly === null ? null : history[currentPly];
  const levelInPlay: PlayLevel = gameState.gameStatus !== 'idle' && gameState.level ? gameState.level : findLevel(LEVELS, selectedLevelId);
  const isEnded = gameState.gameStatus === 'ended';

  useEffect(() => {
    if (viewPly !== null && viewPly >= latestPly) setViewPly(null);
  }, [latestPly, viewPly]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // E2 (Fable): while a warning is held, Escape is his Play on, never also "leave focus mode"
      if (event.key === 'Escape' && focusMode && !warningHeldRef.current) setFocusMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);

  useEffect(() => {
    if (gameState.gameStatus !== 'playing' || activeTimeControl.initial === null) return;
    const timer = window.setInterval(() => {
      const update = gameState.turnColor === 'white' ? setWhiteMs : setBlackMs;
      update(current => {
        if (current === null) return null;
        const next = Math.max(0, current - 250);
        if (next === 0) timeout(gameState.turnColor);
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [activeTimeControl.initial, gameState.gameStatus, gameState.turnColor, timeout]);

  useEffect(() => {
    const ply = gameState.sanMoves.length;
    if (ply <= previousPlyRef.current || activeTimeControl.increment === 0) {
      previousPlyRef.current = ply;
      return;
    }
    // The side that just moved: from a position Black may move first.
    const firstMover = positionFromFen(gameStartFen)?.turnColor ?? 'white';
    const mover = ply % 2 === 1 ? firstMover : (firstMover === 'white' ? 'black' : 'white');
    const add = activeTimeControl.increment * 1000;
    (mover === 'white' ? setWhiteMs : setBlackMs)(current => current === null ? null : current + add);
    previousPlyRef.current = ply;
  }, [activeTimeControl.increment, gameState.sanMoves.length, gameStartFen]);

  /* which wording of the Master's start and end lines this game uses, drawn when it starts so it never changes mid-game */
  const [linePick, setLinePick] = useState(0);
  /* whether he has said a move this game: from then on "Good luck" is over (see `opening` below) */
  const [heSpoke, setHeSpoke] = useState(false);
  const startGame = (color = selectedColor, levelId = selectedLevelId) => {
    setLinePick(Math.floor(Math.random() * 1000));
    setHeSpoke(false);
    setSelectedColor(color);
    setActiveColor(color);
    setSelectedLevelId(levelId);
    const initialMs = selectedTimeControl.initial === null ? null : selectedTimeControl.initial * 1000;
    setActiveTimeControl(selectedTimeControl);
    setWhiteMs(initialMs);
    setBlackMs(initialMs);
    previousPlyRef.current = 0;
    setViewPly(null);
    setReviewPosition(null);
    setGameStartFen(startFen);
    const chosen = findLevel(LEVELS, levelId);
    logGA4Event({ name: 'computer_game_started', params: { opponent: chosen.kind === 'stockfish' ? 'stockfish' : chosen.kind, level: chosen.approxRating, color, from_position: Boolean(fromPosition) } });
    // #416: the clock is stored with the finished game (no clock: 0 and 0).
    const clock = selectedTimeControl.initial === null ? { initial: 0, increment: 0 } : { initial: selectedTimeControl.initial, increment: selectedTimeControl.increment };
    actions.startGame(color, chosen, fromPosition ? startFen : undefined, clock);
  };

  const challengeFriend = () => navigate('/play-online#setup=friend');

  const reviewMove = (orig: Key, dest: Key) => {
    if (!isEnded) return;
    const base = reviewPosition?.position ?? positionFromFen(historyEntry?.fen ?? gameState.fen);
    if (!base) return;
    const promotion = isPromotion(base, orig, dest) ? 'q' : undefined;
    const next = applyMove(base, toUci(orig, dest, promotion));
    if (next) setReviewPosition({ position: next, lastMove: [orig, dest] });
  };

  // Before a game the board shows where it will start: the position link's, else the initial position.
  const boardFen = reviewPosition?.position.fen ?? historyEntry?.fen ?? (gameState.position ? gameState.fen : startFen);
  const boardOrientation: Color = fromPosition && gameState.gameStatus === 'idle' ? selectedColor : gameState.playerColor;
  const boardTurn = reviewPosition?.position.turnColor ?? historyEntry?.turnColor ?? gameState.turnColor;
  const boardCheck = reviewPosition?.position.isCheck ?? historyEntry?.isCheck ?? gameState.isCheck;
  const boardLastMove = reviewPosition?.lastMove ?? historyEntry?.lastMove ?? gameState.lastMove;
  const canMove = gameState.gameStatus === 'playing' && viewPly === null;

  /*
    THE FINISHED GAME'S REPORT (owner, 2026-11-19, as on /play-online #359): the champion viewer's Game report.
    No Explain position after the game (owner, 2026-12-04). The model is built from the moves as a PGN (with
    the start position's [FEN] for a game from a position, where there is no report, D36). It reads the GAME's
    position at the viewed move, never a what-if move made on the board after the game.
  */
  /* The score for the move list's result line: "White wins ...", "Black wins ...", else a draw. */
  const resultScore: '1-0' | '0-1' | '1/2-1/2' | null = !isEnded || !gameState.gameResult ? null
    : gameState.gameResult.startsWith('White') ? '1-0' : gameState.gameResult.startsWith('Black') ? '0-1' : '1/2-1/2';
  const finishedGame = useMemo(() => {
    if (!isEnded || !gameState.gameResult || gameState.sanMoves.length === 0) return null;
    const fenTags = gameStartFen === STARTING_FEN ? '' : `[SetUp "1"]
[FEN "${gameStartFen}"]

`;
    const parsed = parseGame(fenTags + gameState.sanMoves.join(' '));
    if (!parsed.ok || parsed.game.plies.length !== gameState.sanMoves.length) return null;
    const winner: 'white' | 'black' | 'draw' = resultScore === '1-0' ? 'white' : resultScore === '0-1' ? 'black' : 'draw';
    const engine = levelInPlay.kind === 'champion' ? `${levelInPlay.name} (bot)` : levelInPlay.kind === 'master' ? 'The Master' : `Stockfish Level ${levelInPlay.stockfish.level}`;
    const metadata: ChessGame = {
      playerName: '',
      white: gameState.playerColor === 'white' ? 'Player' : engine,
      black: gameState.playerColor === 'white' ? engine : 'Player',
      result: resultScore ?? '1/2-1/2',
      event: `Chess Playbook, ${levelShort(levelInPlay)}`, site: 'chessplaybook.com', date: '',
    };
    return { plies: parsed.game.plies, startFen: parsed.game.startFen, metadata, winner };
  }, [isEnded, gameState.gameResult, gameState.sanMoves, gameState.playerColor, gameStartFen, levelInPlay, resultScore]);
  // The move list shows and sets the VIEWED move, as the step buttons do (D30): ply k is
  // the position after move k-1 in the list's 0-based count, ply 0 the start.
  const jumpToMove = (moveIndex: number) => {
    setReviewPosition(null);
    const ply = moveIndex + 1;
    setViewPly(ply >= latestPly ? null : ply);
  };
  /* #761 E2e (owner, 2026-12-09): after a game, "Review this game" turns the one panel into the game review (the
     report, then the move card); on press, so a player who wants another game is not kept waiting. A game from a
     set-up position has no report and keeps the old row. */
  const [reviewing, setReviewing] = useState(false);
  const [reviewBoard, setReviewBoard] = useState<GameReviewBoardView | null>(null);
  /* The review put back on a move the player had stepped to opens on that move's card, not the report first. */
  const [reviewOnMove, setReviewOnMove] = useState(false);
  useEffect(() => { if (!isEnded) setReviewing(false); }, [isEnded]);
  const canReviewHere = oneLane && !!finishedGame && gameStartFen === STARTING_FEN;
  const showReview = reviewing && canReviewHere;
  const reviewDraws = showReview && reviewBoard && !reviewPosition ? reviewBoard : null;
  const displayColor = gameState.gameStatus === 'idle' ? selectedColor : activeColor;
  const playerClockMs = displayColor === 'white' ? whiteMs : blackMs;
  const opponentColor: Color = displayColor === 'white' ? 'black' : 'white';
  const opponentClockMs = opponentColor === 'white' ? whiteMs : blackMs;

  const timeControl = gameState.gameStatus === 'idle' ? selectedTimeControl : activeTimeControl;

  /*
    #416: COPY AND DOWNLOAD THE GAME, at any time against the computer. While it is played (or before the
    server has it) the PGN is built here with the server's own tags (gamePgn.test.ts holds the two builders
    together); once the game is stored, the server's PGN, which has the player's public name.
  */
  const { user } = useAuth();
  const botName = levelInPlay.kind === 'champion' ? `${levelInPlay.name} bot` : levelInPlay.kind === 'master' ? `Chess Playbook Master (${levelInPlay.approxRating})` : `Stockfish level ${levelInPlay.stockfish.level}`;
  // #654: a champion bot's strength is not measured yet, so its PGN carries no rating
  const botRating = levelInPlay.kind === 'champion' ? null : levelInPlay.approxRating;
  const personName = user?.username || 'Player';
  const pgnWhite = gameState.playerColor === 'white' ? personName : botName;
  const pgnBlack = gameState.playerColor === 'white' ? botName : personName;
  const gameMode = levelInPlay.kind;
  const pgnNow = async (): Promise<string> => {
    const saved = gameState.savedGame;
    if (saved?.status === 'saved' && saved.id) {
      try { return await fetchStoredGamePgn(saved.id); } catch { /* the browser's copy below */ }
    }
    const clock = activeTimeControl.initial === null ? { initial: 0, increment: 0 } : activeTimeControl;
    return buildGamePgn({
      white: { username: pgnWhite, rating: gameState.playerColor === 'white' ? null : botRating },
      black: { username: pgnBlack, rating: gameState.playerColor === 'white' ? botRating : null },
      result: resultScore ?? '*',
      endReason: /on time/.test(gameState.gameResult ?? '') ? 'timeout' : '',
      sanMoves: gameState.sanMoves,
      timeControlInitial: clock.initial ?? 0,
      timeControlIncrement: clock.increment,
      playedAt: new Date(),
      mode: gameMode,
      startFen: gameStartFen === STARTING_FEN ? null : gameStartFen,
      // D5: a guided game the server started says so, as the stored game's PGN does
      guided: guidedUi && guided.gameId !== null,
    });
  };
  /*
    THE MASTER ON THE CARD (#186 D4): only while MASTER_LIVE is on and he is the opponent. His line follows the
    game; D6 replaces "Your move." with the sentence that says the move he just played.
  */
  const masterHere = MASTER_LIVE && levelInPlay.kind === 'master';
  /*
    #428 D1: GUIDED GAMES. Offered while GUIDED_LIVE is on (or the DEV mock asks), with the Master on the page, never
    from a position (`?fen=`: not in v1, and the opening reasons need the starting position). Played only at his levels.
  */
  const guidedAvailable = (GUIDED_LIVE || guidedMock !== null) && MASTER_LIVE && !fromPosition && LEVELS.some((l) => l.kind === 'master');
  /*
    THE GUIDED ASK (owner, 2026-12-04): when today's free guided game is used, the panel asks (Buy, Other plans, Play
    without his help) instead of the limit dialog. `during`: after the first move of a game the server refused; `start`:
    at New game once the browser knows, in the place of New game. Play without his help starts that one game unguided
    (`unguidedGame`, until the next New game), so the server is not asked again.
  */
  const [askOpen, setAskOpen] = useState<'during' | 'start' | null>(null);
  const [unguidedGame, setUnguidedGame] = useState(false);
  const guidedActive = guidedAvailable && guidedOn && masterHere && !unguidedGame;
  /* Turning it on at a Stockfish level picks his nearest level (analysis 4.2); the card then shows him and his level. */
  const switchGuided = (on: boolean) => {
    setGuidedOn(on);
    if (on && !masterHere) { const m = nearestMasterLevel(LEVELS, levelInPlay.approxRating); if (m) setSelectedLevelId(m.id); }
  };
  /*
    #428 E2 (Fable): A GUIDED GAME CONTINUED AFTER A RELOAD goes through the page, as New game does, so the page knows
    the player's colour (his end line, the result events, the You card) and the game has no clock (a timed game is not
    kept, so it is not continued).
  */
  const restoreGuided = useCallback((color: Color, level: PlayLevel, moves: string[]) => {
    setLinePick(Math.floor(Math.random() * 1000));
    setHeSpoke(moves.length > 1);
    setSelectedColor(color);
    setActiveColor(color);
    setSelectedLevelId(level.id);
    setActiveTimeControl(TIME_CONTROLS[0]);
    setWhiteMs(null);
    setBlackMs(null);
    previousPlyRef.current = moves.length;
    setViewPly(null);
    setReviewPosition(null);
    setGameStartFen(STARTING_FEN);
    actions.startGame(color, level, undefined, { initial: 0, increment: 0 }, moves);
  }, [actions]);
  const guided = useGuidedGame({
    enabled: guidedActive, guideRef, game: gameState, actions,
    timed: activeTimeControl.initial !== null, restore: restoreGuided,
  });
  /* D2: the guided block shows only while the server has not refused the game (the day's free one used). */
  const guidedUi = guidedActive && !guided.refused;
  /*
    A PANEL OVER THE CARD CLOSES WHEN THE GAME CHANGES UNDER IT (code review, 2026-12-04): a game starting, a warning
    arriving (Take back and Play on would be covered, and the card inert), the game ending. At a warning focus goes to
    Take back, as the warning itself asks, not back to the gear.
  */
  const warningNow = guidedUi && guided.warning !== null;
  useEffect(() => {
    setPanelOpen((open) => {
      if (open === null) return open;
      if (warningNow) panelOpener.current = null;
      return null;
    });
    if (warningNow) requestAnimationFrame(() => (document.querySelector('[data-guided="buttons"] button') as HTMLElement | null)?.focus());
  }, [gameState.gameStatus, warningNow]);
  warningHeldRef.current = guidedUi && guided.warning !== null;
  /* D6: today's free guided game used (the reset time the server gave), said under the switch and in a refused game. */
  const guidedLimit = useGuidedLimit(guided.refused);
  useEffect(() => { if (guided.limitAsk) setAskOpen('during'); }, [guided.limitAsk]);
  useEffect(() => { if (gameState.gameStatus !== 'playing') setAskOpen((a) => (a === 'during' ? null : a)); }, [gameState.gameStatus]);
  useEffect(() => { if (!guidedOn || !guidedLimit) setAskOpen((a) => (a === 'start' ? null : a)); }, [guidedOn, guidedLimit]);
  /* New game: the ask instead, when the next game would be guided and today's free one is known to be used. */
  const nextIsGuided = guidedAvailable && guidedOn && MASTER_LIVE && findLevel(LEVELS, selectedLevelId).kind === 'master';
  const pressNewGame = () => {
    if (nextIsGuided && guidedLimit) {
      /* After a game, as New game always does, the finished game leaves first: the ask has the clean panel. */
      if (gameState.gameStatus !== 'idle') { actions.reset(); setViewPly(null); setReviewPosition(null); }
      setAskOpen('start');
      return;
    }
    setUnguidedGame(false);
    startGame();
  };
  const playUnguided = () => { setAskOpen(null); setUnguidedGame(true); startGame(); };
  /*
    A FIRST MOVE STARTS THE GAME (owner, 2026-12-10: on a phone New game is below the screen, and a piece tapped at
    his invitation did nothing). Before a game, when the side you play moves first, the waiting position takes moves:
    the first one presses New game with the settings shown, then is played once the game has started. Not while the
    guided ask is open or would open instead (New game then starts nothing, and the move is dropped).
  */
  const idleStart = useMemo(() => (gameState.gameStatus === 'idle' ? positionFromFen(startFen) : null), [gameState.gameStatus, startFen]);
  const canStartByMove = !!idleStart && idleStart.turnColor === selectedColor && gameState.isEngineReady && askOpen === null && !(nextIsGuided && guidedLimit) && viewPly === null;
  const firstMoveRef = useRef<{ orig: Key; dest: Key } | null>(null);
  const startByMove = (orig: Key, dest: Key) => {
    firstMoveRef.current = { orig, dest };
    logGA4Event({ name: 'computer_game_first_move_start', params: { level: findLevel(LEVELS, selectedLevelId).approxRating } });
    pressNewGame();
  };
  useEffect(() => {
    const first = firstMoveRef.current;
    if (!first || gameState.gameStatus !== 'playing') return;
    firstMoveRef.current = null;
    if (gameState.sanMoves.length === 0 && gameState.turnColor === gameState.playerColor) actions.onMove(first.orig, first.dest);
  }, [gameState.gameStatus, gameState.sanMoves.length, gameState.turnColor, gameState.playerColor, actions]);
  /*
    RESIGN ASKS FIRST, and offers the next game (owner, 2026-12-10: a player who feels lost wants to resign and start
    again). From the panel and from the bar under the board.
  */
  const [resignAsk, setResignAsk] = useState(false);
  const resignNow = (again: boolean) => {
    setResignAsk(false);
    actions.resign();
    if (again) pressNewGame();
  };
  const startAsk = <GuidedAsk moment="start" focusOnShow onPlayUnguided={playUnguided} />;
  /* D2: a warning shows the reply he threatens as an arrow in his colour (owner, 2026-11-26), as the trainer marks. */
  const himColor: Color = gameState.playerColor === 'white' ? 'black' : 'white';
  const threat = guidedUi ? guided.warning?.reply ?? null : null;
  /* D3: Hint and Why?, with the marks of every square his answer names (owner, 2026-11-26). */
  const uciMoves = usePlayGameStore((st) => st.moves);
  const help = useGuidedHelp({
    guided,
    enabled: guidedUi && gameState.gameStatus === 'playing',
    fen: gameState.fen,
    moves: uciMoves,
    playerColor: gameState.playerColor,
    playersTurn: gameState.turnColor === gameState.playerColor && !gameState.isThinking && !guided.warning,
    newGame: gameState.gameStatus,
  });
  /* D3c: the opening-principles tab, while SF says the game is in the opening (owner, 2026-11-26). */
  const inOpening = useOpeningStage({ enabled: guidedUi, gameId: guided.gameId, moves: uciMoves, newGame: gameState.gameStatus, gameStart: gameState.gameStart });
  /* D4: his summary when the game ends. */
  const summary = useGuidedSummary({ ended: guidedUi && gameState.gameStatus === 'ended', gameId: guided.gameId, grades: guided.grades, moves: uciMoves });

  /*
    A FINISHED GAME COMES BACK (owner, 2026-12-09): leaving /play after a game (Solve them in the review, a nav link)
    and coming back puts the game, his summary, the review and the move shown back as they were. Checked once when the
    page opens, before anything is kept, so the empty page of the first render never clears the kept game.
  */
  const [keptSummary, setKeptSummary] = useState<KeptEndedGame['guided']>(null);
  const [keepChecked, setKeepChecked] = useState(false);
  const keptJson = useRef<string | null>(null);
  /* A game put back has had his end line already: he does not say it, or his last move, again. Declared before the
     restore, so the restore's `true` wins in the commit where the page opens. */
  const [quietEnd, setQuietEnd] = useState(false);
  useEffect(() => { if (gameState.gameStatus !== 'ended') setQuietEnd(false); }, [gameState.gameStatus]);
  useEffect(() => {
    const kept = fromPosition || linkedLevelId ? null : readKeptEndedGame();
    if (kept && usePlayGameStore.getState().status === 'idle') {
      setLinePick(kept.linePick);
      setHeSpoke(true);
      setSelectedColor(kept.activeColor);
      setActiveColor(kept.activeColor);
      setSelectedLevelId(kept.game.level.id);
      setActiveTimeControl(TIME_CONTROLS[kept.timeControl] ?? TIME_CONTROLS[0]);
      setWhiteMs(kept.whiteMs);
      setBlackMs(kept.blackMs);
      setGameStartFen(kept.startFen);
      setUnguidedGame(kept.unguided);
      setKeptSummary(kept.guided);
      previousPlyRef.current = kept.game.moves.length;
      actions.restoreEnded(kept.game);
      setQuietEnd(true);
      setViewPly(kept.viewPly);
      setReviewing(kept.reviewing);
      setReviewOnMove(kept.reviewing && kept.viewPly !== null);
    }
    setKeepChecked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the page opens
  }, []);
  const shownSummary = keptSummary ?? { mistakes: summary.mistakes, workOn: summary.workOn, hints: help.hintsUsed, takebacks: guided.takebacksUsed, warnings: guided.warningsGiven };
  useEffect(() => {
    if (!keepChecked) return;
    if (gameState.gameStatus !== 'ended' || !gameState.level || !gameState.gameResult) { if (keptJson.current !== '') { keptJson.current = ''; keepEndedGame(null); } setKeptSummary(null); return; }
    const winner = usePlayGameStore.getState().result;
    if (!winner) return;
    const kept: KeptEndedGame = {
      game: {
        playerColor: activeColor, orientation: gameState.playerColor, level: gameState.level,
        startFen: gameStartFen === STARTING_FEN ? undefined : gameStartFen,
        clock: activeTimeControl.initial === null ? { initial: 0, increment: 0 } : { initial: activeTimeControl.initial, increment: activeTimeControl.increment },
        moves: uciMoves, result: gameState.gameResult, winner, savedGame: gameState.savedGame, masterLine: gameState.masterLine,
      },
      activeColor, linePick, timeControl: Math.max(0, TIME_CONTROLS.indexOf(activeTimeControl)), whiteMs, blackMs,
      startFen: gameStartFen, unguided: unguidedGame, guided: guidedUi ? shownSummary : null, reviewing, viewPly,
    };
    /* Written only when it changes: the review renders often while its report is computed. */
    const json = JSON.stringify(kept);
    if (json !== keptJson.current) { keptJson.current = json; keepEndedGame(kept); }
  });
  /*
    E3 (owner, 2026-11-27, on staging: "part of the reasons appear for some other moves"): Hint, Why? and the warning
    are about the CURRENT position. While the board shows an earlier move (the history buttons, the wheel, the move
    list) the answer and its marks are hidden, and they come back with the current position; pressing Hint or Why?
    first brings the board back to it.
  */
  const boardIsCurrent = viewPly === null && reviewPosition === null;
  const shownAnswer = boardIsCurrent ? help.answer : null;
  const backToNow = () => { setReviewPosition(null); setViewPly(null); };
  const helpMarks = useMemo(() => (shownAnswer ? boardMarks(shownAnswer.marks, shownAnswer.mover) : NO_MARKS), [shownAnswer]);
  /* Never undefined once a guided game is on: ChessBoard keeps the last shapes for `undefined`, so [] clears the arrow. */
  const guidedShapes = useMemo(
    () => (threat && boardIsCurrent ? [{ orig: threat.slice(0, 2) as Key, dest: threat.slice(2, 4) as Key, brush: `mark-${himColor}` }] : guidedUi ? helpMarks.shapes : undefined),
    [threat, boardIsCurrent, himColor, guidedUi, helpMarks],
  );
  const guidedSquares = guidedUi ? helpMarks.squares : undefined;
  const guidedBrushes = useMemo(() => reasonBrushes(), []);
  /* D2: Why? only once he has moved (owner: before his first move the area says "Ask me for a hint."). */
  const heHasMoved = gameState.sanMoves.length >= (gameState.playerColor === 'white' ? 2 : 1);
  /* The end of a game, once (D10). */
  const reportedEndRef = useRef(false);
  useEffect(() => {
    if (gameState.gameStatus !== 'ended') { reportedEndRef.current = false; return; }
    if (reportedEndRef.current || !gameState.level) return;
    reportedEndRef.current = true;
    const text = gameState.gameResult ?? '';
    const result = text.startsWith('Draw') ? 'draw' : text.startsWith(activeColor === 'white' ? 'White' : 'Black') ? 'win' : 'loss';
    logGA4Event({ name: 'computer_game_finished', params: {
      opponent: gameState.level.kind === 'stockfish' ? 'stockfish' : gameState.level.kind,
      level: gameState.level.approxRating,
      result,
      moves: gameState.sanMoves.length,
      master_fell_back: gameState.masterFellBack,
    } });
    /* #428 D7: a guided game's end, with what his help cost (the summary's counts; every mistake that stands). */
    if (guidedUi && guided.gameId) {
      logGA4Event({ name: 'guided_game_ended', params: {
        outcome: result,
        hints: help.hintsUsed,
        takebacks: guided.takebacksUsed,
        warnings: guided.warningsGiven,
        mistakes: biggestMistakes(guided.grades, uciMoves, Infinity).length,
      } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per game end; the counts are read as they are then
  }, [gameState.gameStatus, gameState.gameResult, gameState.level, gameState.sanMoves.length, gameState.masterFellBack, activeColor]);
  /* re-render once the reaction's 1.2 s are over, so the thinking face takes over even if nothing else changes */
  const [reactionNow, setReactionNow] = useState(() => Date.now());
  useEffect(() => {
    const r = gameState.masterReaction;
    setReactionNow(Date.now());
    if (!r) return;
    const t = setTimeout(() => setReactionNow(Date.now()), Math.max(0, r.at + 1250 - Date.now()));
    return () => clearTimeout(t);
  }, [gameState.masterReaction]);
  /*
    HIS WORDS AT THE START AND END (owner, 2026-11-16): one of a few fixed lines (`eventLines.json`), spoken as well
    as shown. At the start "Good luck" until his first move gives him a move to say; at the end the result's line.
    Memoised so a re-render never restarts the recording (the voice plays each new line object once).
  */
  const playerWon = (gameState.gameResult ?? '').startsWith(activeColor === 'white' ? 'White' : 'Black');
  const endEvent = gameState.gameStatus !== 'ended' ? null
    : (gameState.gameResult ?? '').startsWith('Draw') ? 'draw' : playerWon ? 'win' : 'loss';
  const startLine = useMemo(() => chosenEventLine('start', linePick), [linePick]);
  /*
    "Good luck" is for BEFORE his first move only. Each move of his clears his last sentence while the server
    answers with the new one; falling back to the start line in that gap replayed its first syllable before every
    move (owner on staging, 2026-11-16: "Goo", then the move; invisible locally, where the answer takes ~5 ms).
    In the gap he now says nothing and the card shows an ellipsis.
  */
  useEffect(() => {
    if (gameState.masterLine) setHeSpoke(true);
  }, [gameState.masterLine]);
  const opening = heSpoke ? null : startLine;
  const lineNow = gameState.masterLine?.text ?? opening?.text ?? '…';
  const endLine = useMemo(() => (endEvent ? chosenEventLine(endEvent, linePick) : null), [endEvent, linePick]);
  /*
    HE TAKES A MOMENT AT THE END TOO (owner, 2026-11-16: after a mate "Well done, you beat me!" came instantly).
    The end line waits a pause like his move's, and never cuts off what he is saying: when his own move ends the
    game, "... Checkmate." is said first. Until then the card keeps his last line.
  */
  const [endPaused, setEndPaused] = useState(false);
  const [endReady, setEndReady] = useState(false);
  useEffect(() => {
    setEndPaused(false);
    setEndReady(false);
    if (!endEvent) return;
    if (quietEnd) { setEndPaused(true); setEndReady(true); return; }
    const t = setTimeout(() => setEndPaused(true), endEvent === 'win' ? 1500 : 1800);
    return () => clearTimeout(t);
  }, [endEvent, quietEnd]);
  const warningVoice = useMemo(
    () => (guidedUi && guided.warning?.audioUrl ? { text: guided.warning.text, audioUrl: guided.warning.audioUrl, cuesUrl: guided.warning.cuesUrl } : null),
    [guidedUi, guided.warning],
  );
  const [heardLine, setHeardLine] = useState<object | null>(null);
  const missedVoice: GuidedLine | null = guidedUi && guided.said && gameState.masterLine && heardLine === gameState.masterLine ? guided.said : null;
  /*
    #428: a guided line (a warning, "Let me look...", a missed chance) takes his voice from his move's sentence. When
    it is gone, his voice must not fall back to that same sentence: the voice plays each new line object, so it said
    it AGAIN (owner, 2026-11-26: after e4, "I took your pawn on d5" once more, then his new move). The sentence a guided
    line replaced stays quiet; his next move's sentence plays as usual.
  */
  /*
    WHY? IS READ ALOUD, AND THE REASON HE IS SAYING IS THE ONE MARKED (owner, 2026-11-28: "maybe is worth having the
    master reading them and we do the selection and visual highlighting"), as in the opening trainer (#309, #324): each
    reason's recording is found by its text (`useReasonVoice`); a reason with no recording (most past the opening) is
    skipped by the voice and stays on the card. With his voice off the marks step through the reasons by themselves,
    once, then settle on the first, so the player sees what a reason means on the board. A press takes over.
  */
  const whyItems = guidedUi && shownAnswer?.kind === 'why' && shownAnswer.items?.length ? shownAnswer.items : null;
  const whyKey = whyItems ? `${gameState.fen}|${whyItems.map((r) => r.text).join('|')}` : null;
  const whyTexts = useMemo(() => (whyItems ? whyItems.map((r) => asSpokenSentence(r.text)) : null), [whyKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const whyLines = useReasonVoice(whyKey, whyTexts);
  const [whyPicked, setWhyPicked] = useState<string | null>(null);
  /* The reasons first: `help.voice` keeps "Let me look..." on purpose (his voice never falls back to an older line), so
     after it the reasons could never be said (owner, 2026-11-28: the marks stepped, the voice silent). */
  const guidedOverride = warningVoice ?? (guidedUi ? whyLines ?? help.voice : null) ?? missedVoice;
  const baseLine = gameState.masterLine ?? opening;
  const [overriddenBase, setOverriddenBase] = useState<object | null>(null);
  useEffect(() => { if (guidedOverride && baseLine) setOverriddenBase(baseLine); }, [guidedOverride, baseLine]);
  /*
    BEFORE HIS END LINE (owner, 2026-12-04: after Why? and Resign he said "I push my pawn to d5." again, then "Good
    game..."): his move's sentence only while it is still news, i.e. the move that ended the game ("... Checkmate.").
    One he has said already, or that a guided line took his voice from, is not said again.
  */
  const lastMoveLine = gameState.masterLine;
  const endWait = lastMoveLine && lastMoveLine !== heardLine && lastMoveLine !== overriddenBase ? lastMoveLine : null;
  const spokenLine = !masterHere || (oneLane && !faceShown) ? null
    : gameState.gameStatus === 'playing' ? guidedOverride ?? (baseLine && baseLine === overriddenBase ? null : baseLine)
    : gameState.gameStatus === 'ended' ? (quietEnd ? null : endReady ? endLine : endWait)
    : null;
  const voice = useMasterVoice(spokenLine, { onEnd: () => setHeardLine(spokenLine) });
  const whySpoken = whyLines !== null && spokenLine === whyLines;
  const selectWhy = help.select;
  useEffect(() => {
    if (!whyItems || whyPicked === whyKey || !whySpoken || !voice.on || voice.lineIndex === null) return;
    if (voice.lineIndex < whyItems.length) selectWhy(voice.lineIndex);
  }, [whyKey, whyPicked, whySpoken, voice.on, voice.lineIndex]); // eslint-disable-line react-hooks/exhaustive-deps
  const [whyStep, setWhyStep] = useState<{ key: string; i: number } | null>(null);
  useEffect(() => { setWhyStep(whyKey ? { key: whyKey, i: 0 } : null); }, [whyKey]);
  useEffect(() => {
    if (!whyItems || !whyKey || whyPicked === whyKey || (voice.on && whySpoken) || !whyStep || whyStep.key !== whyKey) return;
    if (whyStep.i >= whyItems.length || whyItems.length < 2) return;
    const t = setTimeout(() => {
      const next = whyStep.i + 1;
      selectWhy(next < whyItems.length ? next : 0);
      setWhyStep({ key: whyKey, i: next });
    }, 2800);
    return () => clearTimeout(t);
  }, [whyKey, whyPicked, whyStep, voice.on, whySpoken]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (endPaused && !endReady && !voice.speaking) setEndReady(true);
  }, [endPaused, endReady, voice.speaking]);
  const stacked = workspaceMode?.mode === 'stacked';
  const modeKnown = workspaceMode !== null;
  const master: { expression: MasterExpression; line: string } = (() => {
    if (gameState.gameStatus === 'idle') return { expression: 'presenting', line: 'Shall we play a game?' };
    if (gameState.gameStatus === 'playing') {
      if (gameState.isThinking) {
        // his face at your move first (D9: a face, never words), then he thinks
        const r = gameState.masterReaction;
        const fresh = r && reactionNow - r.at < 1200;
        // before his first move the card keeps his "Good luck", which he is saying. #428 D3b (owner, 2026-11-26): while a
        // guided warning holds his reply he is not thinking, he is waiting, so the strip keeps his last line (the
        // warning itself is in the speech area under it)
        if (guidedUi && guided.warning) return { expression: fresh ? r.expression : 'presenting', line: lineNow };
        return { expression: fresh ? r.expression : 'thinking', line: opening ? opening.text : 'Let me think…' };
      }
      // after his move, he says what he played (D6); before it, his "Good luck"
      return { expression: 'presenting', line: lineNow };
    }
    if (!endReady) {
      // the pause before his end line: ONE face, his final one at once when you beat him (owner, 2026-11-16: the
      // faces changed three times before the line); when his own move ended it, the face he says his move with.
      // His last line stays on the card.
      return { expression: endEvent === 'win' ? 'surprised' : 'presenting', line: lineNow };
    }
    const line = endLine?.text ?? '';
    if (endEvent === 'draw') return { expression: 'presenting', line };
    return playerWon ? { expression: 'surprised', line } : { expression: 'pleased', line };
  })();
  /* The two ways off this page, offered on the idle card and again when a game ends. */
  const otherWays = (
    <div className="grid grid-cols-2" style={{ gap: 'calc(var(--card-air) * 2)' }}>
      <button type="button" onClick={challengeFriend} className="card-btn px-[0.5em] text-[0.86em] text-muted-foreground hover:text-foreground">
        <span className="truncate">Challenge a friend</span>
      </button>
      <button type="button" onClick={() => navigate('/play-online')} className="card-btn px-[0.5em] text-[0.86em] text-muted-foreground hover:text-foreground">
        <span className="truncate">Play online</span>
      </button>
    </div>
  );

  /* What you play: the opponent, the time control and the colour. Game settings' card in the two-lane page, the
     Change panel in the one panel (frame 7f): the same controls. */
  const setupControls = (
    <div className="card-body">
      <EngineLevelPicker value={selectedLevelId} onChange={setSelectedLevelId} />
      {/* Label over its control, as the engine level above it: on one
          row, at 18px type in the 240px lane, the label truncated to
          "TIME CONT..." (D1, 1920x947). */}
      <div className="flex flex-col" style={{ gap: 'var(--card-air)' }}>
        <label className="text-[0.8em] uppercase tracking-wide text-muted-foreground" htmlFor="computer-time-control">Time control</label>
        <select id="computer-time-control" value={selectedTimeControl.id} onChange={event => setSelectedTimeControl(TIME_CONTROLS.find(control => control.id === event.target.value) ?? TIME_CONTROLS[0])} className="w-full rounded-[0.4em] border border-border bg-transparent px-[0.6em] py-[0.3em] text-[0.92em] text-foreground">
          {TIME_CONTROLS.map(control => <option className="bg-card" key={control.id} value={control.id}>{control.label}</option>)}
        </select>
      </div>
      <span className="card-row text-[0.8em] uppercase tracking-wide">Play as</span>
      <div className="grid grid-cols-2" style={{ gap: 'calc(var(--card-air) * 2)' }}>
        {(['white', 'black'] as Color[]).map(color => (
          <button key={color} type="button" onClick={() => setSelectedColor(color)} aria-pressed={selectedColor === color} className={`rounded-[0.3em] border px-[0.5em] py-[0.2em] text-[0.86em] capitalize ${selectedColor === color ? 'border-primary bg-primary/10 text-link [[data-theme=light]_&]:border-transparent [[data-theme=light]_&]:bg-primary [[data-theme=light]_&]:text-primary-foreground [[data-theme=light]_&]:font-semibold' : 'border-border text-muted-foreground [[data-theme=light]_&]:border-transparent [[data-theme=light]_&]:bg-tonal [[data-theme=light]_&]:text-tonal-foreground [[data-theme=light]_&]:font-bold [[data-theme=light]_&]:hover:bg-tonal-hover'}`}>
            {color}
          </button>
        ))}
      </div>
    </div>
  );

  /* D6: a game the server refused goes on without his help; the line says why (owner: "Not now" left nothing). */
  const refusedLine = (
    <>
      {/* The ask arrives unasked, after a move: said to screen readers from a region that is always there. */}
      <span className="sr-only" aria-live="polite">{askOpen === 'during' ? GUIDED_ASK_TITLE : ''}</span>
      {askOpen === 'during' ? (
        <GuidedAsk moment="during" onPlayUnguided={() => { setAskOpen(null); guided.dismissLimitAsk(); }} />
      ) : guidedActive && guided.refused && guidedLimit ? (
        <p className="shrink-0 text-[0.8em] leading-snug text-muted-foreground"><GuidedLimitLine limit={guidedLimit} onPress={() => setAskOpen('during')} /></p>
      ) : null}
    </>
  );

  /* One panel: what the next game is, with Change, before a game AND after one (code review, 2026-12-04: after a game
     the choices were out of reach); the selections, which New game uses. */
  const gameLine = `${levelShort(findLevel(LEVELS, selectedLevelId))} · ${selectedTimeControl.label} · ${selectedColor === 'white' ? 'White' : 'Black'}`;
  const yourGameRow = (
    <div className="play-panel-group">
      <span className="card-label">Your game</span>
      <div className="card-row">
        <span className="min-w-0 truncate text-foreground">{gameLine}</span>
        <button type="button" onClick={() => openPanel('game')} className="ml-auto shrink-0 font-semibold text-link hover:underline" data-testid="play-change">Change</button>
      </div>
    </div>
  );
  /* The other ways to play, before a game and after one; from a position link, the way back to an ordinary game. */
  const otherWaysRows = (
    <div className="play-panel-group ws-push-end">
      <span className="card-label">Other ways to play</span>
      {/* From a position link, the way back to an ordinary game (E3b). */}
      {fromPosition && (
        <button type="button" onClick={() => { actions.reset(); navigate('/play'); }} className="card-row w-full text-left hover:text-foreground">
          <span>Start from the beginning</span>
          <ChevronRight className="ml-auto shrink-0" />
        </button>
      )}
      <button type="button" onClick={challengeFriend} className="card-row w-full text-left hover:text-foreground">
        <span>Challenge a friend</span>
        <ChevronRight className="ml-auto shrink-0" />
      </button>
      <button type="button" onClick={() => navigate('/play-online')} className="card-row w-full text-left hover:text-foreground">
        <span>Play online</span>
        <ChevronRight className="ml-auto shrink-0" />
      </button>
    </div>
  );

  const movesRow = (
    <span className="card-row justify-between text-[0.8em] uppercase tracking-wide">
      {guidedUi ? (
        <button type="button" onClick={toggleGuidedMoves} aria-expanded={guidedMovesOpen} aria-controls="guided-moves" className="inline-flex items-center gap-[0.3em] uppercase tracking-wide hover:text-foreground" data-guided="moves-toggle">
          {/* Closed at the card's foot, the list opens upward (owner, 2026-12-04): up to open, down to fold it back. */}
          {guidedMovesOpen ? <ChevronDown className="shrink-0" aria-hidden /> : <ChevronUp className="shrink-0" aria-hidden />}
          Moves
        </button>
      ) : (
        <span>Moves</span>
      )}
      {/* No position label (owner: "Latest position" removed 2026-10-08,
          "Move N" removed 2026-10-10): the list marks the move shown. */}
      {/* #416: Copy and Download, at any time against the computer, in the row's empty right side. */}
      {gameState.sanMoves.length > 0 && (
        <GamePgnActions
          pgn={pgnNow}
          fileName={gamePgnFileName(pgnWhite, pgnBlack, new Date())}
          mode={gameMode}
          surface="play_computer"
          /* Share only once the game is stored: a link needs the server's id (owner: after the game ends). */
          shareId={gameState.savedGame?.status === 'saved' ? gameState.savedGame.id : null}
        />
      )}
    </span>
  );

  const movesList = (
    <>
    {/* #428: in a guided game the moves get a constant 2 of 5 shares of the free height, his speech area 3 (owner, 2026-11-26) */}
    <div id="guided-moves" className={`${guidedUi && !guidedMovesOpen ? 'hidden' : 'flex'} min-h-0 flex-col ${guidedUi && !(isEnded && guidedMovesOpen) ? 'flex-[2_1_0%]' : 'flex-1'}`}>
      <WorkspaceList label="Moves">
        {/* The result below the last move, as on /play-online (owner, 2026-11-19): 1-0, 0-1 or 1/2-1/2. */}
        <GameMoveList
          moves={gameState.sanMoves}
          startFen={gameStartFen === STARTING_FEN ? undefined : gameStartFen}
          currentMoveIndex={currentPly - 1}
          onMoveClick={jumpToMove}
          scrolls={false}
          className="text-[0.92em]"
          result={resultScore ?? undefined}
        />
      </WorkspaceList>
    </div>
    </>
  );

  /* A game under way or over: his summary or his guided block, the moves, and the actions. Both arrangements. */
  const gameBody = (
    <>
      {guidedUi && gameState.gameStatus === 'ended' && (
        <GuidedSummary mistakes={shownSummary.mistakes} hints={shownSummary.hints} takebacks={shownSummary.takebacks} warnings={shownSummary.warnings} workOn={shownSummary.workOn} onGoTo={(ply) => jumpToMove(ply - 1)} fit={guidedMovesOpen} />
      )}
      {guidedUi && gameState.gameStatus !== 'ended' && <GuidedPlayBlock warning={guided.warning} sampleWarning={guidedMock === 'warn' && !guided.warning} said={guided.said} answer={shownAnswer} busy={help.busy} moreHints={help.moreHints} onHint={() => { backToNow(); help.hint(); }} onShowMove={() => { backToNow(); help.showMove(); }} onWhy={() => { backToNow(); help.why(); }} onSelect={(i) => { setWhyPicked(whyKey); help.select(i); }} canAskWhy={heHasMoved && guided.gameId !== null} takebacksLeft={guided.takebacksLeft} onTakeBack={guided.takeBack} onPlayOn={guided.playOn} notice={guided.enginePaused ? ENGINE_BUSY_LINE : null} principles={inOpening && gameState.gameStatus === 'playing'} />}
      {!guidedUi && movesRow}
      {!guidedUi && movesList}
      {gameState.gameStatus === 'playing' && (
        <button type="button" onClick={() => setResignAsk(true)} className="card-btn w-full border border-destructive/50 text-destructive" style={{ background: 'transparent' }}>
          Resign
        </button>
      )}
      {/* Guided, Moves open after the game: the list takes the card's lower half and covers the actions (owner, 2026-12-09). */}
      {isEnded && !(guidedUi && guidedMovesOpen) && (
        <>
          {canReviewHere && (
            <button type="button" onClick={() => { setReviewOnMove(false); setReviewing(true); }} className="card-btn w-full inline-flex items-center justify-center gap-[0.4em]" data-play-review-open>
              <BarChart3 className="h-[1em] w-[1em] text-link" aria-hidden />
              Review this game
            </button>
          )}
          {finishedGame && !canReviewHere && (
            <GameReviewActions
              fen={historyEntry?.fen ?? gameState.fen}
              startFen={finishedGame.startFen}
              plies={finishedGame.plies}
              ply={currentPly - 1}
              onGoTo={jumpToMove}
              metadata={finishedGame.metadata}
              gameResult={finishedGame.winner}
              puzzles={{ perspective: gameState.playerColor }}
              explain={false}
            />
          )}
          <button type="button" onClick={pressNewGame} className="card-btn card-btn-primary w-full">{fromPosition ? 'Play this position again' : 'New game'}</button>
          {oneLane ? <>{yourGameRow}{otherWaysRows}</> : otherWays}
        </>
      )}
      {/* Guided: the Moves row at the card's foot, its list opening above it (owner, 2026-12-09). */}
      {guidedUi && movesList}
      {guidedUi && movesRow}
    </>
  );

  /*
    THE ONE PANEL (board pages plan C3, the owner's mock frames 7-7f, 2026-12-04: "keep existing functionality and
    combine with the new design"). One card: what this game is (his face and line, as /puzzles' card), then before a
    game the guided switch, New game, what you play and the other ways to play; during and after it everything the
    two-lane card holds, in the same order. The players are the lines above and below the board.
  */
  const turnHeading = gameState.gameStatus === 'ended' ? (gameState.gameResult ?? '')
    : gameState.gameStatus === 'playing'
      ? guidedUi && guided.warning ? 'Your move was risky'
      : (gameState.turnColor === gameState.playerColor && !gameState.isThinking ? 'Your move' : masterHere ? 'His move' : "The computer's move")
      : null;
  const panelTitle = guidedUi && gameState.gameStatus !== 'idle' ? 'Guided game' : levelInPlay.kind === 'master' ? 'Play the Master' : 'Play computer';
  const panelCard = (
    <div className="card-body play-panel">
      <div className="flex shrink-0 flex-col gap-[0.15em]">
        <span className="card-row">
          <span className="card-label truncate">{panelTitle}</span>
          <span key={gameState.isEngineReady ? 'ready' : 'loading'} className="ml-auto shrink-0 text-[0.8em] text-success">Engine {gameState.isEngineReady ? 'ready' : 'loading'}</span>
        </span>
        {turnHeading !== null && <p className="play-panel-heading">{turnHeading}</p>}
      </div>
      {masterHere && (
        <div className="panel-master">
          <div className="panel-face">
            <span className="panel-who">The Master</span>
            <PuzzleMaster expression={master.expression} voice={voice} onShown={setFaceShown} />
          </div>
          <div className="panel-bubble play-bubble" title={master.line} data-testid="play-bubble">
            {gameState.gameStatus === 'idle' && guidedActive && !guidedLimit ? GUIDED_INVITATION : master.line}
          </div>
        </div>
      )}
      {gameState.gameStatus === 'idle' ? (
        <>
          {guidedAvailable && <GuidedSwitchRow checked={guidedOn && masterHere} onChange={switchGuided} limit={askOpen === 'start' ? null : guidedLimit} onLimitPress={() => setAskOpen('start')} />}
          {askOpen === 'start' ? startAsk : (
          <button type="button" onClick={pressNewGame} disabled={!gameState.isEngineReady} className="card-btn card-btn-primary w-full shrink-0 disabled:opacity-50">
            {!gameState.isEngineReady ? 'Loading engine…' : fromPosition ? 'Play from this position' : 'New game'}
          </button>
          )}
          {yourGameRow}
          {otherWaysRows}
        </>
      ) : (
        <>
          {refusedLine}
          {gameBody}
        </>
      )}
    </div>
  );
  const opponentName = levelInPlay.kind === 'champion' ? levelInPlay.name : levelInPlay.kind === 'master' ? 'The Master' : 'Stockfish';
  // a champion's bar holds his name alone: his line is in the level list (it cut the name on a phone)
  const opponentDetail = levelInPlay.kind === 'champion'
    ? ''
    : levelInPlay.kind === 'master'
    ? `${levelInPlay.approxRating}${guidedUi && gameState.gameStatus === 'playing' ? ' · guiding you' : ''}`
    : `Level ${levelInPlay.stockfish.level} · ${levelInPlay.name} · ${levelInPlay.stockfish.ratingText}`;
  const boardLines = oneLane ? {
    above: (
      <PlayerLine
        side="opponent"
        name={opponentName}
        detail={opponentDetail}
        status={gameState.gameStatus !== 'playing' ? undefined : guidedUi && guided.warning ? 'Waiting' : gameState.isThinking ? 'Thinking…' : undefined}
        clock={opponentClockMs === null ? undefined : <ChessClock timeMs={opponentClockMs} isActive={gameState.gameStatus === 'playing' && gameState.turnColor === opponentColor} isGameOver={gameState.gameStatus !== 'playing'} className={LINE_CLOCK_CLASS} />}
      />
    ),
    below: (
      <PlayerLine
        side="you"
        name={user?.username || 'You'}
        detail={displayColor === 'white' ? 'White' : 'Black'}
        /* Owner, 2026-12-04: "Unlimited" alone on the line read like a label for the player. */
        status={playerClockMs === null ? (timeControl.initial === null ? 'No clock' : timeControl.label) : undefined}
        clock={playerClockMs === null ? undefined : <ChessClock timeMs={playerClockMs} isActive={gameState.gameStatus === 'playing' && gameState.turnColor === displayColor} isGameOver={gameState.gameStatus !== 'playing'} className={LINE_CLOCK_CLASS} />}
      />
    ),
  } : undefined;
  const panelOverlay = !oneLane ? null
    : panelOpen === 'settings' ? {
      label: 'Settings',
      content: (
        <OnePanelOverlay title="Settings" onClose={() => setPanelOpen(null)}>
          {/* The board theme in the card itself, as /puzzles' Settings (owner, 2026-12-04); Focus is on the board's bar. */}
          <div className="card-body" style={{ gap: 0 }}>
            <div className="py-[0.4em] border-b border-border/60" style={{ ['--card-w' as string]: '208px' }}>
              <Toggle
                icon={<Volume2 className="w-[1em] h-[1em]" />}
                checked={soundEnabled}
                onChange={() => setSoundEnabled(soundService.toggleEnabled())}
                label="Sounds"
                testId="play-sound-toggle"
                hintLines={1}
              />
            </div>
            <div className="pt-[0.8em]" data-testid="settings-board-theme">
              <div className="mb-[0.6em] text-foreground">Board theme</div>
              <BoardThemePicker
                large
                currentThemeId={currentTheme.id}
                onSelect={(id: string) => {
                  logGA4Event({ name: 'board_theme_changed', params: { theme_id: id, surface: 'play_computer' } });
                  changeTheme(id);
                }}
              />
            </div>
          </div>
        </OnePanelOverlay>
      ),
    }
    : panelOpen === 'game' && gameState.gameStatus !== 'playing' ? {
      label: 'Your game',
      content: (
        <OnePanelOverlay title="Your game" onClose={() => setPanelOpen(null)}>
          <div className="play-setup">{setupControls}</div>
          <button type="button" onClick={() => setPanelOpen(null)} className="card-btn card-btn-primary mt-auto w-full shrink-0" data-testid="play-change-done">Done</button>
        </OnePanelOverlay>
      ),
    }
    : null;

  return (
    <main className="contents">
      {/* Both read `src/config/route-meta.json`; the `<h1>` is `sr-only` because
          nothing may sit above the board (PRD 5.2). */}
      <SeoHead routeKey="play" />
      <div className="sr-only"><RouteHeading routeKey="play" hideBody /></div>
      <AlertDialog open={resignAsk && gameState.gameStatus === 'playing'} onOpenChange={setResignAsk}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resign this game?</AlertDialogTitle>
            <AlertDialogDescription>It counts as a loss.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep playing</AlertDialogCancel>
            <AlertDialogAction onClick={() => resignNow(false)} data-play-resign="only">Resign</AlertDialogAction>
            <AlertDialogAction onClick={() => resignNow(true)} data-play-resign="again">Resign and play again</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* The mocks' look (owner, 2026-12-04): the home page's picture behind the page, as /puzzles. */}
      {oneLane && <BoardBackdrop quiet={focusMode} />}
      {/* The toggle lives in the context lane's foot, which focus mode removes,
          so the exit is a fixed control with the shortcut named on it. One panel: the bar's Focus button is the way out. */}
      {focusMode && !oneLane && (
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
        below={<PageQuestions routeKey="play" />}
        onModeChange={setWorkspaceMode}
        lanes={oneLane ? 'one' : 'two'}
        stackedFit={oneLane && (isEnded || askOpen === 'start')}
        boardLines={boardLines}
        board={
          <div data-skeleton-card="board" className="relative w-full" role="group" aria-label="Chess board, playing against the computer">
            <ChessBoard fen={reviewDraws ? reviewDraws.fen : boardFen} orientation={boardOrientation} dests={canMove ? gameState.dests : canStartByMove ? idleStart!.dests : reviewDraws && !reviewDraws.showingMove ? undefined : reviewPosition?.position.dests} turnColor={reviewDraws ? (reviewDraws.fen.split(' ')[1] === 'b' ? 'black' : 'white') : canStartByMove ? idleStart!.turnColor : boardTurn} movableColor={canMove ? gameState.movableColor : canStartByMove ? selectedColor : reviewDraws && !reviewDraws.showingMove ? undefined : isEnded ? boardTurn : undefined} lastMove={reviewDraws && !reviewDraws.showingMove ? undefined : boardLastMove} check={boardCheck && !(reviewDraws && !reviewDraws.showingMove) ? boardTurn : undefined} onMove={canMove ? actions.onMove : canStartByMove ? startByMove : reviewMove} themeId={currentTheme.id} dragDistance={7} autoDragDistance={false} shapes={reviewDraws ? reviewDraws.shapes : guidedShapes} brushes={reviewDraws ? reviewDraws.brushes : guidedBrushes} squareClasses={reviewDraws ? reviewDraws.squareClasses : guidedSquares} />
            {reviewDraws && <ReviewEvalBar evaluation={reviewDraws.evaluation} orientation={boardOrientation} />}
          </div>
        }
        toolbar={
          <BoardControls
            onStart={() => { setReviewPosition(null); setViewPly(0); }}
            onBack={() => { setReviewPosition(null); setViewPly(Math.max(0, currentPly - 1)); }}
            onForward={() => { setReviewPosition(null); setViewPly(currentPly + 1 >= latestPly ? null : currentPly + 1); }}
            onReset={() => { setReviewPosition(null); setViewPly(null); }}
            onFlip={actions.flipBoard}
            historyDisabled={history.length <= 1}
            extra={oneLane ? (
              <>
              {/* On a phone the panel's New game and Resign are below the screen (owner, 2026-12-10): the bar holds the game's button. */}
              {stacked && (gameState.gameStatus === 'playing' ? (
                <button type="button" onClick={() => setResignAsk(true)} className="board-controls__fbt play-bar-action" data-play-bar="resign" aria-label="Resign">
                  <Flag className="w-5 h-5" aria-hidden /><span>Resign</span>
                </button>
              ) : (
                <button type="button" onClick={pressNewGame} disabled={!gameState.isEngineReady || askOpen === 'start'} className="board-controls__fbt play-bar-action" data-play-bar="new" aria-label="New game">
                  <Play className="w-5 h-5 fill-current" aria-hidden /><span>New game</span>
                </button>
              ))}
              <PanelBarButtons
                onFocus={canFocus ? () => {
                  logGA4Event({ name: 'focus_mode_toggled', params: { enabled: !focusMode, surface: 'play_computer' } });
                  setFocusMode(!focusMode);
                } : undefined}
                focused={focusMode}
                onSettings={() => { if (panelOpen === 'settings') setPanelOpen(null); else openPanel('settings'); }}
              />
              </>
            ) : undefined}
          />
        }
        activity={{
          title: 'Game',
          cards: oneLane ? [slot('play-live', isEnded ? 'playLiveEnded' : askOpen === 'start' ? 'playLiveAsk' : 'playLive', showReview && finishedGame ? (
            <PlayGameReview key={gameState.sanMoves.join(' ')} plies={finishedGame.plies} startFen={finishedGame.startFen}
              ply={currentPly - 1} stepTo={jumpToMove} metadata={finishedGame.metadata} gameResult={finishedGame.winner}
              playerColor={gameState.playerColor} onClose={() => setReviewing(false)} reportFirst={!reviewOnMove} onBoard={setReviewBoard}
              footActions={(
                <GamePgnActions pgn={pgnNow} fileName={gamePgnFileName(pgnWhite, pgnBlack, new Date())} mode={gameMode}
                  surface="play_computer" shareId={gameState.savedGame?.status === 'saved' ? gameState.savedGame.id : null} />
              )} />
          ) : panelCard, 1, true)] : [
            /*
              THE GAME CARD, KEPT IN FOCUS MODE. Its phase changes what it holds
              (an invitation to start, the moves, the result) but never its size:
              the move list takes whatever height is left and scrolls inside a
              `WorkspaceList`, the one scroller a card may hold (spec §5).
            */
            slot('play-live', 'playLive', (
              <div className="card-body">
                {/* A guided game hides the two header rows while it is played (analysis 4.2: the button row and the speech block need the room). */}
                {!(guidedUi && gameState.gameStatus !== 'idle') && (
                <>
                <span className="card-row">
                  <Swords className="shrink-0 text-link" />
                  {/* his levels name him, the Stockfish levels stay "computer" (owner, 2026-11-17: only 5 of the 9 levels are him) */}
                  <span className="truncate font-semibold text-foreground">{levelInPlay.kind === 'master' ? 'Play the Master' : 'Play computer'}</span>
                  <span key={gameState.isEngineReady ? 'ready' : 'loading'} className="ml-auto shrink-0 text-[0.8em] text-success">Engine {gameState.isEngineReady ? 'ready' : 'loading'}</span>
                </span>
                <span className="card-row text-[0.86em]">{levelShort(levelInPlay)} · {timeControl.label}</span>
                </>
                )}
                {gameState.gameStatus === 'idle' ? (
                  <>
                  {/* #428: the switch at the top of the card, above his invitation (owner, 2026-11-26) */}
                  {guidedAvailable && <GuidedSwitchRow checked={guidedOn && masterHere} onChange={switchGuided} limit={askOpen === 'start' ? null : guidedLimit} onLimitPress={() => setAskOpen('start')} />}
                  {/* BOTH ARRANGEMENTS UNTIL THE MODE IS KNOWN (2026-11-30): /play is built into its HTML, and the mode comes
                      from the Workspace's container query only after the first render. Each arrangement sits in a wrapper
                      CSS shows only in its own mode, so a phone draws its strip from the first paint (the desktop half body
                      first, then the strip, moved the buttons 321 px: CLS 0.034). Once known, only that one is rendered;
                      the wrapper stays, so the visible one is never remounted. */}
                  {masterHere && (!modeKnown || !stacked) && <div className="ws-columns-only"><MasterStrip variant="invitation" stacked={false} expression={master.expression} line={guidedActive && !guidedLimit ? GUIDED_INVITATION : master.line} /></div>}
                  <div className="ws-push-end flex flex-col" style={{ gap: 'calc(var(--card-air) * 2)' }}>
                    {askOpen === 'start' ? startAsk : (
                    <button type="button" onClick={pressNewGame} disabled={!gameState.isEngineReady} className="card-btn card-btn-primary w-full disabled:opacity-50">
                      {!gameState.isEngineReady ? 'Loading engine…' : fromPosition ? 'Play from this position' : 'New game'}
                    </button>
                    )}
                    {otherWays}
                  </div>
                  {masterHere && (!modeKnown || stacked) && <div className="ws-stacked-only"><MasterStrip variant="invitation" stacked expression={master.expression} line={guidedActive && !guidedLimit ? GUIDED_INVITATION : master.line} /></div>}
                  </>
                ) : (
                  <>
                    {refusedLine}
                    {masterHere && <MasterStrip variant="strip" stacked={stacked} expression={master.expression} line={master.line} voice={voice} />}
                    {gameBody}
                  </>
                )}
              </div>
            ), 1, true),
          ],
          foot: footSlot('analysis', (
            <PuzzleAnalysisCard enabled={isEnded} fen={boardFen} orientation={gameState.playerColor} surface="play_computer" />
          )),
          overlay: panelOverlay,
        }}
        context={oneLane ? undefined : {
          title: 'Game setup',
          cards: [
            slot('play-settings', 'playSettings', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <Swords className="text-link" />
                  Game settings
                </span>
                {setupControls}
              </>
            /* Share 2: it holds the most rows in the lane. At an equal share its
               type fell under the other titles' and at 800x600 its rows overlapped. */
            ), 2),
            slot('play-opponent', 'playPlayer', (
              <PlayerCard
                icon={<CircleUserRound />}
                label="Opponent"
                name={levelInPlay.kind === 'champion' ? levelInPlay.name : levelInPlay.kind === 'master' ? 'The Master' : `Stockfish Level ${levelInPlay.stockfish.level}`}
                detail={levelInPlay.kind === 'champion' ? CHAMPION_LINE : levelInPlay.kind === 'master' ? `Rating ~${levelInPlay.approxRating}` : `${levelInPlay.name} · Rating ${levelInPlay.stockfish.ratingText}`}
                status={gameState.isThinking ? 'Thinking…' : undefined}
                clock={opponentClockMs === null ? undefined : <ChessClock timeMs={opponentClockMs} isActive={gameState.gameStatus === 'playing' && gameState.turnColor === opponentColor} isGameOver={gameState.gameStatus !== 'playing'} className={PLAYER_CLOCK_CLASS} />}
              />
            )),
            slot('play-you', 'playPlayer', (
              <PlayerCard
                icon={<Trophy />}
                label="You"
                name="Player"
                detail={`Playing ${displayColor}`}
                clock={playerClockMs === null ? undefined : <ChessClock timeMs={playerClockMs} isActive={gameState.gameStatus === 'playing' && gameState.turnColor === displayColor} isGameOver={gameState.gameStatus !== 'playing'} className={PLAYER_CLOCK_CLASS} />}
              />
            )),
            slot('play-go-to', 'playGoTo', (
              <>
                <span className="card-label inline-flex items-center gap-[0.35em]">
                  <Radio />
                  Go to
                </span>
                <div className="card-body" style={{ gap: 0 }}>
                  {/* From a position link, the way back to an ordinary game (E3b). */}
                  {fromPosition && gameState.gameStatus !== 'playing' && (
                    <button type="button" onClick={() => { actions.reset(); navigate('/play'); }} className="card-row w-full py-[0.16em] text-left hover:text-foreground">
                      <span>Start from the beginning</span>
                      <ChevronRight className="ml-auto shrink-0" />
                    </button>
                  )}
                  <button type="button" onClick={() => navigate('/play-online')} className="card-row w-full py-[0.16em] text-left hover:text-foreground">
                    <span>Play online</span>
                    <ChevronRight className="ml-auto shrink-0" />
                  </button>
                </div>
              </>
            )),
          ],
          foot: footSlot('theme-focus', (
            <PuzzleAppearanceCard currentThemeId={currentTheme.id} onThemeChange={changeTheme} analyticsSurface="play_computer" focusMode={focusMode} onToggleFocusMode={canFocus ? () => setFocusMode(value => !value) : undefined} soundEnabled={soundEnabled} onToggleSound={() => setSoundEnabled(soundService.toggleEnabled())} />
          )),
        }}
      />
    </main>
  );
}

export default PlayComputer;
