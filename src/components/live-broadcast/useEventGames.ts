/**
 * Every game of the broadcast event a round belongs to, for the live game page's Game card (owner, 2026-12-02: "the
 * user should be able to select any game of the event and they should be taken to that live game page").
 *
 * Three requests, once per round: the round (it names its tournament), the tournament (its rounds, in order, with
 * their names) and the tournament's PGN (every game of every round in one file; each game's BroadcastURL names its
 * round). Read again every minute while a game of the event is in progress, so a result appears in the list. A
 * failure leaves the headline as plain text: the page works without the list.
 */

import { useEffect, useState } from 'react';
import { lichessBroadcastService } from '@/services/LichessBroadcastService';
import type { LiveGame } from '@/types/LiveBroadcast';
import type { GamePickerOption } from '@/components/game-viewer/GamePicker';

const REFRESH_MS = 60_000;

/** "Sindarov, Javokhir" reads "Sindarov" in a list of pairings. */
function surname(name: string): string {
  return name.split(',')[0].trim() || name;
}

function detailOf(game: LiveGame): string {
  if (game.result === '1/2-1/2') return '½-½';
  if (game.result === '1-0' || game.result === '0-1') return game.result;
  return game.moveCount > 0 ? 'Live' : '';
}

/**
 * Where an option leads: a game opened over its tournament's hub (one page per collection, plan B2, 2026-12-10), so
 * the address is replaced, never pushed, and `state` keeps how the layer was opened.
 */
export interface EventGameLink {
  hrefFor: (roundId: string, gameId: string) => string;
  state?: unknown;
}

/** The list's options, grouped by round in the tournament's order; a game whose round is unknown is left out. */
export function eventGameOptions(
  games: LiveGame[],
  rounds: { id: string; name: string }[],
  link: EventGameLink,
): GamePickerOption[] {
  return rounds.flatMap(round => games
    .filter(g => g.roundId === round.id)
    .map(g => ({
      key: `${round.id}/${g.lichessGameId ?? g.id}`,
      label: `${surname(g.white.name)} - ${surname(g.black.name)}`,
      detail: detailOf(g),
      to: link.hrefFor(round.id, g.lichessGameId ?? g.id),
      state: link.state,
      replace: true,
      group: round.name,
    })));
}

export function useEventGames(roundId: string | undefined, link: EventGameLink): GamePickerOption[] | null {
  const [options, setOptions] = useState<GamePickerOption[] | null>(null);

  useEffect(() => {
    if (!roundId) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const load = async () => {
      try {
        const { tourId, rounds } = await lichessBroadcastService.fetchRoundTour(roundId);
        const games = lichessBroadcastService.parsePGNText(await lichessBroadcastService.fetchTournamentPGN(tourId));
        if (stopped) return;
        const next = eventGameOptions(games, rounds, link);
        setOptions(next.length > 1 ? next : null);
        if (games.some(g => g.isOngoing && g.moveCount > 0)) timer = setTimeout(load, REFRESH_MS);
      } catch (err) {
        if (import.meta.env.DEV) console.error('[useEventGames]', err);
      }
    };

    load();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
    // `link` builds addresses on the same hub: not a reason to fetch again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundId]);

  return options;
}
