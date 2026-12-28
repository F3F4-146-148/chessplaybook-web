/**
 * Tournament Hub Component
 *
 * Generic tournament hub page that displays all game days
 * Works for any tournament format (Swiss, Elimination, Round Robin)
 */

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TournamentHeader } from './TournamentHeader';
import { GameDayCard } from './GameDayCard';
import type { TournamentConfig } from '@/types/Tournament';
import { computeGameDayStatus, getFormatDisplayName } from '@/types/Tournament';
import { format } from 'date-fns';
import { Suspense, lazy, useCallback, type ReactNode } from 'react';
import { useHubLayerEvent, useLayerAddress } from '@/features/game-layer/useLayerAddress';
import { lazyRetry } from '@/app/prerenderable';
import { parseTournamentGame, tournamentGameKey } from './tournamentLayerKeys';

/* One page per collection (plan B2, 2026-12-10): a round opens over the hub at ?round=<slug>, and a game at
   ?game=<round>.<game> (from a round, ?round=<slug>&game=..., so closing the game shows the round again). The
   round's games, the board and the poll load when first opened; the hub, built into its HTML, carries none. */
const TournamentRoundLayer = lazy(() => lazyRetry(() => import('./TournamentRoundLayer').then((m) => ({ default: m.TournamentRoundLayer }))));
const TournamentGameLayer = lazy(() => lazyRetry(() => import('./TournamentGameLayer').then((m) => ({ default: m.TournamentGameLayer }))));

interface TournamentHubProps {
  config: TournamentConfig;
  /** Under the header, before the rounds: who won. */
  children?: ReactNode;
}

export function TournamentHub({ config, children }: TournamentHubProps) {
  const layer = useLayerAddress();
  const { open, close, hrefWith } = layer;
  const roundSlug = layer.params.get('round');
  const round = roundSlug && config.gameDays.some((d) => d.slug === roundSlug) ? roundSlug : null;
  const game = parseTournamentGame(layer.params.get('game'));
  const openGame = useCallback((roundId: string, gameId: string) => open({ game: tournamentGameKey(roundId, gameId) }), [open]);
  const closeRound = useCallback(() => close(['round']), [close]);
  const closeGame = useCallback(() => close(['game']), [close]);
  const gameHref = useCallback((roundId: string, gameId: string) => hrefWith({ game: tournamentGameKey(roundId, gameId) }), [hrefWith]);
  useHubLayerEvent(config.id, 'round', round);
  useHubLayerEvent(config.id, 'game', game ? tournamentGameKey(game.roundId, game.gameId) : null);

  // Compute statuses for all game days
  const gameDaysWithStatus = config.gameDays.map(gameDay => ({
    gameDay,
    status: computeGameDayStatus(gameDay),
  }));

  // Find the next upcoming game day (earliest start time among upcoming games)
  const upcomingGameDays = gameDaysWithStatus.filter(({ status }) => status === 'upcoming');
  const nextGameDay = upcomingGameDays.length > 0
    ? upcomingGameDays.reduce((earliest, current) =>
        current.gameDay.startTime < earliest.gameDay.startTime ? current : earliest
      ).gameDay
    : null;

  return (
    <div className="bg-background flex flex-col">

      <div className="flex-grow container mx-auto px-4 py-8">
        {/* Tournament Header */}
        <TournamentHeader config={config} />

        {children}

        {/* Format Badge */}
        <div className="mb-6">
          <Badge variant="outline" className="text-sm">
            {getFormatDisplayName(config.format, config.totalRounds)}
          </Badge>
        </div>

        {/* Game Days Grid */}
        <h2 className="text-xl font-semibold mb-3">The rounds</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {gameDaysWithStatus.map(({ gameDay, status }) => {
            // Mark the next upcoming game as 'upcoming-next'
            const effectiveStatus = status === 'upcoming' && nextGameDay?.slug === gameDay.slug
              ? 'upcoming-next'
              : status;

            return (
              <GameDayCard
                key={gameDay.slug}
                to={`/${config.id}#round=${gameDay.slug}`}
                state={layer.openState}
                gameDay={gameDay}
                status={effectiveStatus}
              />
            );
          })}
        </div>

        {/* Tournament Information Card */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle as="h2">Tournament Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Format:</span>
              <span className="capitalize">{config.format.replace('-', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Rounds:</span>
              <span>{config.totalRounds}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location:</span>
              <span>{config.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Dates:</span>
              <span>
                {format(config.startDate, 'MMM d')} - {format(config.endDate, 'MMM d, yyyy')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Timezone:</span>
              <span>{config.timezone}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Suspense fallback={null}>
        {game ? (
          <TournamentGameLayer roundId={game.roundId} gameId={game.gameId} hrefFor={gameHref} linkState={layer.state} onClose={closeGame} />
        ) : round ? (
          <TournamentRoundLayer config={config} slug={round} onOpenGame={openGame} onClose={closeRound} />
        ) : null}
      </Suspense>
    </div>
  );
}
