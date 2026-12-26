/**
 * THE LIVE SECTION OF THE WORLD RAPID AND BLITZ HUB (growth W3, owner 2026-12-14: games "in near real time", then
 * results and rankings). Every board of a round, close to live: the backend reads Lichess every 10 s while a round is
 * in play and this section asks it every 15 s, so a move reaches the page 10-30 s after Lichess has it (plus any delay
 * FIDE puts on its own feed). The top boards as small boards, then every board as a row; a press opens the game over
 * the hub with its moves (RelayGameLayer). Standings by Lichess's ranking, with FIDE's official order linked.
 *
 * Before the event (no tours yet) it says when the first round starts; the note is also what the built page holds,
 * so nothing moves before the event.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, Radio } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import {
  clockLabel, defaultRound, scoreLabel, surname, defaultSection, displayName, overviewUrl, resultLabel, roundUrl, roundSoon, standingsUrl, startLine, startsSoon, usePolled,
  type RelayBoard, type RelayOverview, type RelayRoundBoards, type RelaySection, type RelayStanding,
} from './relay';

const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

const TOP_BOARDS = 6;
const ROWS_FIRST = 30;
const STANDINGS_FIRST = 50;
/** Columns a phone does without, so the points stay in view. */
const WIDE = 'hidden sm:table-cell';

const TAB = 'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors';
const TAB_ON = `${TAB} border-primary/60 bg-primary/15 text-foreground`;
const TAB_OFF = `${TAB} border-border text-muted-foreground hover:text-foreground`;

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-border bg-card px-4 py-3 text-base leading-7 text-muted-foreground">{children}</p>;
}

/** When play starts, in the visitor's own time (owner, 2026-12-26). */
function StartLine({ section, n, delayMin, moving }: { section: RelaySection; n: number; delayMin: number; moving?: boolean }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 10_000); return () => clearInterval(id); }, []);
  const line = startLine(section, n, delayMin, now, moving);
  if (!line) return null;
  return (
    <p className="mb-5 flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-base font-medium leading-6 text-foreground" data-start-line>
      <Clock className="h-4 w-4 shrink-0 text-link" aria-hidden />{line}
    </p>
  );
}

