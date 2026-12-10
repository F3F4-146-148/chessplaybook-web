/**
 * One game of a tournament's Lichess broadcast, opened over the tournament's hub at `?game=<round>.<game>` (one page
 * per collection, plan B2, 2026-12-10). It was its own page, /live-game/<round>/<game>, now a 404.
 *
 * The poll and the board are `LiveRoundGame`, shared with the World Championship games: it polls the round's PGN every
 * 3 seconds until the game has a result, and renders `GameViewerWorkspace` with live clocks. A NEW MOVE MOVES THE
 * BOARD ONLY IF THE READER WAS AT THE LATEST ONE (D31).
 *
 * The Game card lists every game of the event (2026-12-02); picking one changes the game in place (the address is
 * replaced). "Back to the round" closes the layer: back to the round it was opened from, else the hub.
 */
import { Button } from '@/components/ui/button';
import { LiveRoundGame } from '@/components/live-broadcast/LiveRoundGame';
import { useEventGames } from '@/components/live-broadcast/useEventGames';
import { GameLayerFrame } from '@/features/game-layer/GameLayerFrame';
import { logGA4Event } from '@/services/analytics';
import { gameKeyOf } from './tournamentLayerKeys';

export interface TournamentGameLayerProps {
  roundId: string;
  gameId: string;
  /** The address of another game on the same hub, for the Game card's list. */
  hrefFor: (roundId: string, gameId: string) => string;
  /** Router state the list's links carry, so closing still knows how the layer was opened. */
  linkState: unknown;
  onClose: () => void;
}

export function TournamentGameLayer({ roundId, gameId, hrefFor, linkState, onClose }: TournamentGameLayerProps) {
  const eventGames = useEventGames(roundId, { hrefFor, state: linkState });
  const back = { label: 'Back to the round', onClick: onClose };

  return (
    <GameLayerFrame label="Live game" onClose={onClose}>
      <LiveRoundGame
        key={`${roundId}/${gameId}`}
        roundId={roundId}
        pick={games => games.find(g => gameKeyOf(g) === gameId)}
        goTo={[{ label: 'Back to the round', onClick: onClose, direction: 'back' }]}
        waiting={
          <div className="flex h-full items-center justify-center p-4">
            <div className="space-y-4 text-center">
              <div className="text-xl text-destructive">Game not found in current round</div>
              <Button variant="outline" onClick={onClose}>Back to the round</Button>
            </div>
          </div>
        }
        back={back}
        picker={() => eventGames ? {
          options: eventGames,
          current: `${roundId}/${gameId}`,
          onPick: () => logGA4Event({ name: 'viewer_game_picked', params: { surface: 'live_game' } }),
        } : undefined}
      />
    </GameLayerFrame>
  );
}
