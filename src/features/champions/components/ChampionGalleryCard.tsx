import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, History, List, Trophy } from 'lucide-react';
import { CHAMPION_PAGES } from '@/features/champions/championPages';
import { Button } from '@/components/ui/button';
import { flagAlt } from '@/features/champions/flagAlt';
import type { Champion } from '@/features/champions/championGallery';

const countryCodes: Record<string, string> = {
  sindarov: 'uz', gukesh: 'in', ding: 'cn', carlsen: 'no', anand: 'in', kramnik: 'ru',
  kasparov: 'ru', karpov: 'ru', fischer: 'us', spassky: 'ru', petrosian: 'am',
  tal: 'lv', smyslov: 'ru', botvinnik: 'ru', euwe: 'nl', alekhine: 'ru',
  capablanca: 'cu', lasker: 'de', steinitz: 'at',
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts.at(-1)?.[0] ?? ''}`.toUpperCase();
}

export function ChampionGalleryCard({ champion }: { champion: Champion }) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [flagFailed, setFlagFailed] = useState(false);
  const slug = champion.name.toLowerCase();
  const gamesPath = `/champions/${slug}/games`;
  // A champion with a page of their own (#654): the portrait and the name open it, and a line says what is there.
  const pagePath = CHAMPION_PAGES[slug];
  const countryCode = countryCodes[slug] ?? 'un';
  const reign = champion.championshipYears.replace('World Champion ', '');
  const resolvedPortraitSrc = `/${champion.imagePath}`;

  return (
    <article className="surface-card group grid h-full min-h-[13rem] grid-cols-[8rem_minmax(0,1fr)] overflow-hidden rounded-lg sm:flex sm:min-h-0 sm:flex-col">
      <Link
        to={pagePath ?? gamesPath}
        aria-label={pagePath ? `${champion.fullName}: his story, games and puzzles` : `View all games by ${champion.fullName}`}
        className="relative min-h-full w-32 shrink-0 overflow-hidden bg-well focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:aspect-[4/3] sm:min-h-0 sm:w-full"
      >
        {portraitFailed ? (
          <span className="flex h-full w-full items-center justify-center text-2xl font-semibold text-muted-foreground" aria-hidden="true">
            {initials(champion.fullName)}
          </span>
        ) : (
          /* A round studio disc since #68: shown whole and centred, so the
             blurred copy that used to fill the bars beside a tall photo went. */
          <span className="absolute inset-0 flex items-center justify-center">
            <img
              src={resolvedPortraitSrc}
              alt={champion.fullName}
              className="aspect-square h-[86%] max-w-[86%] rounded-full object-contain transition-transform duration-200 motion-reduce:transition-none sm:group-hover:scale-[1.03]"
              width={512}
              height={512}
              loading="lazy"
              onError={() => setPortraitFailed(true)}
            />
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-3">
        {/* <h3>: the cards sit under the page's "The champions" <h2> (the /champions/list merge, 2026-12-09). */}
        <h3 className="flex min-w-0 items-center gap-2 text-base font-semibold leading-tight text-foreground sm:text-lg">
          {pagePath
            ? <Link to={pagePath} className="min-w-0 hover:text-link focus-visible:text-link">{champion.fullName}</Link>
            : <span className="min-w-0">{champion.fullName}</span>}
          {!flagFailed && (
            <img
              src={`https://flagcdn.com/w40/${countryCode}.png`}
              alt={flagAlt(countryCode)}
              aria-hidden="true"
              width={24}
              height={16}
              loading="lazy"
              className="h-4 w-6 shrink-0 rounded-sm border border-foreground/15 object-cover shadow-sm"
              onError={() => setFlagFailed(true)}
            />
          )}
        </h3>
        <div className="mt-1 flex items-start gap-1.5 text-xs text-link">
          <History className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="font-medium leading-4">{reign}</span>
        </div>
        {pagePath && (
          <Link to={pagePath} className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
            His story, games and puzzles <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        <p className="mt-2 line-clamp-3 min-h-[3.75rem] text-sm leading-5 text-muted-foreground">
          {champion.biography}
        </p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          {/* Best 100 is outlined like All Games on every card (owner, 2026-12-09): the gold one took the eye from
              the link to a champion's own page. */}
          <Button asChild variant="outline" size="sm" className="min-h-10 w-full border-border bg-transparent hover:bg-accent/40">
            <Link to={`/champions/${slug}/best-games`} aria-label={`View the Best 100 games by ${champion.fullName}`}>
              <Trophy className="h-4 w-4" aria-hidden="true" />
              Best 100
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="min-h-10 w-full border-border bg-transparent hover:bg-accent/40">
            <Link to={gamesPath} aria-label={`View all games by ${champion.fullName}`}>
              <List className="h-4 w-4" aria-hidden="true" />
              All Games
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