function PlayerLine({ p, toMove }: { p: RelayBoard['white']; toMove: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2 text-sm">
      <span className="min-w-0 truncate text-foreground">
        {p.title && <span className="mr-1 text-xs font-semibold text-link">{p.title}</span>}
        <span className="sm:hidden">{surname(p.name)}</span><span className="hidden sm:inline">{displayName(p.name)}</span>
        {p.rating !== null && <span className="ml-1 text-xs text-muted-foreground">{p.rating}</span>}
      </span>
      {p.clock !== null && (
        <span className={`shrink-0 tabular-nums text-xs ${toMove ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{clockLabel(p.clock)}</span>
      )}
    </div>
  );
}

function BoardCard({ b, onOpen }: { b: RelayBoard; onOpen: () => void }) {
  const whiteToMove = b.fen.split(' ')[1] !== 'b';
  const live = b.result === '*';
  const lastMove = b.lastMove && b.lastMove.length >= 4 ? [b.lastMove.slice(0, 2), b.lastMove.slice(2, 4)] as Key[] : undefined;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col gap-1.5 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/60"
      aria-label={`Board ${b.board}: ${displayName(b.white.name)} against ${displayName(b.black.name)}, ${live ? 'in play' : resultLabel(b.result)}. Open the game.`}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Board {b.board}</span>
        <span className={live ? 'inline-flex items-center gap-1 font-semibold text-live' : 'font-semibold text-foreground'}>
          {live && <Radio className="h-3 w-3" aria-hidden />}{resultLabel(b.result)}
        </span>
      </div>
      <PlayerLine p={b.black} toMove={live && !whiteToMove} />
      <div className="pointer-events-none aspect-square w-full">
        <Suspense fallback={<div className="aspect-square w-full rounded-md bg-muted" aria-hidden />}>
          <ChessBoard fen={b.fen} lastMove={lastMove} viewOnly coordinates={false} size="100%" animationDuration={0} />
        </Suspense>
      </div>
      <PlayerLine p={b.white} toMove={live && whiteToMove} />
    </button>
  );
}

function Boards({ data, onOpen }: { data: RelayRoundBoards; onOpen: (b: RelayBoard) => void }) {
  const [all, setAll] = useState(false);
  if (data.boards.length === 0) return <Note>No games in this round yet. They appear here once the round starts.</Note>;
  const rows = all ? data.boards : data.boards.slice(0, ROWS_FIRST);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data.boards.slice(0, TOP_BOARDS).map((b) => <BoardCard key={b.gameId} b={b} onOpen={() => onOpen(b)} />)}
      </div>
      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {data.name}, every board{data.ongoing ? ', updated every 15 seconds' : ''}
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
                  <button type="button" onClick={() => onOpen(b)} className={`whitespace-nowrap rounded px-1 py-0.5 sm:px-2 font-semibold underline-offset-2 hover:underline ${b.result === '*' ? 'text-live' : 'text-foreground'}`} aria-label={`Open board ${b.board}`}>
                    {resultLabel(b.result)}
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
      </div>
      {!all && data.boards.length > ROWS_FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 text-sm font-medium text-link underline">
          Show all {data.boards.length} boards
        </button>
      )}
    </div>
  );
}

function Standings({ players, findExample }: { players: RelayStanding[]; findExample: string }) {
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const q = query.trim().toLowerCase();
  const found = q ? players.filter((p) => `${p.name} ${displayName(p.name)} ${p.fed ?? ''}`.toLowerCase().includes(q)) : players;
  const rows = all || q ? found : found.slice(0, STANDINGS_FIRST);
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
      {!all && !q && found.length > STANDINGS_FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 text-sm font-medium text-link underline">
          Show all {found.length} players
        </button>
      )}
      {q && found.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No player matches &ldquo;{query}&rdquo;.</p>}
    </div>
  );
}

export interface RelayLiveProps {
  onOpenGame: (roundId: string, gameId: string) => void;
  /** The relay's event key (backend relayEvents.ts); the World Rapid and Blitz by default. */
  event?: string;
  /** What the section says before the event has any rounds. */
  before?: string;
  /** The organiser's own results, whose order counts. */
  official?: { href: string; owner: string; label: string; site: string };
  /** How many minutes after the real start Lichess dates a section's rounds. */
  delayMin?: (sectionKey: string) => number;
  /** The standings search box's example. */
  findExample?: string;
}

const RAPID_BLITZ_OFFICIAL = { href: 'https://worldrapidandblitz.fide.com/', owner: 'FIDE\u2019s', label: 'official standings', site: 'FIDE\u2019s event site' };

export function RelayLive({
  onOpenGame,
  event,
  before = 'Every board and the standings appear here, close to live, from the first round on Saturday 26 December at 14:00 in Istanbul (11:00 UTC).',
  official = RAPID_BLITZ_OFFICIAL,
  findExample = 'Carlsen, IND...',
  delayMin = () => 0,
}: RelayLiveProps) {
  const overview = usePolled<RelayOverview>(overviewUrl(event), 60_000);
  const sections = useMemo(() => overview.data?.sections.filter((s) => s.rounds.length > 0) ?? [], [overview.data]);
  const [sectionKey, setSectionKey] = useState<string | null>(null);
  const [roundN, setRoundN] = useState<number | null>(null);
  const [view, setView] = useState<'boards' | 'standings'>('boards');

  const section = sections.find((s) => s.key === sectionKey) ?? sections.find((s) => s.key === defaultSection(sections));
  // Between rounds: the finished round stays until the next one has its pairings (unless the visitor chose a round). Our
  // data calls a round "ongoing" from its planned time, and Lichess can have no games for it long after that (owner,
  // 2026-12-26: round 3 was empty 25 minutes after its time), so a round read as empty is remembered in `emptyRound`.
  const [emptyRound, setEmptyRound] = useState<string | null>(null);
  const current = section?.rounds.find((r) => r.n === defaultRound(section));
  const awaited = roundSoon(section) ?? (section && current && emptyRound === `${section.key}-${current.n}` ? current : null);
  const pairings = usePolled<RelayRoundBoards>(section && awaited ? roundUrl(section.key, awaited.n, event) : null, 30_000);
  const paired = !!pairings.data?.boards.length && pairings.data.section === section?.key && pairings.data.n === awaited?.n;
  const lastPlayed = awaited && !paired ? section?.rounds.find((r) => r.n === awaited.n - 1 && r.finished) : undefined;
  const round = section?.rounds.find((r) => r.n === roundN) ?? (paired ? awaited : lastPlayed) ?? current;
  // A new section starts on its own default round.
  useEffect(() => { setRoundN(null); }, [sectionKey]);

  const anyLive = !!section?.rounds.some((r) => r.ongoing);
  const boards = usePolled<RelayRoundBoards>(
    view === 'boards' && section && round ? roundUrl(section.key, round.n, event) : null,
    round && (round.ongoing || startsSoon(round)) ? 15_000 : null,
  );
  useEffect(() => {
    for (const read of [boards.data, pairings.data]) {
      if (!read) continue;
      const key = `${read.section}-${read.n}`;
      setEmptyRound((was) => (read.boards.length === 0 ? key : was === key ? null : was));
    }
  }, [boards.data, pairings.data]);
  // The round the line speaks of: the one without pairings yet, unless the visitor looks at a later one.
  const lineRound = awaited && !paired && round && round.n < awaited.n ? awaited : round;

  const standings = usePolled<{ players: RelayStanding[] }>(
    view === 'standings' && section && section.kind === 'swiss' ? standingsUrl(section.key, event) : null,
    anyLive ? 60_000 : null,
  );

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
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Section">
        {sections.map((s) => (
          <button key={s.key} type="button" className={s.key === section?.key ? TAB_ON : TAB_OFF} aria-pressed={s.key === section?.key} onClick={() => setSectionKey(s.key)}>
            {s.label}
            {s.rounds.some((r) => r.ongoing) && <Radio className="ml-1.5 inline h-3 w-3 align-[-1px] text-live" aria-label="in play" />}
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-2" role="group" aria-label="Show">
          <button type="button" className={view === 'boards' ? TAB_ON : TAB_OFF} aria-pressed={view === 'boards'} onClick={() => setView('boards')}>Boards</button>
          {section?.kind === 'swiss' && (
            <button type="button" className={view === 'standings' ? TAB_ON : TAB_OFF} aria-pressed={view === 'standings'} onClick={() => setView('standings')}>Standings</button>
          )}
        </div>
        {view === 'boards' && section && round && (
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Round
            <select
              value={round.n}
              onChange={(e) => setRoundN(Number(e.target.value))}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-foreground"
            >
              {section.rounds.map((r) => (
                <option key={r.n} value={r.n}>{r.name}{r.ongoing && emptyRound !== `${section.key}-${r.n}` ? ' (in play)' : ''}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {section && round && lineRound && (
        <StartLine section={section} n={lineRound.n} delayMin={delayMin(section.key)} moving={lineRound === round ? boards.data?.boards.some((b) => b.lastMove) : false} />
      )}

      {view === 'boards' ? (
        boards.data ? <Boards key={`${section?.key}-${round?.n}`} data={boards.data} onOpen={(b) => onOpenGame(b.roundId, b.gameId)} />
          : <Note>{boards.failed ? 'This round cannot be read right now. It will try again.' : 'Loading the boards...'}</Note>
      ) : (
        standings.data ? <Standings key={section?.key} players={standings.data.players} findExample={findExample} />
          : <Note>{standings.failed ? 'The standings cannot be read right now.' : 'Loading the standings...'}</Note>
      )}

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
