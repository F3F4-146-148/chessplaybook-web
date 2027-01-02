/**
 * THE LIVE SECTION OF THE WORLD RAPID AND BLITZ HUB (growth W3, owner 2026-12-14: games "in near real time", then
 * results and rankings). Every board of a round, close to live: the backend reads Lichess every 10 s while a round is
 * in play and this section asks it every 15 s (blitz: 3 s and 3 s), so a move reaches the page 10-30 s (blitz: up to 7 s) after Lichess has it (plus any delay
 * FIDE puts on its own feed). The top boards as small boards, then every board as a row; a press opens the game over
 * the hub with its moves (RelayGameLayer). Standings by Lichess's ranking, with FIDE's official order linked.
 *
 * Before the event (no tours yet) it says when the first round starts; the note is also what the built page holds,
 * so nothing moves before the event.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, ExternalLink, Radio } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import {
  boardsEvery, clockLabel, defaultRound, scoreLabel, surname, defaultSection, displayName, inPlay, matchGame, matchOrder, matchScores, overviewUrl, roundDecided, resultLabel, roundUrl, roundSoon, standingsUrl, startLine, startsSoon, usePolled,
  type RelayBoard, type RelayOverview, type RelayRound, type RelayRoundBoards, type RelaySection, type RelayStanding,
} from './relay';
import { useBoardEvals } from './boardEvals';
import { RelayBar, RelayControls, RelayStatus, splitLabel } from './RelayControls';
import { evalLabel, whiteShare, type ReviewEval } from '@/features/game-review/reviewBoardEval';
import { reviewQuestionAt } from '@/components/game-viewer/reviewQuestion';
import type { GameResult } from '@/components/game-viewer/BoardResult';
import { logGA4Event } from '@/services/analytics';

const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

const TOP_BOARDS = 6;
const ROWS_FIRST = 30;
/** The table opens above the boards, so it is short until asked: a small field whole, a big one its first places. */
const STANDINGS_FIRST = 10;
const STANDINGS_WHOLE = 16;
/** Columns a phone does without, so the points stay in view. */
const WIDE = 'hidden sm:table-cell';

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-border bg-card px-4 py-3 text-base leading-7 text-muted-foreground">{children}</p>;
}

/** What is in play, and when the next round starts in the visitor's own time (owner, 2026-12-26). */
function Status({ section, n, delayMin, moving, playing, whileWaiting }: { section: RelaySection; n: number; delayMin: number; moving?: boolean; playing: string | null } & Pick<RelayLiveProps, 'whileWaiting'>) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 10_000); return () => clearInterval(id); }, []);
  const line = startLine(section, n, delayMin, now, moving);
  const before = line?.late ? section.rounds.find((r) => r.n === line.previous && r.finished) : undefined;
  return <RelayStatus playing={playing} line={line} more={before && whileWaiting?.(section, before)} />;
}

/** A finished game is its result, whole or level; a game in play what the engine says, null before it has. */
function boardEval(b: RelayBoard, searched: ReviewEval | null): ReviewEval | null {
  if (b.result === '*') return searched;
  return { cp: b.result === '1-0' ? 10_000 : b.result === '0-1' ? -10_000 : 0, mate: null };
}

/** Beside each small board (#1196): White's share from White's side, which is always the bottom here. */
function EvalBar({ evaluation }: { evaluation: ReviewEval | null }) {
  return (
    <div className={`mini-eval-bar ${evaluation ? '' : 'opacity-40'}`} aria-hidden data-mini-eval>
      <div className="mini-eval-bar-white" style={{ height: `${((evaluation ? whiteShare(evaluation) : 0.5) * 100).toFixed(1)}%` }} />
    </div>
  );
}

/** The clock of the side to move is in a gold box (owner, 2027-01-02: bold digits alone were not seen), as on the board's own
    page. The other clock has the same box without a colour, so nothing moves when the turn passes. */
