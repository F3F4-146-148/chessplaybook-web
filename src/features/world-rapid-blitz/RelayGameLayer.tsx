/**
 * One game of the World Rapid and Blitz, opened over the hub at `#game=<roundId>.<gameId>` (growth W3, owner
 * 2026-12-14), the same layer as the other hubs' games. The board and the poll are `LiveRoundGame` in its single-game
 * mode: this game's PGN alone every 3 seconds (3 KB, where the whole round of a big open section is 460 KB), until the
 * game has a result. A new move moves the board only if the reader was at the latest one (D31).
 *
 * No Game card picker of every game of the event: the event has thousands, and its list is the hub itself.
 */
import { Button } from '@/components/ui/button';
import { LiveRoundGame } from '@/components/live-broadcast/LiveRoundGame';
import type { LiveGame } from '@/types/LiveBroadcast';
import { GameLayerFrame } from '@/features/game-layer/GameLayerFrame';
import { displayName } from './relay';

export interface RelayGameLayerProps {
  roundId: string;
  gameId: string;
  /** Open a finished game on its review (the button under its small board). */
  review?: boolean;
  onClose: () => void;
}

/** The event by the broadcast's own name, with its year ("Tata Steel Chess India Rapid 2026 | Open"): the PGN's Event tag is only the
    round and the players. The card cuts a long name, so the year opens the second line: last year's games stand on this year's page (owner, 2027-01-02). */
export function gameInfo(game: LiveGame): { headline: string; lines: string[] } {
  const name = /\[BroadcastName "([^"]+)"\]/.exec(game.pgn)?.[1].split('|').map((s) => s.trim()).filter(Boolean).join(', ');
  const year = /\b20\d\d\b/.exec(name ?? '')?.[0];
  return {
    headline: name ?? game.event,
    lines: [
      game.round && game.round !== '?' ? `${year ? `${year} \u00b7 ` : ''}Round ${game.round}` : '',
      [game.eco, game.opening !== 'Unknown Opening' ? game.opening : ''].filter(Boolean).join(' \u00b7 '),
    ],
  };
}

export function RelayGameLayer({ roundId, gameId, review, onClose }: RelayGameLayerProps) {
  return (
    <GameLayerFrame label="Game" onClose={onClose}>
      <LiveRoundGame
        key={`${roundId}/${gameId}`}
        roundId={roundId}
        gameId={gameId}
        startReview={review}
        pick={(games) => games[0]}
        info={gameInfo}
        player={(name) => ({ name: displayName(name) })}
        goTo={[{ label: 'Back to the boards', onClick: onClose, direction: 'back' }]}
        waiting={
          <div className="flex h-full items-center justify-center p-4">
            <div className="space-y-4 text-center">
              <div className="text-xl text-muted-foreground">This game has not started yet.</div>
              <Button variant="outline" onClick={onClose}>Back to the boards</Button>
            </div>
          </div>
        }
        back={{ label: 'Back to the boards', onClick: onClose }}
      />
    </GameLayerFrame>
  );
}
