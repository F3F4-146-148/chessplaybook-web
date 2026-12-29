import { useMemo, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, History, ListOrdered, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WorkspaceCard } from '@/components/chess/WorkspaceCard';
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

/*
  ONE PAGE FOR THE WORLD CHAMPIONS (2026-12-09, plan CHAMPIONS_PAGES_MERGE_IMPLEMENTATION_PLAN.md). /champions (the
  gallery) and /champions/list (this table) answered the same searches; they are one page here: the table first (what
  ranks on the "list of world chess champions" searches), then the gallery's 19 cards, then the records.
*/

const SITE = 'https://www.chessplaybook.com';

/*
  QUESTIONS (owner-approved, 2026-12-09), replacing the "Championship records" card. Every fact comes from
  docs/Features Development/champion-content/research (gukesh.md, steinitz.md, lasker.md, carlsen.md). Answers 1, 3 and
  5 change if the 2026 match gives a new champion. "Most title matches" is left out: the research does not answer it
  cleanly (forfeits, tournaments, split titles).
*/
export const CHAMPIONS_FAQ: { q: string; a: string }[] = [
  { q: 'How many World Chess Champions have there been?',
    a: 'Nineteen, from Wilhelm Steinitz in 1886 to Javokhir Sindarov in 2026. Sindarov is the 19th in the line of champions.' },
  { q: 'Who was the first World Chess Champion?',
    a: 'Wilhelm Steinitz. He won the first official title match against Johannes Zukertort in 1886, 12.5 to 7.5, and held the title until 1894.' },
  { q: 'Who is the current World Chess Champion?',
    a: 'Javokhir Sindarov of Uzbekistan. He beat Gukesh Dommaraju 7.5-5.5 in Geneva and won the title on 10 December 2026, at 21.' },
  { q: 'Who held the title the longest?',
    a: 'Emanuel Lasker, for 27 years, from 1894 to 1921. No other champion has come close.' },
  { q: 'Who is the youngest World Chess Champion?',
    a: 'Gukesh Dommaraju. He was 18 years and 195 days old when he won the title in 2024, the youngest undisputed champion ever.' },
  { q: 'Who has the highest chess rating ever?',
    a: 'Magnus Carlsen, with a classical rating of 2882 on the May 2014 list, the highest official FIDE rating ever.' },
  /* The split title (owner, 2026-12-21). Facts: research/karpov.md, kramnik.md, anand.md, and Wikipedia's FIDE World
     Chess Championship 1999, 2000, 2002, 2004, 2005 and World Chess Championship 2006 pages (read 2026-12-21). */
  { q: 'Why are some FIDE champions from 1993 to 2006 not on the list?',
    a: 'From 1993 to 2006 there were two world titles. Garry Kasparov and Nigel Short left FIDE in 1993 and played their match under a new body, the PCA, so FIDE stripped Kasparov of its title and held its own championship. The classical title passed from Kasparov to Vladimir Kramnik in 2000. The FIDE title went to Anatoly Karpov (1993), Alexander Khalifman (1999), Viswanathan Anand (2000), Ruslan Ponomariov (2002), Rustam Kasimdzhanov (2004) and Veselin Topalov (2005). Kramnik beat Topalov in Elista in 2006, and the title was one again. Our list follows the classical line, so the FIDE champions of those years are not numbered in it. Karpov and Anand are on it for their other reigns, and the 2000-2002 in Anand\'s reign is his FIDE title.' },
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

              <WorkspaceCard title="Championship chronology" icon={<History className="h-3.5 w-3.5 text-link" aria-hidden="true" />} className="mb-3" testId="champions-list-intro">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-3xl">
                    <p className="text-sm leading-5 text-muted-foreground">
                      Follow the World Championship from Wilhelm Steinitz in 1886 to the present,
                      with every champion, reign and games collection in one reference.
                    </p>
                    {/* The faster titles (growth W3, owner 2026-12-12): their own lists. */}
                    <p className="mt-1.5 text-sm">
                      <Link to="/champions/rapid" className="text-link hover:underline">World Rapid Champions</Link>
                      <span className="text-muted-foreground"> · </span>
                      <Link to="/champions/blitz" className="text-link hover:underline">World Blitz Champions</Link>
                    </p>
                  </div>
                  {/* The way down to the cards (owner, 2026-12-09): faces and a moving arrow, so the gallery under the
                      table is not missed. The portraits are the gallery's own files, so they are cached for it. */}
                  <a
                    href="#gallery"
                    onClick={toGallery}
                    aria-label={`See all ${CHAMPION_GALLERY.length} champions`}
                    className="group inline-flex min-h-10 shrink-0 items-center gap-3 self-start rounded-lg border border-link/40 px-3 py-1.5 text-sm font-semibold text-link transition-colors hover:border-link hover:bg-link/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
                  >
                    <span className="flex" aria-hidden="true">
                      {PEEK.map((c, i) => (
                        <img
                          key={c.name}
                          src={`/${c.imagePath}`}
                          alt={c.fullName}
                          width={32}
                          height={32}
                          decoding="async"
                          className={`h-8 w-8 rounded-full bg-well object-cover ring-2 ring-card ${i ? '-ml-2.5' : ''}`}
                        />
                      ))}
                    </span>
                    <span>See all {CHAMPION_GALLERY.length} champions</span>
                    <ChevronDown className="h-4 w-4 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
                  </a>
                </div>
              </WorkspaceCard>

              <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                <h2 id="champions-chronology-heading" className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />Complete chronology
                </h2>
                <span className="text-xs text-muted-foreground">{champions.length} champions</span>
              </div>

              <div className="surface-card overflow-hidden rounded-lg">
                <table className="w-full table-fixed sm:table-auto" aria-labelledby="champions-chronology-heading">
                  <thead className="sr-only sm:not-sr-only sm:table-header-group">
                    <tr className="border-b border-border/70">
                      <th scope="col" className="w-12 px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">#</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Champion</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Country</th>
                      <th scope="col" className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Reign</th>
                      <th scope="col" className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Peak accuracy</th>
                      <th scope="col" className="w-36 px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Games</th>
                    </tr>
                  </thead>
                  <tbody>{champions.map((champion, index) => <ChampionChronologyRow key={champion.name} champion={champion} championNumber={champions.length - index} />)}</tbody>
                </table>
              </div>
            </div>

            {/* The gallery (was /champions): the same 19 cards, the bios and photos. */}
            <section id="gallery" aria-labelledby="champions-gallery-heading" className="mt-6 scroll-mt-24">
              <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                <h2 id="champions-gallery-heading" className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />The champions
                </h2>
                <span className="text-xs text-muted-foreground">{CHAMPION_GALLERY.length} champions</span>
              </div>
              <div className={galleryGridClass}>
                {CHAMPION_GALLERY.map(champion => <ChampionGalleryCard key={champion.name} champion={champion} />)}
              </div>
            </section>

            {/* How accurately they played (#764): measured data writers can cite, at /champions/list#accuracy. */}
            <ChampionAccuracy />

            {/* Questions (owner, 2026-12-09), at the gallery's width so its edges line up with the cards. */}
            <section id="questions" aria-labelledby="champions-questions-heading" className="mt-6 scroll-mt-24">
              <div className="mb-2 flex items-center gap-2 px-0.5">
                <h2 id="champions-questions-heading" className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />Questions about the World Chess Champions
                </h2>
              </div>
              <div className="surface-card rounded-lg p-4">
                <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                  {CHAMPIONS_FAQ.map(({ q, a }) => (
                    <div key={q}>
                      <dt className="font-semibold text-foreground">{q}</dt>
                      <dd className="mt-1 text-sm leading-6 text-muted-foreground">{a}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4">
                  <Button asChild variant="outline" size="sm" className="min-h-10 border-border bg-transparent"><Link to="/world-championship-cycle">Learn About the Championship Cycle</Link></Button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

export default ChampionsList;
