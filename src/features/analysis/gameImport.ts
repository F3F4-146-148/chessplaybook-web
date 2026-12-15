/**
 * BRINGING A GAME IN: a pasted PGN, a Chess.com or Lichess game link, or a .pgn file (#761, 2026-12-08).
 *
 * Moved out of `Analysis.tsx` unchanged, so /analysis and /game-review read a game the same way. One change:
 * a Chess.com link copied from its analysis page (`chess.com/analysis/game/live/<id>`) is read too; /analysis
 * refused it, and /game-review tells people to paste Chess.com links.
 */
import { Chess } from 'chess.js';
import env from '@/config/env';
/** What a game's headers say about it; the PGN's own tags fill whatever is not passed. */
export interface GameMetadata {
  event?: string;
  date?: string;
  round?: string;
  white?: string;
  black?: string;
  result?: string;
  eco?: string;
  opening?: string;
  /** #901: the players' ratings, when the PGN gives them (digits only). */
  whiteElo?: string;
  blackElo?: string;
  /** #900: the PGN's TimeControl ("600+5"), for the game rating's time class. */
  timeControl?: string;
}

/** Extract metadata from PGN headers */
export function extractMetadataFromPgn(pgn: string): GameMetadata {
  const get = (tag: string) => {
    const match = pgn.match(new RegExp(`\\[${tag}\\s+"([^"]*)"\\]`));
    // "?" is PGN for "not known".
    const value = match?.[1];
    return value && value !== '?' ? value : undefined;
  };
  return {
    event: get('Event'),
    date: get('Date'),
    round: get('Round'),
    white: get('White'),
    black: get('Black'),
    result: get('Result'),
    eco: get('ECO'),
    opening: get('Opening'),
    whiteElo: /^\d{1,4}$/.test(get('WhiteElo') ?? '') ? get('WhiteElo') : undefined,
    blackElo: /^\d{1,4}$/.test(get('BlackElo') ?? '') ? get('BlackElo') : undefined,
    timeControl: get('TimeControl'),
  };
}

/** Validate PGN by trying to parse it */
export function validatePgn(pgn: string): { valid: boolean; error?: string } {
  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    if (chess.history().length === 0) {
      return { valid: false, error: 'PGN contains no moves' };
    }
    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: err.message || 'Invalid PGN format' };
  }
}

/** Extract first game from multi-game PGN */
export function extractFirstGame(pgn: string): string {
  // A new game starts with [Event after a result line (1-0, 0-1, 1/2-1/2, *)
  const lines = pgn.split('\n');
  const result: string[] = [];
  let foundMoves = false;
  let foundResult = false;

  for (const line of lines) {
    if (foundResult && line.trim().startsWith('[Event')) break;
    result.push(line);
    if (!foundMoves && line.trim() && !line.trim().startsWith('[')) foundMoves = true;
    if (foundMoves && /\b(1-0|0-1|1\/2-1\/2|\*)\s*$/.test(line.trim())) foundResult = true;
  }

  return result.join('\n').trim();
}

/** Detect if input is a Lichess game URL (not a PGN that mentions lichess) */
export function parseLichessUrl(input: string): string | null {
  const trimmed = input.trim();
  // Only match if the input looks like a URL (starts with http or lichess.org), not a PGN
  if (trimmed.startsWith('[') || trimmed.startsWith('1.')) return null;
  const match = trimmed.match(/lichess\.org\/(?:game\/export\/)?([a-zA-Z0-9]{8,12})(?:\/.*)?$/);
  return match ? match[1] : null;
}

/** Detect if input is a Chess.com game URL (not a PGN that contains a chess.com link) */
export function parseChessComUrl(input: string): { id: string; type: 'live' | 'daily' } | null {
  const trimmed = input.trim();
  // Only match if the input looks like a URL, not a PGN with a [Link] header
  if (trimmed.startsWith('[') || trimmed.startsWith('1.')) return null;
  const match = trimmed.match(/chess\.com\/(?:analysis\/)?game\/(live|daily)\/(\d+)/);
  return match ? { id: match[2], type: match[1] as 'live' | 'daily' } : null;
}

/** Fetch PGN from a Lichess game URL */
export async function fetchLichessPgn(gameId: string): Promise<string> {
  const response = await fetch(`https://lichess.org/game/export/${gameId}`, {
    headers: { 'Accept': 'application/x-chess-pgn' },
  });
  if (!response.ok) throw new Error(`Lichess game not found (${response.status})`);
  const pgn = await response.text();
  // A game still being played has the result "*": never analysed (fair play; the extension review, 2026-12-14).
  if (/\[Result "\*"\]/.test(pgn)) throw new Error('This game is still being played. Open it again once it has finished.');
  return pgn;
}

/**
 * Fetch PGN for a Chess.com game, via our own backend.
 *
 * Not called directly from the browser, and it cannot be: Chess.com's public
 * API has no per-game endpoint (`/pub/game/{type}/{id}` answers 404), and the
 * `www.chess.com/callback/...` route that does return the game sends no CORS
 * headers, so the browser discards the response. Both failures surfaced to the
 * visitor as "Failed to fetch". The backend fetches it server-side instead.
 *
 * Lichess is still fetched directly — it serves the export with
 * `access-control-allow-origin: *`, so proxying it would add a hop for nothing.
 */
export async function fetchChessComPgn(gameId: string, type: 'live' | 'daily'): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}/api/import/chesscom/${type}/${gameId}`);
  } catch {
    throw new Error('Could not reach the import service. Try pasting the PGN directly.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || 'Chess.com game not found. Try copying the PGN directly from Chess.com and pasting it here.');
  }
  const data = await response.json();
  if (!data?.pgn) {
    throw new Error('That Chess.com game has no PGN available.');
  }
  return data.pgn;
}

