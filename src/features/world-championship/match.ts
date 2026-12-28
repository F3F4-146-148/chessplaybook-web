/**
 * The 2026 World Championship match: Gukesh D vs Javokhir Sindarov.
 *
 * ONE SOURCE for the match's facts. The hub, the game pages, the nav's Live link,
 * /live-events and the announcement article all read from here, so a date cannot
 * be right on one page and wrong on another (the Candidates kept a second copy of
 * its schedule in Navigation.tsx).
 *
 * Schedule: FIDE, 14 Sep 2026, the schedule graphic in
 * https://www.fide.com/salesforce-fide-world-championship-match-2026-schedule-format-and-prize-fund-confirmed/
 * (the per-game dates are in the image only). Game 1's 15:00 CET start is
 * Chess.com's (10 Nov 2026). No source gives the other games' start time, so
 * `timeConfirmed` is true for game 1 only; once Lichess creates the broadcast its
 * round times are used instead.
 *
 * LIVE DATA: set `LICHESS_TOURNAMENT_ID` when Lichess creates the broadcast. The
 * round list, every game's round id, its start time and the results all come
 * from Lichess after that; nothing else needs editing per game.
 */

import { portraitPath } from '@/config/championPortraits';

/**
 * Lichess broadcast tournament id ("n3yHJI5Y" was 2024's). 2026's, created by Lichess and read on 2026-11-20:
 * https://lichess.org/broadcast/fide-world-chess-championship-2026/qfkdt8mn, rounds "Game 1" to "Game 14".
 */
export const LICHESS_TOURNAMENT_ID: string | null = 'qfkdt8mn';

export const MATCH_PATH = '/world-championship-2026';

export const POINTS_TO_WIN = 7.5;
export const CLASSICAL_GAMES = 14;

export type PlayerKey = 'gukesh' | 'sindarov';

export interface MatchPlayer {
  key: PlayerKey;
  name: string;
  shortName: string;
  country: string;
  /** Lower-case fragment that identifies the player in a PGN White/Black tag. */
  pgnMatch: string;
  /** ISO 3166 code, for the flag. */
  countryCode: 'IN' | 'UZ';
  /** The player's role IN THIS MATCH, true for good: "Defending champion" or "Challenger". "World Champion" for
   *  Gukesh became false when Sindarov won on 10 Dec (SEO audit F12, 2026-12-11). */
  role: string;
  /** The studio portrait, in the champion portraits' style (`championPortraits.ts`). */
  portrait: string;
}

export const PLAYERS: Record<PlayerKey, MatchPlayer> = {
  gukesh: { key: 'gukesh', name: 'Gukesh Dommaraju', shortName: 'Gukesh', country: 'India', countryCode: 'IN', pgnMatch: 'gukesh', role: 'Defending champion', portrait: `/${portraitPath('Gukesh')}` },
  sindarov: { key: 'sindarov', name: 'Javokhir Sindarov', shortName: 'Sindarov', country: 'Uzbekistan', countryCode: 'UZ', pgnMatch: 'sindarov', role: 'Challenger', portrait: `/${portraitPath('Sindarov')}` },
};

/** The champion is listed first everywhere. */
export const PLAYER_ORDER: PlayerKey[] = ['gukesh', 'sindarov'];

/**
 * Who has White in game 1: drawn by lot at the opening ceremony. Sindarov, as the Lichess
 * broadcast's game 1 pairing reads (round xLgOJ6cb, read 2026-11-23). The broadcast's games
 * still win over this if they ever disagree; this is what the built HTML shows before them.
 */
export const GAME_1_WHITE: PlayerKey | null = 'sindarov';

/**
 * FIDE's YouTube broadcast of each game, the one with commentary, by game number (owner, 2026-11-23: shown while the
 * game is on, and as the replay after it). FIDE schedules each game's stream about a day ahead on its channel
 * (UC9B47GnzCRFHTT1BIBWvStQ, the Streams tab, titled "... | Game N | ..."; a second "No Commentary" stream runs
 * beside it, not this one). Add the next game's id in the deploy after each game. A finished live stream keeps its
 * id, which is what makes the replay. Embedding was checked with YouTube's oEmbed (it refuses a video whose owner
 * turned embedding off). A game without an id here shows the match trailer.
 */
export const GAME_STREAMS: Partial<Record<number, string>> = {
  1: '7dyXiy2kWsw',
  2: 'i_0ELvDXYQc',
  3: 'AejT5f8bDgM',
  4: 'FTA2RC71GgA',
  5: 'eQTmpq8rhLA',
  6: 'Ez4Ii3u3zko',
  7: 'Wx08h8PiLt0',
  8: 'DbemZLFUagw',
  9: 'kI9zG8m0g-I',
  10: 'rNsWm9EYMSQ',
  11: 'M0q7Ut0mKX0',
  12: 'NcHVyO4Eg-Q',
  13: 'aGN2HJmBmEA',
};

