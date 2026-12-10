/**
 * A round of a tournament, opened over its hub at `?round=<slug>` (one page per collection, plan B2, 2026-12-10). It
 * was its own page, /<tournament>/<slug>, now a 404. The round's games open over the same hub (`?game=`), so closing
 * a game comes back to the round.
 */
import { GameLayerFrame } from '@/features/game-layer/GameLayerFrame';
import type { TournamentConfig } from '@/types/Tournament';
import { TournamentGameDay } from './TournamentGameDay';

export interface TournamentRoundLayerProps {
  config: TournamentConfig;
  slug: string;
  onOpenGame: (lichessRoundId: string, gameId: string) => void;
  onClose: () => void;
}

export function TournamentRoundLayer({ config, slug, onOpenGame, onClose }: TournamentRoundLayerProps) {
  const day = config.gameDays.find((d) => d.slug === slug);
  return (
    <GameLayerFrame label={day ? `${day.displayName}, ${config.shortName}` : config.shortName} onClose={onClose}>
      <TournamentGameDay config={config} slug={slug} onOpenGame={onOpenGame} onBack={onClose} />
    </GameLayerFrame>
  );
}
