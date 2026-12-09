import { Target } from 'lucide-react';
import data from '@/features/champions/championAccuracy.json';
import { CHAMPION_GALLERY } from '@/features/champions/championGallery';

/**
 * How accurately each World Champion played at his peak (#764): the classical games from two years before his
 * first title to one year after (widened where that holds under 60), from the chess-accuracy-analyzer run,
 * scored with the Game report's own formula (scripts/champion-accuracy/build-champion-accuracy.ts).
 * No ranking on purpose: raw accuracy rises with the era for champions and opponents alike, so the table
 * keeps reign order and shows each champion against his own opponents.
 */
export interface ChampionAccuracyRow {
  slug: string;
  games: number;
  accuracy: number;
  opponents: number;
  from: string;
  to: string;
}

export const CHAMPION_ACCURACY: ChampionAccuracyRow[] = data.champions;

/** The roster's display name for a slug ("carlsen" -> the card's "Carlsen"). */
export function accuracyName(slug: string): string | undefined {
  return CHAMPION_GALLERY.find(c => c.name.toLowerCase() === slug)?.fullName;
}

/** The card's short name ("Carlsen"), for the phone's narrow column. */
function shortName(slug: string): string {
  return CHAMPION_GALLERY.find(c => c.name.toLowerCase() === slug)?.name ?? slug;
}

export const accuracyOf = (slug: string) => CHAMPION_ACCURACY.find(r => r.slug === slug);

export const fmt = (x: number) => x.toFixed(1);
const diff = (r: ChampionAccuracyRow) => r.accuracy - r.opponents;

export function ChampionAccuracy() {
  const totalGames = CHAMPION_ACCURACY.reduce((s, r) => s + r.games, 0);
  return (
    <section id="accuracy" aria-labelledby="champions-accuracy-heading" className="mt-6 scroll-mt-24">
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <h2 id="champions-accuracy-heading" className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />How accurately the champions played at their peak
        </h2>
        <span className="text-xs text-muted-foreground">{totalGames.toLocaleString('en-US')} games</span>
      </div>
      <div className="surface-card rounded-lg p-4">
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          We checked every move of each champion&apos;s classical games at his peak, from two years before he won
          the title to one year after, with the Leela Chess Zero engine. Accuracy is the 0 to 100 score our Game
          report gives a player in one game. Here it is averaged over those games, next to the same score for his
          opponents in them.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm" aria-labelledby="champions-accuracy-heading">
            <thead>
              <tr className="border-b border-border/70 text-[11px] uppercase tracking-wide text-muted-foreground sm:text-xs">
                <th scope="col" className="py-2 pr-1.5 text-left font-semibold sm:pr-3">Champion</th>
                <th scope="col" className="hidden px-3 py-2 text-left font-semibold sm:table-cell">Peak years</th>
                <th scope="col" className="px-1.5 py-2 text-right font-semibold sm:px-3">Games</th>
                <th scope="col" className="px-1.5 py-2 text-right font-semibold sm:px-3">Accuracy</th>
                <th scope="col" className="px-1.5 py-2 text-right font-semibold sm:px-3">Opponents</th>
                <th scope="col" className="py-2 pl-1.5 text-right font-semibold sm:pl-3"><span className="sm:hidden">Diff.</span><span className="hidden sm:inline">Difference</span></th>
              </tr>
            </thead>
            <tbody>
              {CHAMPION_ACCURACY.map(r => (
                <tr key={r.slug} className="border-b border-border/40 last:border-0">
                  <th scope="row" className="py-2 pr-1.5 text-left font-medium text-foreground sm:pr-3">
                    <span className="hidden sm:inline">{accuracyName(r.slug) ?? r.slug}</span>
                    <span className="sm:hidden">{shortName(r.slug)}</span>
                    <span className="block whitespace-nowrap font-normal text-muted-foreground sm:hidden">{r.from}-{r.to}</span>
                  </th>
                  <td className="hidden whitespace-nowrap px-3 py-2 text-muted-foreground sm:table-cell">{r.from}-{r.to}</td>
                  <td className="px-1.5 py-2 text-right tabular-nums text-muted-foreground sm:px-3">{r.games.toLocaleString('en-US')}</td>
                  <td className="px-1.5 py-2 text-right font-semibold tabular-nums text-foreground sm:px-3">{fmt(r.accuracy)}</td>
                  <td className="px-1.5 py-2 text-right tabular-nums text-muted-foreground sm:px-3">{fmt(r.opponents)}</td>
                  <td className="py-2 pl-1.5 text-right tabular-nums text-foreground sm:pl-3">+{fmt(diff(r))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-4 text-sm font-semibold text-foreground">How to read it</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
          <li>Accuracy rises with the era, for the opponents as much as for the champions. Compare a champion with his
            own opponents, not with a champion from another century.</li>
          <li>Difference is the champion&apos;s accuracy minus his opponents&apos; in the same games. Weaker opponents
            raise it, so a champion who often played club players or young rivals gains here.</li>
          <li>Every classical game in the years counts, not only the best ones. The most accurate games are mostly
            quiet draws, so keeping only the best would reward the most peaceful games.</li>
          <li>Where the three years held fewer than 60 games, we added a year on each side until they did.</li>
          <li>Simuls, blitz, rapid and online games are left out, and so are games shorter than ten moves each.</li>
        </ul>
        <h3 className="mt-4 text-sm font-semibold text-foreground">Method</h3>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
          Each position was searched by Leela Chess Zero for about 2,000
          nodes. A game&apos;s accuracy follows the Lichess formula: each move&apos;s loss in winning chances, weighted
          by how sharp the position was. Earlier studies measured the champions the same way in spirit, among them
          Guid and Bratko (2006) and the work of Kenneth Regan.
        </p>
      </div>
    </section>
  );
}