/**
 * Who has White in game `n`. The colours alternate every game (2024: Gukesh had
 * White in every odd game, all 14), so one known game fixes all of them. The
 * broadcast's games win over the drawn colour, in case the two ever disagree.
 */
export function whiteIn(n: number, known: Iterable<{ game: number; white: PlayerKey }> = [], game1White: PlayerKey | null = GAME_1_WHITE): PlayerKey | null {
  const other = (p: PlayerKey): PlayerKey => (p === 'gukesh' ? 'sindarov' : 'gukesh');
  for (const g of known) return (n - g.game) % 2 === 0 ? g.white : other(g.white);
  if (game1White) return n % 2 === 1 ? game1White : other(game1White);
  return null;
}

// The days themselves live in matchDays.ts, which imports nothing, so the Vite config can read them for the
// match-day pre-paint script (#662 A5). Re-exported here: everything else keeps importing them from match.ts.
export { MATCH_DAYS, GENEVA_TZ, MATCH_FIRST_DAY, MATCH_LAST_DAY } from './matchDays';
export type { MatchDay, MatchDayKind } from './matchDays';
import { MATCH_DAYS, GENEVA_TZ, MATCH_FIRST_DAY, MATCH_LAST_DAY } from './matchDays';

/** Expected start, 15:00 CET. Confirmed for game 1 only (see the header). */
const EXPECTED_START_UTC_HOUR = 14;

/** A classical game can run past six hours; seven covers it. */
const LIVE_WINDOW_HOURS = 7;

export interface ScheduledGame {
  game: number;
  date: string;
  label: string;
  /** Expected start (UTC). Replaced by Lichess's round time once known. */
  startsAt: Date;
  timeConfirmed: boolean;
}

export const SCHEDULED_GAMES: ScheduledGame[] = MATCH_DAYS
  .filter((d) => d.kind === 'game')
  .map((d) => ({
    game: d.game!,
    date: d.date,
    label: d.label,
    startsAt: new Date(`${d.date}T${String(EXPECTED_START_UTC_HOUR).padStart(2, '0')}:00:00Z`),
    timeConfirmed: d.game === 1,
  }));


export function gamePath(game: number): string {
  // One page per collection (plan B1, 2026-12-10): a game opens over the hub; /world-championship-2026/game-N is a 404.
  return `${MATCH_PATH}#game=${game}`;
}

