import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Hand } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import { MasterPortrait } from '@/components/master/MasterPortrait';
import type { MasterExpression } from '@/components/master/masterAssets';
import { applyMove, isPromotion, positionFromFen, toUci, uciToSan, type ChessPosition } from '@/components/chess/chessLogic';
import { logChampionMove, logChampionSolved } from './championEvents';

/*
  A CHAMPION'S PUZZLES ON HIS PAGE (#654 B5). Each is a moment from a game he won: the opponent's move sets it, the
  solver plays the champion's colour, and the solution is his own game moves to the end (mate, or material won and
  kept). Played here, in the browser, against the stored line (as the home page's daily position, HomeDaily.tsx):
  free, unrated and not recorded (D1). A move the engine rates as good as his (`accepted`) also solves it; the line
  after it is not stored, so the puzzle ends there and says what he played.
*/
const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

export interface ChampionPuzzle {
  id: string;
  /** Before the opponent's move into the puzzle. */
  fen: string;
  /** UCI: the opponent's move first, then the solution (his moves and the replies, as played). */
  moves: string[];
  /** One list per solver move: every move that also solves it, the game's own move included. */
  accepted: string[][];
  side: 'white' | 'black';
  moveNumber: number;
  game: { white: string; black: string; year: number | null; event: string | null };
  /** Its place in the champion's games list, which is its viewer's address (/champions/:slug/games/:index). */
  gameIndex?: number;
}

type Phase = 'playing' | 'solved' | 'shown';

/** The line in SAN from `p`, numbered as a game score ("24... Qd5 25. Bxe8 Qxh1+"). */
function sanLine(start: ChessPosition | null, uci: string[]): string {
  let p = start;
  const out: string[] = [];
  for (const u of uci) {
    if (!p) break;
    const n = p.chess.fullmoves;
    const white = p.turnColor === 'white';
    const san = uciToSan(p, u);
    if (!san) break;
    out.push(white ? `${n}. ${san}` : out.length === 0 ? `${n}... ${san}` : san);
    p = applyMove(p, u);
  }
  return out.join(' ');
}

/** "Keres - Fischer, 1959": surnames and the year, one short line (owner, 2026-12-08: the event wrapped the year
    onto a line of its own). The event's full name stays on the line's title. */
function caption(g: ChampionPuzzle['game']): string {
  const surname = (n: string) => n.split(',')[0].trim();
  return `${surname(g.white)} - ${surname(g.black)}${g.year ? `, ${g.year}` : ''}`;
}

/** Half-moves played to reach the puzzle (after the opponent's move): the viewer's `?ply=`. */
function pliesTo(fen: string): number {
  const [, turn, , , , full] = fen.split(' ');
  return (Number(full) - 1) * 2 + (turn === 'b' ? 1 : 0) + 1;
}

