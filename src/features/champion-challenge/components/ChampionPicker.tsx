import { useEffect, useState } from 'react';
import ReportProblemLink from '@/components/support/ReportProblemLink';
import { chessDataService } from '@/services/ChessDataService';
import { CHAMPION_ROSTER } from '@/features/champions/championRoster';
import type { Player } from '@/types/chess';
import { WorkspaceCard } from '@/components/chess/WorkspaceCard';
import { Button } from '@/components/ui/button';
import { Swords } from 'lucide-react';
import {
  fetchChampions,
  type ChampionSummary, type SessionLength,
} from '../services/ChampionChallengeApi';

interface ChampionPickerProps {
  onSelect: (champion: string, length: SessionLength, player?: Player) => void;
  /**
   * Session length, owned by the page.
   *
   * It used to be this component's own state, rendered as a row above the card
   * grid — which put the row inside the LEFT COLUMN of the page's two-column
   * grid, so the cards began 52px below `How it works` in the right column
   * (owner, 2026-08-07: *"How it works card need to be aligned with the
   * cards"*; measured at 1280, 1440 and 1920, constant).
   *
   * Lifting it lets the page render that row full width, above both columns,
   * so the grid's first row is a card on each side and they align by
   * construction. The alternative was a 52px offset on the right column, which
   * is a number that stops being true the moment the row changes.
   */
  length: SessionLength;
}

/**
 * Lists the champions the server has positions for, with their photo and reign from the bundled roster, as the other
 * champion pages do (prerender plan D3): the cards are in the built HTML, with no request before the first render. The
 * position counts are an API call, since the corpus is never bundled, and fill in when it answers.
 */
export function ChampionPicker({ onSelect, length }: ChampionPickerProps) {
  const [champions, setChampions] = useState<ChampionSummary[] | null>(null);
  const players = CHAMPION_ROSTER;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchChampions()
      .then((data) => {
        if (!cancelled) setChampions(data);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load the challenge list. Please try again.');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // The roster's order is the reign order, so the cards never reshuffle when the counts arrive.
  const ordered: Array<{ champion: string; positionCount: number | null }> = champions
    ? chessDataService
        .orderByReign(champions, (c) => c.champion, players)
        .map((c) => ({ champion: c.champion, positionCount: c.positionCount }))
    : Object.keys(players).map((champion) => ({ champion, positionCount: null }));

  if (ordered.length === 0) {
    return (
      <WorkspaceCard title="Champion challenges">
        <p className="text-sm text-muted-foreground">
          No champion challenges are available yet. Check back soon.
        </p>
      </WorkspaceCard>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ordered.map(({ champion, positionCount }) => {
          const info = players[champion];
          return (
            <WorkspaceCard
              key={champion}
              className="group h-32 overflow-hidden transition-colors hover:bg-accent/20 focus-within:ring-2 focus-within:ring-ring"
            >
              <div className="-m-2.5 flex h-32">
                {info && (
                  /* The portraits are round, uniform studio discs since #68,
                     so the panel shows the whole disc instead of cropping a
                     photo to the box. */
                  <span className="flex w-28 shrink-0 items-center justify-center border-r border-border">
                    <img
                      src={`/${info.imagePath}`}
                      alt={info.fullName}
                      className="h-24 w-24 rounded-full transition-transform duration-200 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      width={96}
                      height={96}
                      loading="lazy"
                    />
                  </span>
                )}
                {!info && (
                  <div className="flex w-28 shrink-0 items-center justify-center border-r border-border bg-muted text-2xl font-semibold text-muted-foreground" aria-hidden>
                    {champion.charAt(0)}
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col p-3">
                  <h2 className="truncate text-base font-semibold text-foreground">
                    {info?.fullName ?? champion}
                  </h2>
                  {info && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {info.championshipYears.replace('World Champion ', '')}
                    </p>
                  )}
                  {/* Reserve the line's height before the count arrives so
                      the card does not grow and shift the grid underneath. */}
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <span className={`inline-flex min-h-6 items-center rounded-full border border-border bg-background/40 px-2 text-xs text-muted-foreground ${positionCount === null ? 'invisible' : ''}`}>
                      {positionCount !== null && `${positionCount} positions`}
                    </span>
                    <Button
                      size="sm"
                      className="shrink-0 px-3"
                      aria-label={`Take the ${info?.fullName ?? champion} challenge`}
                      onClick={() => onSelect(champion, length, info)}
                    >
                      Challenge
                      <Swords className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </div>
                </div>
              </div>
            </WorkspaceCard>
          );
        })}
      </div>
      {/* Under the cards, which keep their place: the error used to replace them, and the page jumped under the reader
          (2027-01-01). A session opened anyway says for itself what went wrong. */}
      {error && (
        <WorkspaceCard title="Champion challenges" className="mt-4">
          <p className="text-sm text-destructive" role="alert">{error}</p>
          <ReportProblemLink surface="load_error" className="mt-2 inline-flex min-h-11 items-center text-sm text-link underline-offset-4 hover:underline" />
        </WorkspaceCard>
      )}
    </div>
  );
}