function PlayerLine({ p, toMove }: { p: RelayBoard['white']; toMove: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="min-w-0 truncate text-foreground">
        {p.title && <span className="mr-1 text-xs font-semibold text-link">{p.title}</span>}
        <span className="sm:hidden">{surname(p.name)}</span><span className="hidden sm:inline">{displayName(p.name)}</span>
        {p.rating !== null && <span className="ml-1 text-xs text-muted-foreground">{p.rating}</span>}
      </span>
      {p.clock !== null && (
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[13px] font-semibold leading-tight tabular-nums ${toMove ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`} data-clock={toMove ? 'to-move' : 'waiting'}>{clockLabel(p.clock)}{toMove && <span className="sr-only"> to move</span>}</span>
      )}
    </div>
  );
}

/** Under a small board: a game in play says it can be watched, a finished one asks what its review answers (owner, 2027-01-02).
    Its place is kept before the first move too, so no board moves when a game starts or ends. */
function BoardAction({ b, searched, onOpen, onReview }: { b: RelayBoard; searched: ReviewEval | null; onOpen: () => void; onReview: () => void }) {
  const box = 'flex min-h-11 w-full items-center justify-center rounded-md px-2 py-1 text-center text-[13px] font-semibold leading-tight sm:min-h-9';
  if (b.lastMove === null) return <div className={box} aria-hidden />;
  const names = `${displayName(b.white.name)} against ${displayName(b.black.name)}`;
  const words = inPlay(b) ? 'Watch this game' : reviewQuestionAt(b.result as GameResult, searched && (searched.mate === null ? searched.cp / 100 : Math.sign(searched.mate) * 100));
  return (
    <button type="button" onClick={inPlay(b) ? onOpen : onReview} aria-label={`${words} ${names}`} data-board-action={inPlay(b) ? 'watch' : 'review'}
      className={`${box} border transition-colors ${inPlay(b) ? 'border-border text-foreground hover:border-primary/60' : 'border-primary/50 bg-primary/20 text-foreground hover:bg-primary/30'}`}>
      {words}
    </button>
  );
}

function BoardCard({ b, label, searched, onOpen, onReview }: { b: RelayBoard; label: string; searched: ReviewEval | null; onOpen: () => void; onReview: () => void }) {
  const whiteToMove = b.fen.split(' ')[1] !== 'b';
  const live = inPlay(b);
  const evaluation = boardEval(b, searched);
  const number = live && evaluation ? evalLabel(evaluation) : '';
  const lastMove = b.lastMove && b.lastMove.length >= 4 ? [b.lastMove.slice(0, 2), b.lastMove.slice(2, 4)] as Key[] : undefined;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/60" data-board-card>
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col gap-1.5 rounded text-left"
      aria-label={`${label}: ${displayName(b.white.name)} against ${displayName(b.black.name)}, ${live ? `in play${number ? `, evaluation ${number}` : ''}` : b.result === '*' ? 'not started' : resultLabel(b.result)}. Open the game.`}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="inline-flex items-center gap-2 font-semibold">
          {number && <span className="text-[13px] tabular-nums text-foreground">{number}</span>}
          <span className={live ? 'inline-flex items-center gap-1 text-live' : 'text-foreground'}>
            {live && <Radio className="h-3 w-3" aria-hidden />}{resultLabel(b.result, b.lastMove)}
          </span>
        </span>
      </div>
      <PlayerLine p={b.black} toMove={live && !whiteToMove} />
      <div className="pointer-events-none flex w-full gap-1.5">
        <EvalBar evaluation={evaluation} />
        <div className="aspect-square min-w-0 flex-1">
          <Suspense fallback={<div className="aspect-square w-full rounded-md bg-muted" aria-hidden />}>
            <ChessBoard fen={b.fen} lastMove={lastMove} viewOnly coordinates={false} size="100%" animationDuration={0} />
          </Suspense>
        </div>
      </div>
      <PlayerLine p={b.white} toMove={live && whiteToMove} />
    </button>
      <BoardAction b={b} searched={searched} onOpen={onOpen} onReview={onReview} />
    </div>
  );
}

/** The score of each match above its games. */
function MatchScores({ boards }: { boards: RelayBoard[] }) {
  return (
    <ul className="mb-4 grid gap-3 sm:grid-cols-2" data-match-scores>
      {matchScores(boards).map((m) => (
        <li key={m.players.join()} className="rounded-lg border border-border bg-card px-4 py-3">
          {m.players.map((name, i) => (
            <p key={name} className="flex items-baseline justify-between gap-3 text-base font-semibold text-foreground">
              <span className="min-w-0 truncate">{displayName(name)}</span><span className="tabular-nums">{scoreLabel(m.score[i])}</span>
            </p>
          ))}
          <p className="mt-1 text-xs text-muted-foreground">{m.games === 0 ? 'No game finished yet' : `After ${m.games} ${m.games === 1 ? 'game' : 'games'}`}</p>
        </li>
      ))}
    </ul>
  );
}

function Boards({ data: read, match, year, onOpen }: { data: RelayRoundBoards; match?: boolean; year?: number; onOpen: (b: RelayBoard, review?: boolean) => void }) {
  const review = (b: RelayBoard) => {
    logGA4Event({ name: 'event_tool_clicked', params: { to: 'board_review', from: window.location.pathname } });
    onOpen(b, true);
  };
  const [all, setAll] = useState(false);
  const data = useMemo(() => (match ? { ...read, boards: matchOrder(read.boards) } : read), [read, match]);
  const top = useMemo(() => (match ? data.boards : data.boards.slice(0, TOP_BOARDS)), [data.boards, match]);
  const evals = useBoardEvals(top);
  if (data.boards.length === 0) return <Note>No games in this round yet. They appear here once the round starts.</Note>;
  const rows = all ? data.boards : data.boards.slice(0, ROWS_FIRST);
  return (
    <div>
      {match && <MatchScores boards={data.boards} />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {top.map((b) => <BoardCard key={b.gameId} b={b} label={`${match ? `Game ${matchGame(read.boards, b)}` : `Board ${b.board}`}${year ? ` \u00b7 ${year}` : ''}`} searched={evals.get(b.gameId) ?? null} onOpen={() => onOpen(b)} onReview={() => review(b)} />)}
      </div>
      {/* two boards say it all: a table of the same two games under them only pushes the rest down */}
      {data.boards.length > top.length && !match && <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {data.name}, every board{data.ongoing ? ', live' : ''}
          </caption>
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-1 py-2 sm:px-2 text-left font-semibold">Bd</th>
              <th scope="col" className="px-1 py-2 sm:px-2 text-left font-semibold">White</th>
              <th scope="col" className="px-1 py-2 sm:px-2 text-center font-semibold">Result</th>
              <th scope="col" className="px-1 py-2 sm:px-2 text-left font-semibold">Black</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.gameId} className="border-b border-border/40 last:border-0 hover:bg-muted/40">
                <td className="px-1 py-1.5 sm:px-2 tabular-nums text-muted-foreground">{b.board}</td>
                <td className="px-1 py-1.5 sm:px-2 text-foreground">
                  {b.white.title && <span className="mr-1 hidden text-xs font-semibold text-link sm:inline">{b.white.title}</span>}
                  {displayName(b.white.name)}
                  {b.white.rating !== null && <span className="ml-1 hidden text-xs text-muted-foreground sm:inline">{b.white.rating}</span>}
                </td>
                <td className="px-1 py-1.5 sm:px-2 text-center">
                  <button type="button" onClick={() => onOpen(b)} className={`whitespace-nowrap rounded px-1 py-0.5 sm:px-2 font-semibold underline-offset-2 hover:underline ${inPlay(b) ? 'text-live' : 'text-foreground'}`} aria-label={`Open board ${b.board}`}>
                    {resultLabel(b.result, b.lastMove)}
                  </button>
                </td>
                <td className="px-1 py-1.5 sm:px-2 text-foreground">
                  {b.black.title && <span className="mr-1 hidden text-xs font-semibold text-link sm:inline">{b.black.title}</span>}
                  {displayName(b.black.name)}
                  {b.black.rating !== null && <span className="ml-1 hidden text-xs text-muted-foreground sm:inline">{b.black.rating}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      {!all && data.boards.length > ROWS_FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 text-sm font-medium text-link underline">
          Show all {data.boards.length} boards
        </button>
      )}
    </div>
  );
}

/** THE STANDINGS IN SIGHT (owner, 2026-12-27: the switch alone "is not very visible"): the first places between the controls
    and the boards, three on a phone and five from there up; a press opens the whole table. */
function Leaders({ players, year, onAll }: { players: RelayStanding[] | null; year?: number; onAll: () => void }) {
  if (players?.length === 0) return null;
  return (
    <button type="button" onClick={onAll} className="group mt-3 block w-full rounded-xl border border-border bg-card px-4 py-2.5 text-left transition-colors hover:border-primary/60" data-leaders>
      <span className="flex items-center justify-between gap-3">
        <span className="text-base font-semibold text-foreground">{year ? `Final standings, ${year}` : 'Standings'}</span>
        <span className="inline-flex items-center gap-0.5 text-sm font-medium text-link group-hover:underline">See all{players ? ` ${players.length}` : ''}<ChevronRight className="h-4 w-4" aria-hidden /></span>
      </span>
      <span className="mt-1 flex min-h-6 flex-wrap gap-x-4 text-sm sm:justify-between leading-6">
        {players?.slice(0, 5).map((p, i) => (
          <span key={p.name} className={`min-w-0 items-baseline gap-1.5 ${i < 3 ? 'flex' : 'hidden sm:flex'}`}>
            <span className="tabular-nums text-muted-foreground">{p.rank ?? i + 1}</span>
            <span className="min-w-0 truncate text-foreground">{surname(p.name)}</span>
            <span className="font-semibold tabular-nums text-foreground">{scoreLabel(p.score)}</span>
          </span>
        ))}
      </span>
    </button>
  );
}

function Standings({ players, findExample }: { players: RelayStanding[]; findExample: string }) {
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const q = query.trim().toLowerCase();
  const found = q ? players.filter((p) => `${p.name} ${displayName(p.name)} ${p.fed ?? ''}`.toLowerCase().includes(q)) : players;
  const cut = !all && !q && found.length > STANDINGS_WHOLE;
  const rows = cut ? found.slice(0, STANDINGS_FIRST) : found;
  const tb = players[0]?.tiebreaks[0]?.code;
  if (players.length === 0) return <Note>The standings appear here after the first round.</Note>;
  return (
    <div>
      <label className="mb-3 flex max-w-sm flex-col gap-1 text-sm text-muted-foreground">
        Find a player or a country
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={findExample}
          className="rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
      </label>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Ranked by Lichess
          </caption>
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              {[['#', ''], ['Player', ''], ['Points', ''], ['Fed', ''], ['Rating', WIDE], ['Games', WIDE], ['Perf', WIDE], [tb ?? 'TB', WIDE]].map(([h, c]) => (
                <th key={h} scope="col" className={`whitespace-nowrap px-2 py-2 text-left font-semibold ${c}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={`${p.rank}-${p.name}`} className="border-b border-border/40 last:border-0">
                <td className="px-2 py-1.5 tabular-nums text-muted-foreground">{p.rank ?? ''}</td>
                <td className="px-2 py-1.5 text-foreground">
                  {p.title && <span className="mr-1 text-xs font-semibold text-link">{p.title}</span>}
                  {displayName(p.name)}
                </td>
                <td className="px-2 py-1.5 tabular-nums font-semibold text-foreground">{scoreLabel(p.score)}</td>
                <td className="px-2 py-1.5 text-muted-foreground">{p.fed ?? ''}</td>
                <td className={`px-2 py-1.5 tabular-nums text-muted-foreground ${WIDE}`}>{p.rating ?? ''}</td>
                <td className={`px-2 py-1.5 tabular-nums text-muted-foreground ${WIDE}`}>{p.played}</td>
                <td className={`px-2 py-1.5 tabular-nums text-muted-foreground ${WIDE}`}>{p.performance ?? ''}</td>
                <td className={`px-2 py-1.5 tabular-nums text-muted-foreground ${WIDE}`}>{p.tiebreaks[0]?.points ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cut && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 text-sm font-medium text-link underline">
          Show all {found.length} players
        </button>
      )}
      {q && found.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No player matches &ldquo;{query}&rdquo;.</p>}
    </div>
  );
}

export interface RelayLiveProps {
  /** `review`: on its review, not on its moves. */
  onOpenGame: (roundId: string, gameId: string, review?: boolean) => void;
  /** The relay's event key (backend relayEvents.ts); the World Rapid and Blitz by default. */
  event?: string;
  /** What the section says before the event has any rounds. */
  before?: string;
  /** The organiser's own results, whose order counts. */
  official?: { href: string; owner: string; label: string; site: string };
  /** How many minutes after the real start Lichess dates a section's rounds. */
  delayMin?: (sectionKey: string) => number;
  /** Something to read while a round is late, about the round before it. */
  whileWaiting?: (section: RelaySection, before: RelayRound) => React.ReactNode;
  /** Something to read in a section that has not begun: in place of the empty round, then under the first pairings. */
  beforePlay?: (sectionKey: string) => React.ReactNode;
  /** An earlier edition shown on the next one's page: its year stands on every board and on the standings. */
  year?: number;
  /** The standings search box's example. */
  findExample?: string;
}

/** A knockout round can get another game for hours after its start, also when it is called finished between two games. */
const matchOn = (r: RelayRound) => r.startsAt !== null && Date.now() - r.startsAt < 3 * 3_600_000;

/** Whether a knockout has a game being played, one still to come, or neither. */
type Coming = 'live' | 'next' | null;

/** The other knockout under the chosen one, so that every game is on the page without a press (owner, 2026-12-30: the
    women's and the open semifinals run side by side, two boards each). */
function OtherKnockout({ section, event, onOpenGame, onLive }: { section: RelaySection; event?: string; onOpenGame: RelayLiveProps['onOpenGame']; onLive: (state: Coming) => void }) {
  const current = section.rounds.find((r) => r.n === defaultRound(section));
  const boards = usePolled<RelayRoundBoards>(current ? roundUrl(section.key, current.n, event) : null, current && (!current.finished || matchOn(current)) ? boardsEvery(section) : null);
  const over = !!boards.data?.boards.length && boards.data.boards.every((b) => b.result !== '*');
  const next = roundSoon(section, Date.now(), over);
  const paired = usePolled<RelayRoundBoards>(next ? roundUrl(section.key, next.n, event) : null, 20_000);
  const data = paired.data?.boards.length && paired.data.n === next?.n ? paired.data : boards.data;
  const state: Coming = data?.boards.some(inPlay) ? 'live' : data && matchOrder(data.boards).some((b) => b.result === '*') ? 'next' : null;
  useEffect(() => { onLive(state); }, [state, onLive]);
  if (!data?.boards.length) return null;
  return (
    <section className="mb-10 mt-10 group-data-[other-first]/ko:order-first group-data-[other-first]/ko:mt-0" data-other-knockout={section.key}>
      <h3 className="mb-4 font-playfair text-xl font-bold text-foreground">{splitLabel(section.label).part}: {data.name.replace(' | ', ', ').toLowerCase()}</h3>
      <Boards data={data} match onOpen={(b, review) => onOpenGame(b.roundId, b.gameId, review)} />
    </section>
  );
}

/** THE OTHER SECTION'S BOARDS UNDER THE CHOSEN ONE'S (2026-12-31, a lesson of the World Blitz): in an event of ten players a
    section, the open and the women play at the same time on five boards each, so both stand on the page without a press. */
function OtherSection({ section, n, event, year, onOpenGame }: { section: RelaySection; n: number; event?: string; year?: number; onOpenGame: RelayLiveProps['onOpenGame'] }) {
  // A playoff in one section only: the other one stays on its last round.
  const round = section.rounds.find((r) => r.n === n) ?? section.rounds.at(-1);
  const { data } = usePolled<RelayRoundBoards>(round ? roundUrl(section.key, round.n, event) : null, round && (round.ongoing || startsSoon(round)) ? boardsEvery(section) : null);
  if (!data?.boards.length) return null;
  return (
    <section className="mt-10" data-other-section={section.key}>
      <h3 className="mb-4 font-playfair text-xl font-bold text-foreground">{splitLabel(section.label).part}: {data.name.toLowerCase()}</h3>
      <Boards data={data} year={year} onOpen={(b, review) => onOpenGame(b.roundId, b.gameId, review)} />
    </section>
  );
}

const RAPID_BLITZ_OFFICIAL = { href: 'https://worldrapidandblitz.fide.com/', owner: 'FIDE\u2019s', label: 'official standings', site: 'FIDE\u2019s event site' };

export function RelayLive({
  onOpenGame,
  event,
  before = 'Every board and the standings appear here, close to live, from the first round on Saturday 26 December at 14:00 in Istanbul (11:00 UTC).',
  official = RAPID_BLITZ_OFFICIAL,
  findExample = 'Carlsen, IND...',
  delayMin = () => 0,
  whileWaiting,
  beforePlay,
  year,
}: RelayLiveProps) {
  const overview = usePolled<RelayOverview>(overviewUrl(event), 60_000);
  const sections = useMemo(() => overview.data?.sections.filter((s) => s.rounds.length > 0) ?? [], [overview.data]);
  const [sectionKey, setSectionKey] = useState<string | null>(null);
  const [roundN, setRoundN] = useState<number | null>(null);
  const [view, setView] = useState<'boards' | 'standings'>('boards');

  const section = sections.find((s) => s.key === sectionKey) ?? (year ? sections[0] : sections.find((s) => s.key === defaultSection(sections)));
  // When the knockout opens in place of the Swiss, the page moves to it whatever tab the visitor had pressed (owner,
  // 2026-12-30). From one knockout to the other a pressed tab stays.
  const autoKind = sections.find((s) => s.key === defaultSection(sections))?.kind;
  const lastKind = useRef(autoKind);
  useEffect(() => {
    if (autoKind === 'knockout' && lastKind.current === 'swiss') setSectionKey(null);
    lastKind.current = autoKind;
  }, [autoKind]);
  // The page opens on the newest round that is paired, on its boards, whatever is unfinished before it; the others are in
  // the picker (owner, 2026-12-29). Until the pairings are out it stays on the round before. Our data calls a round "ongoing" from its planned time, and its games can start long after that
  // (2026-12-26: round 3 was empty 25 minutes after its time), so a round read without a move is kept in `stillRound`.
  const [stillRound, setStillRound] = useState<string | null>(null);
  // An edition that is over opens on its last round with every board, never on a tie-break of two players.
  const current = year ? section?.rounds.filter((r) => !/tie-?break|play-?off/i.test(r.name)).at(-1) : section?.rounds.find((r) => r.n === defaultRound(section));
  const [doneRound, setDoneRound] = useState<string | null>(null);
  const awaited = roundSoon(section, Date.now(), !!current && doneRound === `${section?.key}-${current.n}`) ?? (section && current && stillRound === `${section.key}-${current.n}` ? current : null);
  const pairings = usePolled<RelayRoundBoards>(section && awaited ? roundUrl(section.key, awaited.n, event) : null, 20_000);
  const pairedNext = !!pairings.data?.boards.length && pairings.data.section === section?.key && pairings.data.n === awaited?.n;
  const lastPlayed = awaited && !pairedNext
    ? section?.kind === 'knockout' ? section.rounds.filter((r) => r.n < awaited.n && (r.finished || r === current)).at(-1) : section?.rounds.find((r) => r.n === awaited.n - 1)
    : undefined;
  const newest = (pairedNext ? awaited : lastPlayed) ?? current;
  const round = section?.rounds.find((r) => r.n === roundN) ?? newest;
  // When a round is paired, and again at its first move, the page moves to it, whatever round the visitor had chosen
  // (owner, 2026-12-29).
  const newestN = newest?.n ?? 0;
  const begunN = pairings.data?.n === newestN && !pairings.data.boards.some((b) => b.lastMove) ? newestN : newestN + 0.5;
  const lastNewest = useRef(begunN);
  useEffect(() => {
    if (begunN > lastNewest.current) setRoundN(null);
    lastNewest.current = begunN;
  }, [begunN]);
  // A new section starts on its own default round.
  useEffect(() => { setRoundN(null); }, [sectionKey]);

  // A knockout has no standings: coming from a Swiss section's, it opens on its boards.
  const shownView = section?.kind === 'swiss' ? view : 'boards';
  const anyLive = !!section?.rounds.some((r) => r.ongoing);
  const boards = usePolled<RelayRoundBoards>(
    section && round ? roundUrl(section.key, round.n, event) : null,
    section && round && (round.ongoing || startsSoon(round) || (section.kind === 'knockout' && matchOn(round)) || (pairedNext && round === awaited)) ? boardsEvery(section) : null,
  );
  useEffect(() => {
    for (const read of [boards.data, pairings.data]) {
      if (!read) continue;
      const key = `${read.section}-${read.n}`;
      if (read.boards.length > 0 && read.boards.every((b) => b.result !== '*')) setDoneRound(key);
      setStillRound((was) => (!read.boards.some((b) => b.lastMove) ? key : was === key ? null : was));
    }
  }, [boards.data, pairings.data]);
  // The round the line speaks of: the one without a move yet, unless the visitor looks at a later one.
  const lineRound = awaited && !pairedNext && round && round.n < awaited.n ? awaited : round;

  const isPlaying = (n: number) => !!section?.rounds.some((r) => r.n === n && r.ongoing) && stillRound !== `${section?.key}-${n}`;
  // Looking at an older round while a newer one is being played: say so, with the way there.
  const behind = round && newest && round.n < newest.n && isPlaying(newest.n) ? newest : null;
  const moving = boards.data?.boards.some((b) => b.lastMove);
  const mineCount = boards.data?.boards.length ?? 0;
  const left = boards.data?.boards.filter((b) => b.result === '*').length ?? 0;
  const playing = round && !round.finished && moving && left > 0
    ? `${round.name} in play, ${left} ${left === 1 ? 'game' : 'games'} going on`
    : null;

  const begun = !!section?.rounds.some((r) => r.ongoing || r.finished);
  const standings = usePolled<{ players?: RelayStanding[] }>(
    section?.kind === 'swiss' && (begun || shownView === 'standings') ? standingsUrl(section.key, event) : null,
    anyLive ? 60_000 : null,
  );

  // Few enough boards for the other section of the same event to stand under them.
  const small = section?.kind === 'swiss' && !!mineCount && mineCount <= TOP_BOARDS;
  const twin = small ? sections.find((s) => s.kind === 'swiss' && s.key !== section.key && splitLabel(s.label).part && splitLabel(s.label).group === splitLabel(section.label).group) : undefined;

  const toRead = section && !moving && !section.rounds.some((r) => r.finished) ? beforePlay?.(section.key) : null;

  // The games being played come first: while the women's final is on and the open one has not begun, it stands above it
  // (30 December 2026, 18:00). A tab the visitor pressed stays first.
  const [other, setOther] = useState<Coming>(null);
  const mine = boards.data?.boards;
  const otherFirst = section?.kind === 'knockout' && sectionKey === null && !!mine?.length && (roundDecided(mine) ? other !== null : !moving && other === 'live');

  // A choice made from the bar shows the new boards from their start, not from the middle of the old list.
  const card = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const toTop = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: 'start' });

  if (sections.length === 0) {
    return (
      <Note>
        {overview.failed
          ? `The live boards cannot be read right now. Every game is also on ${official.site}.`
          : before}
      </Note>
    );
  }

  return (
    <div>
      {section && (
        <>
          <div ref={card} className="scroll-mt-20">
            <RelayControls
              sections={sections}
              section={section}
              onSection={setSectionKey}
              view={shownView}
              onView={setView}
              round={round?.n ?? null}
              onRound={setRoundN}
              isPlaying={isPlaying}
              status={behind ? (
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-foreground" data-newer-round>
                  <span className="inline-flex items-center gap-2"><Radio className="h-4 w-4 shrink-0 text-live" aria-hidden />{behind.name} is in play.</span>
                  <button type="button" onClick={() => setRoundN(null)} className="inline-flex min-h-10 items-center gap-0.5 font-semibold text-link hover:underline">Go to {behind.name.toLowerCase()}<ChevronRight className="h-4 w-4" aria-hidden /></button>
                </p>
              ) : lineRound && (
                <Status section={section} n={lineRound.n} delayMin={delayMin(section.key)} moving={lineRound === round ? moving : false} playing={playing} whileWaiting={whileWaiting} />
              )}
            />
          </div>
          <RelayBar
            card={card}
            onTop={() => toTop(card.current)}
            section={section}
            view={shownView}
            onView={(v) => { setView(v); toTop(content.current); }}
            round={round?.n ?? null}
            onRound={(n) => { setRoundN(n); toTop(content.current); }}
            isPlaying={isPlaying}
          />
          {shownView === 'boards' && section.kind === 'swiss' && begun && !standings.failed && (
            <Leaders players={standings.data ? standings.data.players ?? [] : null} year={year} onAll={() => setView('standings')} />
          )}
        </>
      )}

      <div ref={content} className="group/ko mt-4 flex min-h-[60vh] scroll-mt-32 flex-col justify-start" data-other-first={otherFirst || undefined}>
      {/* The standings open above the boards and never in their place (owner, 2026-12-27: with them open, nothing showed
          that the last round's games are there to replay). */}
      {shownView === 'standings' && (
        <div className="mb-8">
          {standings.data ? <Standings key={section?.key} players={standings.data.players ?? []} findExample={findExample} />
            : <Note>{standings.failed ? 'The standings cannot be read right now.' : 'Loading the standings...'}</Note>}
          {round && <h3 className="mt-8 font-playfair text-xl font-bold text-foreground">The boards of {round.name.toLowerCase()}</h3>}
        </div>
      )}
      {otherFirst && section && round && <h3 className="mb-4 font-playfair text-xl font-bold text-foreground">{splitLabel(section.label).part}: {round.name.replace(' | ', ', ').toLowerCase()}</h3>}
      {twin && section && round && <h3 className="mb-4 font-playfair text-xl font-bold text-foreground">{splitLabel(section.label).part}: {round.name.toLowerCase()}</h3>}
      {toRead && !boards.data?.boards.length ? null : boards.data ? <Boards key={`${section?.key}-${round?.n}`} data={boards.data} match={section?.kind === 'knockout'} year={year} onOpen={(b, review) => onOpenGame(b.roundId, b.gameId, review)} />
        : <Note>{boards.failed ? 'This round cannot be read right now. It will try again.' : 'Loading the boards...'}</Note>}
      {toRead && !(section?.kind === 'knockout' && boards.data?.boards.length) && <div className={boards.data?.boards.length ? 'mt-6' : ''}>{toRead}</div>}
      {twin && round && <OtherSection key={twin.key} section={twin} n={round.n} event={event} year={year} onOpenGame={onOpenGame} />}
      {section?.kind === 'knockout' && sections.filter((s) => s.kind === 'knockout' && s.key !== section.key && s.key.split('-')[0] === section.key.split('-')[0])
        .map((s) => <OtherKnockout key={s.key} section={s} event={event} onOpenGame={onOpenGame} onLive={setOther} />)}
      </div>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Games from Lichess&rsquo;s broadcast of the event. {official.owner}{' '}
        <a href={official.href} className="inline-flex items-center gap-0.5 underline hover:text-link" target="_blank" rel="noopener noreferrer">
          {official.label}<ExternalLink className="h-3 w-3" aria-hidden />
        </a>{' '}
        are the ones that count.
      </p>
    </div>
  );
}