export function ChampionPuzzleBoard({ puzzles, champion, slug, intro }: { puzzles: ChampionPuzzle[]; champion: string; slug: string; intro?: string }) {
  const [index, setIndex] = useState(0);
  const puzzle = puzzles[index] ?? null;
  const [pos, setPos] = useState<ChessPosition | null>(null);
  const [lastMove, setLastMove] = useState<Key[] | undefined>();
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState<Phase>('playing');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(true);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  // A NEW PUZZLE IS SEEN WHOLE (2026-12-08): on a phone "Next position" sits below the first screen, so pressing it
  // leaves the next board half above the top. The board is brought back under the bar, only when it is out of view.
  const boxRef = useRef<HTMLDivElement>(null);
  const firstPuzzle = useRef(true);
  useEffect(() => {
    if (firstPuzzle.current) { firstPuzzle.current = false; return; }
    const el = boxRef.current;
    if (el && el.getBoundingClientRect().top < 60) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [index]);

  // A new puzzle: the position before the opponent's move, then his move after a pause so it is seen.
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!puzzle) return;
    const start = positionFromFen(puzzle.fen);
    setPos(start);
    setLastMove(undefined);
    setStep(1);
    setPhase('playing');
    setNote('');
    setBusy(true);
    later(() => {
      setPos((p) => (p ? applyMove(p, puzzle.moves[0]) : p));
      setLastMove([puzzle.moves[0].slice(0, 2), puzzle.moves[0].slice(2, 4)] as Key[]);
      setBusy(false);
    }, 700);
  }, [puzzle]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = useCallback((from: ChessPosition, at: number, shown: boolean) => {
    if (!puzzle) return;
    const uci = puzzle.moves[at];
    const next = applyMove(from, uci);
    if (!next) { setBusy(false); return; }
    setPos(next);
    setLastMove([uci.slice(0, 2), uci.slice(2, 4)] as Key[]);
    if (at + 1 >= puzzle.moves.length) { setBusy(false); setNote(''); setPhase(shown ? 'shown' : 'solved'); return; }
    setBusy(true);
    later(() => {
      const reply = puzzle.moves[at + 1];
      const after = applyMove(next, reply);
      if (!after) { setBusy(false); return; }
      setPos(after);
      setLastMove([reply.slice(0, 2), reply.slice(2, 4)] as Key[]);
      setStep(at + 2);
      if (shown) later(() => play(after, at + 2, true), 700);
      else { setBusy(false); setNote('Good. Keep going.'); }
    }, 600);
  }, [puzzle]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = useCallback((orig: Key, dest: Key) => {
    if (!puzzle || !pos || phase !== 'playing' || busy) return;
    const expected = puzzle.moves[step];
    const promo = isPromotion(pos, orig, dest)
      ? (expected?.startsWith(`${orig}${dest}`) && expected.length === 5 ? expected[4] : 'q')
      : undefined;
    const uci = toUci(orig, dest, promo);
    const tried = applyMove(pos, uci);
    if (!tried) return;
    if (uci === expected) { logChampionMove(slug, 'right'); play(pos, step, false); return; }
    const accepted = puzzle.accepted[(step - 1) / 2] ?? [];
    if (accepted.includes(uci) || (tried.isCheckmate && step === puzzle.moves.length - 1)) {
      // As good as his move: solved here; the stored line follows his move only.
      logChampionMove(slug, 'right');
      setPos(tried);
      setLastMove([orig, dest]);
      setPhase('solved');
      setNote(`That wins too. ${champion} played ${uciToSan(pos, expected) ?? expected}.`);
      return;
    }
    logChampionMove(slug, 'wrong');
    setPos({ ...pos, dests: new Map(pos.dests) }); // takes the wrong move back
    setNote(`Not ${uciToSan(pos, uci) ?? 'that'}. Try another move.`);
  }, [puzzle, pos, phase, busy, step, play, champion, slug]);

  // Solved by the player (not shown): once per position.
  useEffect(() => { if (phase === 'solved') logChampionSolved(slug); }, [phase, slug]);

  if (!puzzle) return null;
  const side = puzzle.side === 'white' ? 'White' : 'Black';
  const done = phase !== 'playing';
  const setUp = positionFromFen(puzzle.fen);
  const solution = sanLine(setUp ? applyMove(setUp, puzzle.moves[0]) : null, puzzle.moves.slice(1));
  // His line in the bubble: what to do, how the last move went, or how it ended. One bubble, the board pages' size.
  const line = done
    ? (note || (phase === 'shown' ? `This is how ${champion} won it.` : `Solved. That is what ${champion} played.`))
    : (note || `${champion} found the winning move here. Can you?`);
  const expression: MasterExpression = done ? 'pleased' : note.startsWith('Not ') ? 'serious' : note ? 'pleased' : 'presenting';

  return (
    <div className="cz-puzzle" data-testid="champion-puzzle">
      <div className="cz-puzzle-head">
        <span className="home-eyebrow">Find {champion}&apos;s move</span>
        <span className="cz-puzzle-count">{index + 1} of {puzzles.length}</span>
      </div>
      {intro && <p className="cz-puzzle-intro">{intro}</p>}
      {/* WHO MOVES, AND THAT THE BOARD TAKES A MOVE (owner, 2026-12-09: "not obvious that you can play a move on the
          board"): the home page's gold band with its hand, the same words. After the solve it keeps its height. */}
      <p className="home-band-cue cz-band" data-side={puzzle.side}>
        {done
          ? <CircleCheck className="w-6 h-6 shrink-0" strokeWidth={2} aria-hidden />
          : <Hand className="w-6 h-6 shrink-0" strokeWidth={2} aria-hidden />}
        {/* Every text in one cell, only the current one visible: the band is as tall as the longest and never changes
            height when the text does (a narrow panel wrapped "Move a piece." onto two lines and "How Fischer won it."
            onto one, and the board jumped when Show me finished, owner 2026-12-09). */}
        <span className="cz-band-stack">
          <span data-hidden={done || undefined} aria-hidden={done}>
            {/* CSS shows one: the long line on a phone (two lines), the home page's short one on desktop (one line). */}
            <span className="cz-band-long">{side} to play. Tap or drag a piece.</span><span className="cz-band-short">{side} to play. Move a piece.</span>
          </span>
          <span data-hidden={!done || undefined} aria-hidden={!done}>
            {done && phase !== 'shown' ? 'Solved.' : `How ${champion} won it.`}
          </span>
        </span>
      </p>
      <div ref={boxRef} className="aspect-square w-full scroll-mt-20">
        {pos && (
          <Suspense fallback={<div className="aspect-square w-full rounded-md bg-muted" aria-hidden />}>
            <ChessBoard
              fen={pos.fen}
              orientation={puzzle.side}
              turnColor={pos.turnColor}
              dests={phase === 'playing' && pos.turnColor === puzzle.side ? pos.dests : new Map()}
              movableColor={puzzle.side}
              lastMove={lastMove}
              check={pos.isCheck ? pos.turnColor : false}
              viewOnly={done}
              size="100%"
              onMove={onMove}
            />
          </Suspense>
        )}
      </div>
      <div className="panel-master">
        <div className="panel-face">
          <span className="panel-who">The Master</span>
          <div className="cz-master-face"><MasterPortrait expression={expression} variant="head" facing="right" size={112} fluid /></div>
        </div>
        <div className="panel-bubble" aria-live="polite">{line}</div>
      </div>
      {/* THE BOARD NEVER MOVES (owner, 2026-12-08, again): everything under it keeps one height in every state. The
          game's line has its room before the solve; the action row is always there, its button or not. */}
      <div className="cz-puzzle-foot">
        <p className="cz-puzzle-line" aria-hidden={!done}>
          {done ? <><span className="text-muted-foreground">The game: </span>{solution}</> : ' '}
        </p>
        <div className="cz-puzzle-actions">
          {/* THE BUTTONS ARE ALWAYS THERE (owner, 2026-12-09): Show me while it is being solved, Next position always,
              gold once it is done. The last one leads back to the first, never a dead end. */}
          {/* Show me stays when it is done (owner, 2026-12-09: both buttons stay), switched off: nothing is left to show. */}
          <button type="button" className="home-btn home-btn-ghost" disabled={busy || done}
            onClick={() => { if (pos && !busy && !done) { setBusy(true); play(pos, step, true); } }}>Show me</button>
          {puzzles.length > 1 && (
            <button type="button" className={`home-btn ${done ? 'home-btn-gold' : 'home-btn-ghost'}`}
              onClick={() => setIndex((i) => (i + 1 < puzzles.length ? i + 1 : 0))}>
              {index + 1 < puzzles.length ? 'Next position' : 'Start again'}
            </button>
          )}
        </div>
        {/* The game it came from, opened at this moment (#654: every part of the page leads somewhere). */}
        {puzzle.gameIndex !== undefined ? (
          <Link className="cz-puzzle-from cz-puzzle-from-link" title={puzzle.game.event ?? undefined}
            to={`/champions/${slug}/games/${puzzle.gameIndex}?ply=${pliesTo(puzzle.fen)}`}>{caption(puzzle.game)}</Link>
        ) : (
          <span className="cz-puzzle-from" title={puzzle.game.event ?? undefined}>{caption(puzzle.game)}</span>
        )}
      </div>
    </div>
  );
}

