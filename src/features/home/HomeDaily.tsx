import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Hand } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import env from '@/config/env';
import { applyMove, isPromotion, positionFromFen, toUci, uciToSan, type ChessPosition } from '@/components/chess/chessLogic';
import { logGA4Event } from '@/services/analytics';
import { markActivity } from '@/services/lastActivity';

/*
  TODAY'S POSITION ON THE HOME PAGE (#662). The daily puzzle, playable in the hero, free and not counted.

  It is asked for WITHOUT an identity, so the server takes no allowance for it (puzzles.ts, `/api/puzzles/daily`:
  today's daily is served with no id), and the moves are checked here against the puzzle's own line, so nothing is
  sent back: no `/try`, no rating, no count. The hints come from `/hint`, which is free for everyone. Solving it on
  /puzzles is unchanged.

  The board is loaded after the page shows (chessground is not in the first chunk); until then a plain board of the
  same size stands in, so nothing moves.
*/
const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

/** Runs once when it mounts: inside the board's Suspense, that is when the board's code has loaded and it is drawn. */
function OnMount({ run }: { run: () => void }) {
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

interface Daily { id: string; fen: string; moves: string[]; themes: string[]; goal: string | null }
type Phase = 'loading' | 'failed' | 'playing' | 'solved';

const API = env.apiBaseUrl;
/* Behind the hero photo (`priority` is Fetch Priority; ignored where unsupported). */
const LOW = { priority: 'low' } as RequestInit;

/*
  TODAY'S POSITION, FROM THE PAGE'S OWN ADDRESS FIRST (#662, plan HOME_BOARD_FAST A3, v2 items 1-3). CloudFront serves
  `/api/puzzles/daily-position` from an edge near the visitor, on the page's connection (0.38 s to the API host in
  us-east-1 before). An answer is used only if it is JSON with `success` and today's UTC date: the distribution turns a
  missing path into the site's HTML with 200, and a cache somewhere could keep yesterday's. Anything else asks the API
  host, then the old `/daily`, so a missing route or endpoint (staging, a rollback, a wrong deploy order) is slower,
  never broken.
*/
type DailyAnswer = { success?: boolean; date?: string; data?: { id: string; fen: string; moves: string[]; themes?: string[]; opening?: string | null } };
const todayUtc = () => new Date().toISOString().slice(0, 10);
const usable = (j: DailyAnswer | null): j is DailyAnswer => !!j && j.success === true && j.date === todayUtc() && !!j.data;
async function askDaily(url: string): Promise<DailyAnswer | null> {
  try {
    const r = await fetch(url, LOW);
    if (!r.ok) return null;
    const j = (await r.json()) as DailyAnswer;
    return usable(j) ? j : null;
  } catch { return null; }
}
export async function fetchDailyPosition(): Promise<DailyAnswer | null> {
  return (await askDaily('/api/puzzles/daily-position'))
    ?? (await askDaily(`${API}/api/puzzles/daily-position`))
    // An API without the new endpoint (deployed before it, or rolled back): the old one, as before.
    ?? askDaily(`${API}/api/puzzles/daily`);
}
const THEME_WORDS: Record<string, string> = {
  fork: 'a fork', pin: 'a pin', skewer: 'a skewer', discoveredAttack: 'a discovered attack', mateIn1: 'mate in one',
  mateIn2: 'mate in two', mateIn3: 'mate in three', sacrifice: 'a sacrifice', deflection: 'a deflection',
  attraction: 'an attraction', hangingPiece: 'a loose piece', trappedPiece: 'a trapped piece', promotion: 'a promotion',
  backRankMate: 'a back-rank mate', doubleCheck: 'a double check', zugzwang: 'zugzwang', interference: 'an interference',
  intermezzo: 'an in-between move', xRayAttack: 'an x-ray attack', clearance: 'a clearance', quietMove: 'a quiet move',
};

/*
  WHAT THE MASTER SAYS AFTER THE SOLVE (owner, 2026-12-02): praise naming the idea, from the puzzle's own tags, never
  the moves played again and not the baked explanation. "Well played finding that mate in two." Only today's daily is
  on the home page, so it is said once a day. A mate in N names first, then the tag listed first.
*/
const THEME_FIRST = ['mateIn1', 'mateIn2', 'mateIn3', 'backRankMate', 'doubleCheck'];
function themeWords(themes: string[]): string | null {
  const t = THEME_FIRST.find((x) => themes.includes(x)) ?? themes.find((x) => THEME_WORDS[x]);
  return t ? THEME_WORDS[t] : null;
}
function solvedLine(themes: string[], shown: boolean): string {
  const words = themeWords(themes); // "a fork", "an x-ray attack", "mate in two", "zugzwang"
  if (shown) return words ? `Here it is. That was ${/^mate/.test(words) ? `a ${words}` : words}.` : 'Here it is.';
  return words ? `Well played finding that ${words.replace(/^an? /, '')}.` : 'Well played.';
}

/* Today's solve, kept for the day so a reload shows it solved (plan H1.7). By puzzle id: the next daily starts fresh. */
const SOLVED_KEY = 'cp_home_daily_solved';
/* The mark /puzzles reads (usePuzzleBoard.ts DAILY_SEEN_KEY): set on a solve so "Another puzzle" does not serve the
   same daily again, counted against the free 5. */
const DAILY_SEEN_KEY = 'cp_daily_puzzle_seen';
/* `d` is the UTC day of the solve: index.html's pre-paint script sets `data-daily-solved` on <html> when it is today,
   so the Master's area is drawn at its solved height from the first paint (index.css), and the restored solve
   moves nothing (review, 2026-12-02: +22px after the load, the cards pushed down on phones). */
interface SolvedRecord { id: string; say: string; d?: string }
function readSolved(): SolvedRecord | null {
  try { const r = JSON.parse(localStorage.getItem(SOLVED_KEY) ?? 'null'); return r && typeof r.id === 'string' ? r : null; } catch { return null; }
}

export function HomeDaily({ compact = false }: { compact?: boolean }) {
  const [daily, setDaily] = useState<Daily | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [pos, setPos] = useState<ChessPosition | null>(null);
  const [lastMove, setLastMove] = useState<Key[] | undefined>(undefined);
  const [step, setStep] = useState(1); // index in `moves` of the solver's next move
  const [misses, setMisses] = useState(0);
  const [hints, setHints] = useState<string[]>([]);
  const [say, setSay] = useState<string>('');
  const started = useRef(false);
  /* The real board is on screen (its code loaded): the opponent's opening move waits for it, so the pieces drawn early
     (the position as stored) and the board agree when it takes over, and the move is always seen (plan v2 item 11). */
  const [boardReady, setBoardReady] = useState(false);
  /* While the line plays (a solver's move waiting for the reply, or "Show me"), nothing else may start it: a second
     press would replay a move from the wrong position (review, 2026-12-02). Its timers end with the page. */
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  useEffect(() => {
    let cancelled = false;
    /*
      AT ONCE, AT LOW PRIORITY (owner, 2026-12-03: about 2 s from the page to the pieces on a phone). Waiting for the
      page's load event kept the board's requests off the hero photo (the LCP), but on a slow phone the load came at
      3.1 s and the pieces at 4.2 s, 1.9 s after the photo. Now the puzzle is asked at low priority (index.html also
      preloads it for "/", low), so the browser fetches it beside the photo without delaying it.
    */
    load();
    return () => { cancelled = true; };

    function load() {
    // The board's code at the same time as the puzzle, not after it: one waited for the other, about 0.4 s more
    // before the pieces showed (owner, 2026-12-03, on production). Same module as the lazy() above, so it is reused.
    import('@/components/chess/ChessBoard').catch(() => {});
    /* The head script on "/" (index.html, plan HOME_BOARD_FAST Phase B) has already asked, and drawn the pieces from the
       same answer: reuse it, read here in the effect, never at first render, so React's takeover matches the built
       page. Missing, failed or not today's: ask as before. */
    const early = (window as unknown as { __homeDaily?: Promise<DailyAnswer | null> }).__homeDaily;
    (early ? early.then((j) => (usable(j) ? j : fetchDailyPosition()), () => fetchDailyPosition()) : fetchDailyPosition()) // the same for everyone: no identity, free and not counted
      .then((j) => {
        if (cancelled) return;
        const d = j?.data;
        if (!d?.fen || !Array.isArray(d.moves) || d.moves.length < 2) { setPhase('failed'); return; }
        const start = positionFromFen(d.fen);
        if (!start) { setPhase('failed'); return; }
        const solved = readSolved();
        if (solved?.id === d.id) {
          // Solved earlier today: the final position, his line and the next steps, without playing it again.
          let end: ChessPosition | null = start;
          for (const m of d.moves) end = end ? applyMove(end, m) : end;
          const last = d.moves[d.moves.length - 1];
          started.current = true;
          setDaily({ id: d.id, fen: d.fen, moves: d.moves, themes: d.themes ?? [], goal: d.opening ?? null });
          setPos(end ?? start);
          setLastMove([last.slice(0, 2), last.slice(2, 4)] as Key[]);
          setSay(solved.say);
          setPhase('solved');
          return;
        }
        setDaily({ id: d.id, fen: d.fen, moves: d.moves, themes: d.themes ?? [], goal: d.opening ?? null });
        setPos(start);
        // The gold band above the board says it is live, whose move it is and the goal; the Master gives a coach's
        // tip (owner, 2026-12-02).
        setSay('Look at every check, capture and threat before you move.');
        setPhase('playing');
        fetch(`${API}/api/puzzles/${encodeURIComponent(d.id)}/hint`, LOW)
          .then((r) => (r.ok ? r.json() : null))
          .then((h) => {
            if (cancelled || h?.data?.status !== 'ready') return;
            setHints((h.data.rungs as Array<{ text: string }>).map((x) => x.text).slice(1));
          })
          .catch(() => {});
      })
      .catch(() => { if (!cancelled) setPhase('failed'); });
    }
  }, []);

  // The opponent's move that sets the puzzle, played after a short pause so it is seen, once the board is on screen.
  useEffect(() => {
    if (!daily || !boardReady || started.current) return;
    started.current = true;
    const t = setTimeout(() => {
      setPos((p) => (p ? applyMove(p, daily.moves[0]) : p));
      setLastMove([daily.moves[0].slice(0, 2), daily.moves[0].slice(2, 4)] as Key[]);
    }, 700);
    return () => clearTimeout(t);
  }, [daily, boardReady]);

  // The pieces drawn early never sit under the "could not load" message (plan v2 item 12).
  useEffect(() => {
    if (phase === 'failed') document.getElementById('home-early-pieces')?.remove();
  }, [phase]);

  const solverColor = useMemo(() => {
    if (!daily) return 'white' as const;
    return daily.fen.split(' ')[1] === 'w' ? 'black' as const : 'white' as const;
  }, [daily]);

  const finish = useCallback((p: ChessPosition, shown: boolean) => {
    setPhase('solved');
    const line = solvedLine(daily?.themes ?? [], shown);
    setSay(line);
    if (daily) {
      try {
        localStorage.setItem(SOLVED_KEY, JSON.stringify({ id: daily.id, say: line, d: new Date().toISOString().slice(0, 10) } satisfies SolvedRecord));
        localStorage.setItem(DAILY_SEEN_KEY, new Date().toISOString().slice(0, 10));
      } catch { /* quota or private mode: only the memory is lost */ }
    }
    setPos(p);
    markActivity();
    logGA4Event({ name: 'home_daily', params: { action: shown ? 'shown' : 'solved', misses } });
  }, [daily, misses]);

  const playSolution = useCallback((from: ChessPosition, at: number, shown: boolean) => {
    if (!daily) return;
    const uci = daily.moves[at];
    const next = applyMove(from, uci);
    if (!next) { setBusy(false); return; }
    setLastMove([uci.slice(0, 2), uci.slice(2, 4)] as Key[]);
    if (at + 1 >= daily.moves.length) { setBusy(false); finish(next, shown); return; }
    // The opponent's reply, after a pause.
    setBusy(true);
    setPos(next);
    later(() => {
      const reply = daily.moves[at + 1];
      const after = applyMove(next, reply);
      if (!after) { setBusy(false); return; }
      setPos(after);
      setLastMove([reply.slice(0, 2), reply.slice(2, 4)] as Key[]);
      setStep(at + 2);
      if (shown) later(() => playSolution(after, at + 2, true), 700);
      else {
        setBusy(false);
        if (at + 2 < daily.moves.length) setSay('Good. Keep going.');
      }
    }, 600);
  }, [daily, finish]);

  const onMove = useCallback((orig: Key, dest: Key) => {
    if (!daily || !pos || phase !== 'playing' || busy) return;
    const expected = daily.moves[step];
    // A promotion takes the line's own piece when the move is the line's (a knight under-promotion stays solvable);
    // any other promotion is a queen.
    const promo = isPromotion(pos, orig, dest)
      ? (expected?.startsWith(`${orig}${dest}`) && expected.length === 5 ? expected[4] : 'q')
      : undefined;
    const uci = toUci(orig, dest, promo);
    const tried = applyMove(pos, uci);
    if (!tried) return;
    if (uci === expected) { playSolution(pos, step, false); return; }
    // A mate in one counts whichever mating move it is (Lichess's rule): finished once, on the move played.
    if (tried.isCheckmate && step === daily.moves.length - 1) {
      setLastMove([orig, dest]);
      finish(tried, false);
      return;
    }
    // Wrong: the board goes back, the Master gives the next hint.
    // A new `dests` map makes ChessBoard set the position again, which takes the wrong move back.
    setPos({ ...pos, dests: new Map(pos.dests) });
    const m = misses + 1;
    setMisses(m);
    const san = uciToSan(pos, uci);
    setSay(`${san ? `Not ${san}. ` : 'Not quite. '}${hints[Math.min(m - 1, hints.length - 1)] ?? 'Try another move.'}`);
    logGA4Event({ name: 'home_daily', params: { action: 'miss', misses: m } });
  }, [daily, pos, phase, step, misses, hints, playSolution, finish, busy]);

  const showMe = () => { if (pos && phase === 'playing' && !busy) { setBusy(true); playSolution(pos, step, true); } };

  // The band holds two lines from the start, so the side to move arriving with the puzzle moves nothing.
  const side = solverColor === 'white' ? 'White' : 'Black';
  // A short form for desktop windows up to 900px tall, where the card is compact so the cards below show (owner,
  // 2026-12-02, mockup A for a 1533x738 window); CSS shows one or the other.
  // The puzzle's own goal when it has one ("White to play and checkmate."), from the server (review, 2026-12-02).
  const goal = daily?.goal ?? null;
  const band = phase === 'playing'
    ? (goal ? `${goal} Tap or drag a piece.` : `${side} to play. Tap or drag a piece to make your move.`)
    : phase === 'loading' ? 'Find the best move on the board.'
    // THE BAND STAYS AFTER THE SOLVE (owner, 2026-12-02: the board jumped up by the band's height when it went).
    : phase === 'solved' ? 'Solved.' : null;
  const bandShort = phase === 'playing' ? (goal ?? `${side} to play. Move a piece.`) : band;

  return (
    <div className="home-daily" data-solved={phase === 'solved' ? '' : undefined}>
      <div className="flex items-center justify-between mb-2 min-h-[20px]">
        <span className="home-eyebrow">Today's position · free</span>
      </div>
      {band && (
        <div className="home-band-cue">
          {phase === 'solved'
            ? <CircleCheck className="w-6 h-6 shrink-0" strokeWidth={2} aria-hidden />
            : <Hand className="w-6 h-6 shrink-0" strokeWidth={2} aria-hidden />}
          <span className="home-band-long">{band}</span>
          {/* CSS shows one of the two; the hidden one is display:none, so a screen reader reads the shown one. */}
          <span className="home-band-short">{bandShort}</span>
        </div>
      )}
      <div className="home-board-box">
        {daily && pos ? (
          <Suspense fallback={<div className="home-board-placeholder" aria-hidden />}>
            <ChessBoard
              fen={pos.fen}
              orientation={solverColor}
              turnColor={pos.turnColor}
              dests={phase === 'playing' && pos.turnColor === solverColor ? pos.dests : new Map()}
              movableColor={solverColor}
              lastMove={lastMove}
              check={pos.isCheck ? pos.turnColor : false}
              viewOnly={phase !== 'playing'}
              // Letters and numbers on (owner, 2026-12-04): every board shows them, placed in their square's corner and
              // sized with the board (chessboard.css), which ended the 2026-12-02 problem of labels one square off.
              size="100%"
              onMove={onMove}
            />
            <OnMount run={() => setBoardReady(true)} />
          </Suspense>
        ) : (
          <div className="home-board-placeholder" aria-hidden>
            {phase === 'failed' && <span className="home-board-msg">Today's position could not load. <Link to="/puzzles" className="underline">Open the puzzles</Link></span>}
          </div>
        )}
      </div>
      <div className="home-daily-foot" aria-live="polite">
        {phase === 'solved' && (
          // Two equal buttons in one row, the second outlined in gold so the pair matches (owner, 2026-12-02,
          // design-lab/home-solved-buttons.html "6"). FIRST, under the board, then his line (owner, 2026-12-02, on a
          // phone: below his line they were half off the screen and their 13px labels hard to read).
          <div className="home-solved-actions grid grid-cols-2 gap-2">
            <Link to="/puzzles" className="home-btn home-btn-gold" onClick={() => logGA4Event({ name: 'home_section_click', params: { section: 'daily', to: '/puzzles', position: 0 } })}>Another puzzle →</Link>
            {/* #1319 (owner, 2026-12-29): the review in place of "Play a guided game", which 2 people pressed in 26 days. */}
            <Link to="/game-review" className="home-btn home-btn-gold-line" onClick={() => logGA4Event({ name: 'home_section_click', params: { section: 'daily', to: '/game-review', position: 1 } })}>Review your own game</Link>
          </div>
        )}
        {say && (
          <div className="home-bubble">
            <span className="home-who">The Master</span>
            {say}
          </div>
        )}
        {phase === 'playing' && misses >= 2 && (
          <button type="button" className="home-btn home-btn-ghost home-btn-sm self-start" onClick={showMe} disabled={busy}>Show me</button>
        )}
      </div>
    </div>
  );
}
