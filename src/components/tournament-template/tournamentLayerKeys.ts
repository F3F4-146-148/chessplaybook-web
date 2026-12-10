/**
 * The keys a tournament hub reads from its address (one page per collection, plan B2, 2026-12-10). Kept apart from
 * the layers, which load only when opened, so the hub reads its address without loading them.
 *   ?round=<slug>             a round, opened over the hub
 *   ?game=<roundId>.<gameId>  a game of the broadcast (Lichess ids), opened over the hub
 */

/** A Lichess round id and game id, letters and digits (8 each today). */
export function parseTournamentGame(raw: string | null): { roundId: string; gameId: string } | null {
  const m = raw ? /^([A-Za-z0-9]{4,16})\.([A-Za-z0-9]{4,16})$/.exec(raw) : null;
  return m ? { roundId: m[1], gameId: m[2] } : null;
}

export function tournamentGameKey(roundId: string, gameId: string): string {
  return `${roundId}.${gameId}`;
}

/** A game's key on the hub: Lichess's own id (every broadcast game carries a GameURL); its parsed id otherwise. */
export function gameKeyOf(game: { id: string; lichessGameId?: string }): string {
  return game.lichessGameId ?? game.id;
}