/** The panel before the puzzles arrive, or when they could not be fetched: the same rows and heights as a puzzle, so
    the page does not move when they come (the board never moves, owner). Failed: a line and Try again. */
export function ChampionPuzzleFrame({ champion, failed, onRetry, intro }: { champion: string; failed: boolean; onRetry: () => void; intro?: string }) {
  return (
    <div className="cz-puzzle" data-testid="champion-puzzle-frame">
      <div className="cz-puzzle-head">
        <span className="home-eyebrow">Find {champion}&apos;s move</span>
        <span className="cz-puzzle-count">&nbsp;</span>
      </div>
      {intro && <p className="cz-puzzle-intro">{intro}</p>}
      <p className="home-band-cue cz-band">&nbsp;</p>
      <div className="aspect-square w-full rounded-md bg-muted" aria-hidden />
      <div className="panel-master">
        <div className="panel-face">
          <span className="panel-who">The Master</span>
          <div className="cz-master-face"><MasterPortrait expression={failed ? 'serious' : 'presenting'} variant="head" facing="right" size={112} fluid /></div>
        </div>
        <div className="panel-bubble" aria-live="polite">
          {failed ? 'The positions did not come through. Try again in a moment.' : `Setting up ${champion}'s first position.`}
        </div>
      </div>
      <div className="cz-puzzle-foot">
        <p className="cz-puzzle-line" aria-hidden>&nbsp;</p>
        <div className="cz-puzzle-actions">
          {failed && <button type="button" className="home-btn home-btn-gold" onClick={onRetry}>Try again</button>}
        </div>
      </div>
    </div>
  );
}