/** "game-7" -> 7; anything else -> null. */
/** The hub's `?game=` value: a game of the match, else null (the hub then opens nothing). */
export function parseGameParam(raw: string | null | undefined): number | null {
  if (!raw || !/^\d{1,2}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 && n <= CLASSICAL_GAMES ? n : null;
}

/** YYYY-MM-DD of an instant, in Geneva. */
export function genevaDate(now: Date): string {
  return now.toLocaleDateString('en-CA', { timeZone: GENEVA_TZ });
}

/** "15:00" of an instant, in Geneva. */
export function genevaTime(at: Date): string {
  return at.toLocaleTimeString('en-GB', { timeZone: GENEVA_TZ, hour: '2-digit', minute: '2-digit' });
}

export interface MatchCalendarState {
  /** Between the opening ceremony and the closing day, inclusive. */
  duringMatch: boolean;
  /** Today's game, if today is a game day. */
  todaysGame: ScheduledGame | null;
  /** Inside today's game's live window. */
  liveNow: boolean;
  /** The next game not yet started, if any. */
  nextGame: ScheduledGame | null;
}

/**
 * Where the calendar stands, from the schedule alone. The score can end the match
 * early (first to 7.5); callers that know the score pass `lastGame` so games after
 * it are not reported as next or live.
 *
 * The live window alone ran seven hours from the start whatever happened, so the nav said "Live now" for hours after
 * game 8 was drawn (2026-12-03). `isOver` ends it with the result: by default the games this tab has seen finished
 * (`markGamesOver`, fed by the broadcast score and by `refreshFinishedGames` in finishedGames.ts).
 */
export function calendarState(
  now: Date,
  starts: (g: number) => Date = defaultStart,
  lastGame = CLASSICAL_GAMES,
  isOver: (g: number) => boolean = isGameKnownOver,
): MatchCalendarState {
  const today = genevaDate(now);
  const duringMatch = today >= MATCH_FIRST_DAY && today <= MATCH_LAST_DAY;
  const games = SCHEDULED_GAMES.filter((g) => g.game <= lastGame);
  const todaysGame = games.find((g) => g.date === today) ?? null;
  let liveNow = false;
  if (todaysGame) {
    const start = starts(todaysGame.game).getTime();
    liveNow = now.getTime() >= start && now.getTime() < start + LIVE_WINDOW_HOURS * 3600_000 && !isOver(todaysGame.game);
  }
  const nextGame = games.find((g) => starts(g.game).getTime() > now.getTime()) ?? null;
  return { duringMatch, todaysGame, liveNow, nextGame };
}

/** Games this tab has seen finished. Only ever grows: a result is final. */
const gamesKnownOver = new Set<number>();

export function isGameKnownOver(game: number): boolean {
  return gamesKnownOver.has(game);
}

/** Records finished games. Returns true when one was not known before. */
export function markGamesOver(games: Iterable<number>): boolean {
  let added = false;
  for (const g of games) {
    if (!gamesKnownOver.has(g)) {
      gamesKnownOver.add(g);
      added = true;
    }
  }
  return added;
}

/** "Game 7" -> 7. Lichess names the rounds this way (2024's were "1", "2", ...). */
export function gameNumberFromRoundName(name: string): number | null {
  const m = /\bgame\s*(\d{1,2})\b/i.exec(name) ?? /^\s*(?:round\s*)?(\d{1,2})\s*$/i.exec(name);
  return m ? Number(m[1]) : null;
}

function defaultStart(g: number): Date {
  return SCHEDULED_GAMES[g - 1].startsAt;
}

// ---------------------------------------------------------------------------
// The score
// ---------------------------------------------------------------------------

/** One game as the broadcast PGN reports it (tags only). */
export interface BroadcastGameTags {
  round: string;
  white: string;
  black: string;
  result: string;
  /** https://lichess.org/broadcast/<slug>/<round-slug>/<roundId>/<gameId> */
  gameUrl?: string;
  /**
   * Whether the movetext holds a move. Lichess pairs every round ahead of time with Result "*" and no moves
   * (all 14 games were listed so on 2026-11-23, a day before game 1), so "*" alone does not mean the game is on.
   * Missing (older callers, tests) counts as moved.
   */
  hasMoves?: boolean;
}

/**
 * 'pending': paired on the broadcast, no move yet. 'playing': "*" with at least one move. The calendar
 * (`calendarState().liveNow`) covers the minutes between a game's start and its first move.
 */
export type GameResult = 'white' | 'black' | 'draw' | 'playing' | 'pending';

/** A game with a result in. */
export function isFinished(r: GameResult): boolean {
  return r === 'white' || r === 'black' || r === 'draw';
}

export interface ScoredGame {
  game: number;
  white: PlayerKey;
  black: PlayerKey;
  result: GameResult;
  roundId: string | null;
}

export interface MatchScore {
  points: Record<PlayerKey, number>;
  /** Games found in the broadcast, keyed by game number. */
  games: Map<number, ScoredGame>;
  /** Set once a player reaches 7.5: the match is over after `afterGame`. */
  winner: { player: PlayerKey; afterGame: number } | null;
  /** All fourteen played and level: the tiebreak decides it. */
  tiebreak: boolean;
}

function playerFor(name: string, players: MatchPlayer[]): PlayerKey | null {
  const n = name.toLowerCase();
  const hit = players.find((p) => n.includes(p.pgnMatch));
  return hit ? hit.key : null;
}

function resultOf(tag: string, hasMoves = true): GameResult {
  if (tag === '1-0') return 'white';
  if (tag === '0-1') return 'black';
  if (tag === '1/2-1/2' || tag === '½-½') return 'draw';
  return hasMoves ? 'playing' : 'pending';
}

/** Round id from a Lichess GameURL (the second-last path segment). */
export function roundIdFromGameUrl(url: string | undefined): string | null {
  if (!url) return null;
  const parts = url.split('?')[0].split('/').filter(Boolean);
  return parts.length >= 2 ? parts[parts.length - 2] : null;
}

/**
 * A game's number. 2024's broadcast wrote the Round tag as "1"; the tag comes from the board feed, so 2026's could be
 * "Game 1" or "1.1" instead, and a number read only from a bare "1" would leave the score at 0-0 with no error. So
 * the Round tag's leading number or "Game N", and failing both, the round's slug in the GameURL (".../game-1/...").
 */
export function gameNumberOf(t: Pick<BroadcastGameTags, 'round' | 'gameUrl'>): number | null {
  const fromRound = /^\s*(?:game\s*)?(\d{1,2})(?:\.\d+)?\s*$/i.exec(t.round);
  if (fromRound) return Number(fromRound[1]);
  const fromUrl = /\/game-(\d{1,2})\/[^/]+\/[^/]+\/?$/i.exec((t.gameUrl ?? '').split('?')[0]);
  return fromUrl ? Number(fromUrl[1]) : null;
}

/**
 * The match score from the broadcast's games. A game counts once its result is
 * in; a game in progress counts nothing. Games whose players are not the two
 * match players, or whose Round tag is not a classical game number, are ignored
 * (a tiebreak is a separate broadcast).
 *
 * `players` defaults to 2026's pair; the tests pass 2024's (Ding, Gukesh) and
 * check the real result, 7.5-6.5.
 */
export function scoreMatch(
  tags: BroadcastGameTags[],
  players: MatchPlayer[] = PLAYER_ORDER.map((k) => PLAYERS[k]),
): MatchScore {
  const points = Object.fromEntries(players.map((p) => [p.key, 0])) as Record<PlayerKey, number>;
  const games = new Map<number, ScoredGame>();

  for (const t of tags) {
    const game = gameNumberOf(t);
    if (game === null || game < 1 || game > CLASSICAL_GAMES) continue;
    const white = playerFor(t.white, players);
    const black = playerFor(t.black, players);
    if (!white || !black || white === black) continue;
    games.set(game, { game, white, black, result: resultOf(t.result, t.hasMoves), roundId: roundIdFromGameUrl(t.gameUrl) });
  }

  let winner: MatchScore['winner'] = null;
  const ordered = [...games.values()].sort((a, b) => a.game - b.game);
  for (const g of ordered) {
    if (g.result === 'white') points[g.white] += 1;
    else if (g.result === 'black') points[g.black] += 1;
    else if (g.result === 'draw') { points[g.white] += 0.5; points[g.black] += 0.5; }
    if (!winner && isFinished(g.result)) {
      const leader = players.find((p) => points[p.key] >= POINTS_TO_WIN);
      if (leader) winner = { player: leader.key, afterGame: g.game };
    }
  }

  const finished = ordered.filter((g) => isFinished(g.result)).length;
  const [a, b] = players;
  const tiebreak = !winner && finished === CLASSICAL_GAMES && points[a.key] === points[b.key];

  return { points, games, winner, tiebreak };
}

/** 4.5 -> "4½", 0.5 -> "½", 3 -> "3". */
export function formatPoints(p: number): string {
  const whole = Math.floor(p);
  const half = p - whole >= 0.5;
  if (!half) return String(whole);
  return whole === 0 ? '½' : `${whole}½`;
}

/** Tags of every game in a PGN text (no move parsing: the score needs none). */
export function readBroadcastTags(pgn: string): BroadcastGameTags[] {
  const out: BroadcastGameTags[] = [];
  for (const block of pgn.split(/\r?\n\r?\n(?=\[Event )/)) {
    const tag = (name: string) => new RegExp(`^\\[${name} "([^"]*)"\\]`, 'm').exec(block)?.[1];
    const white = tag('White');
    const black = tag('Black');
    if (!white || !black) continue;
    // The movetext: the block after its last tag line, without comments, move numbers and the result.
    const movetext = block.replace(/^\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').replace(/(1-0|0-1|1\/2-1\/2|\*)/g, ' ');
    const hasMoves = /[a-hNBRQKO]/.test(movetext);
    out.push({ round: tag('Round') ?? '', white, black, result: tag('Result') ?? '*', gameUrl: tag('GameURL'), hasMoves });
  }
  return out;
}

/**
 * The match as it ended: every game's Lichess round and result (the broadcast's PGN, read 2026-12-28). The pages start
 * from it, so the built HTML carries the final score. Until then it said "0 - 0" to every reader without JavaScript.
 */
const FINAL_GAMES: [roundId: string, result: string][] = [
  ['xLgOJ6cb', '1/2-1/2'], ['L3j03TZq', '1/2-1/2'], ['fnmEB1kH', '1/2-1/2'], ['wIwJtPqz', '1/2-1/2'], ['ueVpeXxW', '1-0'],
  ['b0ACq4LF', '0-1'], ['OZYNuhhF', '1/2-1/2'], ['K9grUNXr', '1/2-1/2'], ['gBI5kKDi', '1/2-1/2'], ['NhfhTSep', '1/2-1/2'],
  ['bAU22Apj', '0-1'], ['vRbnvNEi', '0-1'], ['S4C6oJ1k', '1/2-1/2'],
];

export const FINAL_SCORE: MatchScore = (() => {
  const score = scoreMatch(FINAL_GAMES.map(([, result], i) => {
    const white = whiteIn(i + 1)!;
    return { round: String(i + 1), white: PLAYERS[white].name, black: PLAYERS[white === 'gukesh' ? 'sindarov' : 'gukesh'].name, result };
  }));
  for (const g of score.games.values()) g.roundId = FINAL_GAMES[g.game - 1][0];
  return score;
})();
