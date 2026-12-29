import { useMemo, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, ListOrdered, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SeoHead from '@/components/SeoHead';
import {
  ChampionChronologyRow,
  type ChampionListEntry,
} from '@/features/champions/components/ChampionChronologyRow';
import { ChampionGalleryCard } from '@/features/champions/components/ChampionGalleryCard';
import { ChampionAccuracy } from '@/features/champions/components/ChampionAccuracy';
import { CHAMPIONS_LIST } from '@/features/champions/championsListData';
import { CHAMPION_GALLERY, galleryGridClass } from '@/features/champions/championGallery';
import { CHAMPION_PAGES } from '@/features/champions/championPages';
import { FIDE_CHAMPIONS, WOMENS_CHAMPION } from '@/features/champions/titleWins';
import { currentSpeedChampions, type Speed } from '@/features/champions/speedChampions';

/*
  ONE PAGE FOR THE WORLD CHAMPIONS (2026-12-09, plan CHAMPIONS_PAGES_MERGE_IMPLEMENTATION_PLAN.md). /champions (the
  gallery) and /champions/list (this table) answered the same searches; they are one page here: the table first (what
  ranks on the "list of world chess champions" searches), then the questions, the accuracy table and the gallery's 19 cards.

  THE ANSWER FIRST (owner, 2026-12-29, ANSWERS_FIRST_PAGES_ANALYSIS.md): the page opens with who the champion is, not with a
  sentence about the page. When the title changes hands: the first lines here, answers 1, 2 and 3, `titleWins.ts`, the roster.
*/

const SITE = 'https://www.chessplaybook.com';

/*
  QUESTIONS (owner-approved, 2026-12-09; the order and Carlsen's answer 2026-12-29). Every fact comes from
  docs/Features Development/champion-content/research. Real headings, so a reader and a search engine see questions.
*/
export const CHAMPIONS_FAQ: { q: string; a: string }[] = [
  { q: 'Who is the current World Chess Champion?',
    a: 'Javokhir Sindarov of Uzbekistan. He beat Gukesh Dommaraju 7.5-5.5 in Geneva and won the title on 10 December 2026, aged 21.' },
  { q: 'Is Magnus Carlsen still World Chess Champion?',
    a: 'Not in classical chess. Carlsen won all five of his title matches and then chose not to defend the title in 2023. Ding Liren won it that year, Gukesh in 2024 and Sindarov in 2026. Carlsen is still number one on the FIDE rating list.' },
  { q: 'How many World Chess Champions have there been?',
    a: 'Nineteen, from Wilhelm Steinitz in 1886 to Javokhir Sindarov in 2026.' },
  { q: 'Who was the first World Chess Champion?',
    a: 'Wilhelm Steinitz. He won the first official title match against Johannes Zukertort in 1886, 12.5 to 7.5, and held the title until 1894.' },
  { q: 'Who held the title the longest?',
    a: 'Emanuel Lasker, for 27 years, from 1894 to 1921. No other champion has come close.' },
  { q: 'Who held the title for the shortest time?',
    a: 'Mikhail Tal and Vasily Smyslov, about a year each. Both beat Mikhail Botvinnik, and both lost the rematch to him a year later.' },
  { q: 'Who is the youngest World Chess Champion?',
    a: 'Gukesh Dommaraju. He was 18 when he won the title in December 2024, the youngest undisputed champion ever.' },
  { q: 'Who was the oldest player to win the title?',
    a: 'Wilhelm Steinitz, at 49, in 1886. Mikhail Botvinnik was also 49 when he won it back from Tal in 1961, but a little younger.' },
  { q: 'Who has the highest chess rating ever?',
    a: 'Magnus Carlsen, with a classical rating of 2882 on the May 2014 list, the highest official FIDE rating ever.' },
];

/** A champion's own page where he has one (#654), else his games. */
const championUrl = (name: string) => `${SITE}${CHAMPION_PAGES[name.toLowerCase()] ?? `/champions/${name.toLowerCase()}/games`}`;

function ChampionsListSeo({ champions }: { champions: ChampionListEntry[] }) {
  const itemList = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'World Chess Champions List',
    description: 'Complete list of World Chess Champions from 1886 to present, including reign years and nationalities.',
    numberOfItems: champions.length,
    itemListElement: champions.map((champion, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Person',
        name: champion.fullName,
        url: championUrl(champion.name),
        jobTitle: 'World Chess Champion',
        description: champion.biography,
        nationality: champion.countryName,
      },
    })),
  }), [champions]);

  return (
    <SeoHead routeKey="champions/list">
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'World Chess Champions', item: `${SITE}/champions/list` },
          ],
        })}
      </script>
      <script type="application/ld+json">{JSON.stringify(itemList)}</script>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: CHAMPIONS_FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        })}
      </script>
    </SeoHead>
  );
}

