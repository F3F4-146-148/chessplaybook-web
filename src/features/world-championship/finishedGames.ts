/**
 * Which match games have ended, for the pages that know only the calendar (the nav, the homepage strip, /live-events).
 *
 * The calendar called a game live for seven hours from its start, so the nav said "Live now" for hours after game 8
 * was drawn (2026-12-03). The game pages had the result all along (they read the broadcast PGN). This asks Lichess's
 * round list, a small JSON whose rounds carry `finished`, and records the finished games with `markGamesOver`, which
 * `calendarState` reads.
 *
 * Callers ask only while `calendarState().liveNow` is true, so nothing is requested outside a game's window. The
 * service caches the answer for five minutes and its module is loaded on first use, so it stays out of the first bundle.
 */

import { LICHESS_TOURNAMENT_ID, gameNumberFromRoundName, markGamesOver } from './match';

let inflight: Promise<boolean> | null = null;

/** Resolves true when a game newly turned finished (the caller then works its state out again). */
export function refreshFinishedGames(): Promise<boolean> {
  const tournamentId = LICHESS_TOURNAMENT_ID;
  if (!tournamentId) return Promise.resolve(false);
  inflight ??= import('@/services/LichessTournamentService')
    .then(({ lichessTournamentService }) => lichessTournamentService.fetchTournamentInfo(tournamentId))
    .then((info) => {
      const finished: number[] = [];
      for (const r of info?.rounds ?? []) {
        const n = gameNumberFromRoundName(r.name);
        if (n && r.finished) finished.push(n);
      }
      return markGamesOver(finished);
    })
    .catch(() => false)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** While the calendar says a game is live, ask whether it has ended, and run `recheck` if it has. */
export function endLiveWithResult(liveNow: boolean, recheck: () => void): void {
  if (!liveNow) return;
  void refreshFinishedGames().then((changed) => {
    if (changed) recheck();
  });
}
