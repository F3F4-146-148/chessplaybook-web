/**
 * The PGN of a game played on the site, built in the browser (#416): Copy and Download during a game
 * against the computer, before the server has the game. Once a game is stored the server's PGN is used
 * (`GET /api/online-games/:id`). The two builders must agree: `gamePgn.test.ts` runs the server's
 * (`backend/src/services/PgnService.ts`) beside this one on the same games and requires the same text.
 */

export type GameMode = 'online' | 'master' | 'stockfish' | 'champion';

export interface GamePgnParams {
  /** `rating` null: no Elo tag for that player (#440). */
  white: { username: string; rating: number | null };
  black: { username: string; rating: number | null };
  /** '1-0' | '0-1' | '1/2-1/2', or '*' for a game still being played. */
  result: string;
  endReason: string;
  sanMoves: string[];
  /** Seconds; 0 with no increment is a game with no clock (TimeControl `-`). */
  timeControlInitial: number;
  timeControlIncrement: number;
  playedAt: Date;
  mode?: GameMode;
  startFen?: string | null;
  /** #428 D5: a guided game against the Master (the server's builder says the same). */
  guided?: boolean;
}

const EVENT: Record<GameMode, string> = {
  online: 'Chess Playbook Online',
  master: 'Chess Playbook vs the Master',
  stockfish: 'Chess Playbook vs Stockfish',
  champion: 'Chess Playbook vs a champion bot',
};

/** #428 D5: a guided game's Event (backend PgnService GUIDED_EVENT). */
export const GUIDED_EVENT = 'Chess Playbook guided game vs the Master';

const TERMINATION: Record<string, string> = { timeout: 'Time forfeit', abandonment: 'Abandoned' };

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const escapeTag = (v: string) => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

function pgnDate(d: Date): string {
  return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`;
}

function moveCounter(fen: string | null | undefined): { blackFirst: boolean; fullmove: number } {
  const fields = (fen ?? '').trim().split(/\s+/);
  const fullmove = Number.parseInt(fields[5] ?? '', 10);
  return { blackFirst: fields[1] === 'b', fullmove: Number.isFinite(fullmove) && fullmove > 0 ? fullmove : 1 };
}

export function buildGamePgn(params: GamePgnParams): string {
  const { white, black, result, endReason, sanMoves, timeControlInitial, timeControlIncrement, playedAt } = params;
  const mode = params.mode ?? 'online';
  const startFen = params.startFen && params.startFen.trim() !== INITIAL_FEN ? params.startFen.trim() : null;
  const tc = timeControlInitial <= 0 && timeControlIncrement <= 0
    ? '-'
    : timeControlIncrement > 0 ? `${timeControlInitial}+${timeControlIncrement}` : `${timeControlInitial}`;
  const finished = result !== '*';

  const headers = [
    `[Event "${params.guided && mode === 'master' ? GUIDED_EVENT : EVENT[mode]}"]`,
    `[Site "chessplaybook.com"]`,
    `[Date "${pgnDate(playedAt)}"]`,
    `[Round "-"]`,
    `[White "${escapeTag(white.username)}"]`,
    `[Black "${escapeTag(black.username)}"]`,
    `[Result "${result}"]`,
    ...(white.rating === null ? [] : [`[WhiteElo "${white.rating}"]`]),
    ...(black.rating === null ? [] : [`[BlackElo "${black.rating}"]`]),
    `[TimeControl "${tc}"]`,
    // A game still being played has no Termination yet (the PGN standard's "unterminated").
    ...(finished ? [`[Termination "${TERMINATION[endReason] ?? 'Normal'}"]`] : []),
    ...(startFen ? [`[SetUp "1"]`, `[FEN "${escapeTag(startFen)}"]`] : []),
  ].join('\n');

  const { blackFirst, fullmove } = moveCounter(startFen);
  const tokens: string[] = [];
  sanMoves.forEach((san, i) => {
    const ply = i + (blackFirst ? 1 : 0);
    const number = fullmove + Math.floor(ply / 2);
    if (ply % 2 === 0) tokens.push(`${number}.`);
    else if (i === 0) tokens.push(`${number}...`);
    tokens.push(san);
  });
  tokens.push(result);
  return `${headers}\n\n${tokens.join(' ')}`;
}

/**
 * The day a PGN's game was played, from its Date tag ("2026.12.02"; "??" parts or no tag give `fallback`), for the
 * file name of a game not played here (a broadcast, a champion's, an imported one).
 */
export function pgnTagDate(pgn: string, fallback: Date = new Date()): Date {
  const m = /\[(?:UTC)?Date\s+"(\d{4})\.(\d{2})\.(\d{2})"\]/.exec(pgn);
  if (!m) return fallback;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) ? fallback : d;
}

const fileSlug = (s: string, max = 30) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, max).replace(/^-+|-+$/g, '') || 'player';

/** A file name for a downloaded game: `chessplaybook-2026-11-25-white-vs-black.pgn`, letters and digits only. */
export function gamePgnFileName(white: string, black: string, playedAt: Date): string {
  const day = playedAt.toISOString().slice(0, 10);
  return `chessplaybook-${day}-${fileSlug(white)}-vs-${fileSlug(black)}.pgn`;
}

/**
 * A broadcast game's file name, by event and round, never by date: Lichess's Date tags can be the day the round
 * was set up (the 2026 match's game 7, played 1 Dec, reads 2026.11.11).
 * `chessplaybook-fide-world-chess-championship-match-round-7-sindarov-javokhir-vs-gukesh-d.pgn`.
 */
export function broadcastPgnFileName(event: string, round: string, white: string, black: string): string {
  const r = round && round !== '?' ? `-round-${fileSlug(round.replace(/\.1$/, ''))}` : '';
  return `chessplaybook-${fileSlug(event, 40)}${r}-${fileSlug(white)}-vs-${fileSlug(black)}.pgn`;
}
