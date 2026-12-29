import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { flagAlt } from '@/features/champions/flagAlt';
import { accuracyOf, fmt } from '@/features/champions/components/ChampionAccuracy';

export interface ChampionListEntry {
  name: string;
  fullName: string;
  championshipYears: string;
  biography: string;
  countryName: string;
  countryCode?: string;
}

const reign = (years: string) => years.replace('World Champion ', '');

/** Scroll in place to the accuracy table: a hash change is a route change, and the site scrolls to the top on those. */
function toAccuracy(e: MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  document.getElementById('accuracy')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function ChampionChronologyRow({ champion, championNumber }: { champion: ChampionListEntry; championNumber: number }) {
  const [flagFailed, setFlagFailed] = useState(false);
  const gamesPath = `/champions/${champion.name.toLowerCase()}/games`;
  const peak = accuracyOf(champion.name.toLowerCase());

  return (
    <tr className="grid grid-cols-[2rem_minmax(0,1fr)_auto] grid-rows-[auto_auto_auto_auto] items-center gap-x-2 border-b border-border/60 px-2 py-3 last:border-b-0 hover:bg-accent/30 focus-within:bg-accent/30 sm:table-row sm:px-0 sm:py-0">
      <td className="row-span-4 self-start pt-0.5 font-mono text-xs font-medium text-link sm:w-12 sm:px-3 sm:py-4 sm:align-top">{championNumber}</td>
      <td className="col-start-2 row-start-1 min-w-0 sm:px-3 sm:py-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 text-sm font-semibold leading-5 text-foreground sm:text-base">{champion.fullName}</span>
          {!flagFailed && champion.countryCode && (
            <img
              src={`https://flagcdn.com/w40/${champion.countryCode}.png`}
              alt={flagAlt(champion.countryCode)}
              aria-hidden="true"
              className="h-4 w-6 shrink-0 rounded-sm border border-foreground/15 object-cover shadow-sm"
              onError={() => setFlagFailed(true)}
            />
          )}
        </div>
      </td>
      <td className="col-start-2 row-start-2 text-xs leading-4 text-muted-foreground sm:px-3 sm:py-4 sm:text-sm">{champion.countryName}</td>
      <td className="col-start-2 row-start-3 mt-0.5 font-mono text-xs leading-4 text-link sm:mt-0 sm:px-3 sm:py-4 sm:text-sm sm:text-muted-foreground">{reign(champion.championshipYears)}</td>
      <td className="col-start-2 row-start-4 mt-0.5 text-xs leading-4 sm:mt-0 sm:px-3 sm:py-4 sm:text-right sm:text-sm">
        {peak && (
          <a
            href="#accuracy"
            onClick={toAccuracy}
            aria-label={`Accuracy at his peak: ${fmt(peak.accuracy)}. See how it is measured`}
            className="inline-flex min-h-6 min-w-6 items-center gap-1 rounded text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="text-muted-foreground sm:hidden">Peak accuracy </span>
            <span className="font-semibold tabular-nums">{fmt(peak.accuracy)}</span>
          </a>
        )}
      </td>
      <td className="col-start-3 row-span-4 row-start-1 pl-1 text-right sm:w-36 sm:px-3 sm:py-4">
        <Button asChild variant="outline" size="sm" className="min-h-10 border-border bg-transparent hover:bg-accent/40">
          <Link to={gamesPath} aria-label={`View games by ${champion.fullName}`}>
            <List className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">View Games</span><span className="sm:hidden">Games</span>
          </Link>
        </Button>
      </td>
    </tr>
  );
}