/** Five faces on the way down to the gallery, the ones visitors know best. */
const PEEK = ['Carlsen', 'Kasparov', 'Fischer', 'Capablanca', 'Gukesh']
  .map(name => CHAMPION_GALLERY.find(c => c.name === name))
  .filter((c): c is (typeof CHAMPION_GALLERY)[number] => Boolean(c));

/** Scroll in place: a hash change is a route change, and the site scrolls to the top on those. */
function toGallery(e: MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** "World Rapid Champions: Pranav V and Lei Tingjie." The latest decided edition, so a title won tomorrow is here with it. */
function SpeedLine({ speed }: { speed: Speed }) {
  const { year, open, women } = currentSpeedChampions(speed);
  return (
    <span>
      <Link to={`/champions/${speed}`} className="text-link hover:underline">World {speed === 'rapid' ? 'Rapid' : 'Blitz'} Champions</Link>
      {` (${year}): ${open} and ${women}.`}
    </span>
  );
}

const ChampionsList = () => {
  // The site's own list, bundled (prerender plan D3): the same in the build and the browser, nothing to wait for.
  const champions = CHAMPIONS_LIST;

  return (
    <>
      <ChampionsListSeo champions={champions} />
      <div className="flex flex-col bg-background">
        <main className="flex-grow px-2 pb-8 pt-2 sm:px-4">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-5xl">
              <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Chess World Champions List
              </h1>

              <div data-testid="champions-list-intro" className="mb-4 text-sm leading-6 text-foreground sm:text-base sm:leading-7">
                <p>
                  <strong className="font-semibold">Javokhir Sindarov of Uzbekistan is the World Chess Champion.</strong>{' '}
                  He beat Gukesh Dommaraju 7.5-5.5 in Geneva and won the title on 10 December 2026, aged 21. He is the 19th
                  champion since Wilhelm Steinitz in 1886. Here are all 19, with the years they held the title, how they won it, and
                  their games to play through.
                </p>
                {/* The other titles in one line: the list comes first (Fable and Codex). From the winners' own file. */}
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Women's World Champion: {WOMENS_CHAMPION}. <SpeedLine speed="rapid" /> <SpeedLine speed="blitz" />
                </p>
              </div>

              <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-0.5">
                <h2 id="champions-chronology-heading" className="inline-flex items-center gap-2 text-base font-semibold text-foreground sm:text-lg">
                  <ListOrdered className="h-4 w-4 text-link" aria-hidden="true" />All 19 World Chess Champions by year
                </h2>
                {/* The way down to the cards (owner, 2026-12-09): the faces, so the gallery further down is not missed. */}
                <a
                  href="#gallery"
                  onClick={toGallery}
                  aria-label={`See all ${CHAMPION_GALLERY.length} champions`}
                  className="group inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg text-sm font-semibold text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex" aria-hidden="true">
                    {PEEK.map((c, i) => (
                      <img
                        key={c.name}
                        src={`/${c.imagePath}`}
                        alt={c.fullName}
                        width={28}
                        height={28}
                        decoding="async"
                        className={`h-7 w-7 rounded-full bg-well object-cover ring-2 ring-card ${i ? '-ml-2' : ''}`}
                      />
                    ))}
                  </span>
                  <span>Their portraits</span>
                  <ChevronDown className="h-4 w-4 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
                </a>
              </div>

              <div className="surface-card overflow-hidden rounded-lg">
                <table className="w-full table-fixed sm:table-auto" aria-labelledby="champions-chronology-heading">
                  <thead className="sr-only sm:not-sr-only sm:table-header-group">
                    <tr className="border-b border-border/70">
                      <th scope="col" className="w-12 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">#</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Champion</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Country</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Champion in</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">How the title was won</th>
                      <th scope="col" className="w-36 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Games</th>
                    </tr>
                  </thead>
                  <tbody>{champions.map((champion, index) => <ChampionChronologyRow key={champion.name} champion={champion} championNumber={champions.length - index} />)}</tbody>
                </table>
              </div>
            </div>

            {/* The questions directly after the list (2026-12-29), each a heading. */}
            <section id="questions" aria-labelledby="champions-questions-heading" className="mx-auto mt-6 max-w-5xl scroll-mt-24">
              <h2 id="champions-questions-heading" className="mb-2 inline-flex items-center gap-2 px-0.5 text-lg font-semibold text-foreground">
                <HelpCircle className="h-4 w-4 text-link" aria-hidden="true" />Questions about the World Chess Champions
              </h2>
              <div className="surface-card rounded-lg p-4">
                <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                  {CHAMPIONS_FAQ.map(({ q, a }) => (
                    <div key={q}>
                      <h3 className="font-semibold text-foreground">{q}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{a}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button asChild variant="outline" size="sm" className="min-h-10 border-border bg-transparent"><Link to="/world-championship-cycle">How the World Championship works</Link></Button>
                </div>
              </div>
            </section>

            {/* How we count (Codex): beside the list, not at the bottom. The two titles of 1993 to 2006 (owner, 2026-12-21). */}
            <section aria-labelledby="champions-split-heading" className="mx-auto mt-6 max-w-5xl">
              <h2 id="champions-split-heading" className="mb-2 px-0.5 text-lg font-semibold text-foreground">Why are some FIDE champions not on the list?</h2>
              <div className="surface-card rounded-lg p-4 text-sm leading-6 text-muted-foreground">
                <p>
                  From 1993 to 2006 there were two world titles. Garry Kasparov and Nigel Short left FIDE and played their match on their own, so
                  FIDE took the title from Kasparov and held its own championship. Vladimir Kramnik beat Kasparov in 2000 and the FIDE
                  champion Veselin Topalov in 2006, and there was one title again. Our list follows the title that Kasparov and Kramnik held. The years 2000 to
                  2002 in Anand's line are his FIDE title. These are the FIDE champions of that time:
                </p>
                <table className="mt-3 w-full text-left" aria-labelledby="champions-split-heading">
                  <thead className="sr-only"><tr><th scope="col">Years</th><th scope="col">Champion</th><th scope="col">How the title was won</th></tr></thead>
                  <tbody>
                    {FIDE_CHAMPIONS.map(c => (
                      <tr key={c.years} className="border-t border-border/60 align-top">
                        <td className="w-24 whitespace-nowrap py-1.5 pr-3 tabular-nums">{c.years}</td>
                        <td className="py-1.5 pr-3 font-semibold text-foreground">{c.name}<span className="block font-normal text-muted-foreground sm:hidden">{c.how}</span></td>
                        <td className="hidden py-1.5 sm:table-cell">{c.how}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* How accurately they played (#764): measured data writers can cite, at /champions/list#accuracy. */}
            <ChampionAccuracy />

            {/* The gallery (was /champions): the same 19 cards, the bios and photos. */}
            <section id="gallery" aria-labelledby="champions-gallery-heading" className="mt-6 scroll-mt-24">
              <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                <h2 id="champions-gallery-heading" className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
                  <UsersRound className="h-4 w-4 text-link" aria-hidden="true" />The 19 champions and their games
                </h2>
              </div>
              <div className={galleryGridClass}>
                {CHAMPION_GALLERY.map(champion => <ChampionGalleryCard key={champion.name} champion={champion} />)}
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

export default ChampionsList;
