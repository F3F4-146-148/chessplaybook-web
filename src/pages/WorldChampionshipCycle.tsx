import { Trophy, Users, Target, Crown, ArrowRight, HelpCircle, Flag } from "lucide-react";
import { Link } from "react-router-dom";
import SeoHead from '@/components/SeoHead';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { championHref } from '@/features/champions/championStories';

/*
 * The World Championship cycle, reworked 2026-12-12 (growth programme W2) after Sindarov won the title.
 *
 * Facts and where they come from (read 2026-12-12):
 * - The four paths to the Candidates 2028, two places each, and their replacement rules: FIDE Handbook,
 *   "FIDE Candidates Tournament 2028: Qualification paths" (and the women's equivalent). Neither gives the
 *   match loser a place (owner, 2026-12-12: that rule went a few years ago).
 * - Grand Swiss 2027: "Regulations for the FIDE Grand Swiss 2027" (Douglas, Isle of Man; 12-24 May 2027;
 *   11 rounds; 100 players by rating + 14 others). Its champion cutoff reads 1 January 2027 where the paths
 *   document reads 1 May 2027, so the page states no cutoff date.
 * - World Cup 2027: its regulations (FIDE Council decision CM2-2026/07): fourth quarter of 2027, 224 players,
 *   four pools of 56 playing a 9-round Swiss, then a 16-player knockout of 2-game matches. No venue yet.
 * - Total Chess World Championship Tour: FIDE's Tour regulations and its 9 Dec 2025 article (Norway Chess,
 *   approved by FIDE; fast classical 45+30, rapid, blitz; three legs of 24 a year, then a Grand Final of four).
 *   Giri and Caruana (2nd, 3rd in Candidates 2026) are among the 2027 first leg's qualifiers by its rules.
 * - FIDE Circuit 2026-27: FIDE, 7 Jan 2026 (best 12 results over two years, at most four rapid or blitz;
 *   at least eight events, five of them classical, to qualify for the Candidates).
 * - 2028 match and 2027 women's match: FIDE's Salesforce sponsorship announcement covers both.
 * - The 2026 match and Candidates: our own pages (match.ts, matchDays.ts, CandidatesConclusion2026).
 *
 * The contenders section: facts first, then "Our view" (the owner's list, CONTENDERS); the monthly update is a
 * recurring line in docs/handover/DUE.txt.
 */

const SOURCES = [
  { label: 'FIDE Candidates 2028 qualification paths', href: 'https://handbook.fide.com/files/handbook/FIDE_Candidates_Tournament_2028_Qualification_Paths.pdf' },
  { label: 'Grand Swiss 2027 regulations', href: 'https://handbook.fide.com/files/handbook/Regulations_for_the_FIDE_Grand_Swiss_2027.pdf' },
  { label: 'FIDE Circuit 2026-27', href: 'https://www.fide.com/fide-circuit-2026-2027/' },
  { label: 'Total Chess Tour regulations', href: 'https://www.fide.com/wp-content/uploads/Total-Chess-WCT-Regulations.pdf' },
];

interface Answer { q: string; a: string }

const ANSWERS: Answer[] = [
  {
    q: 'Who is the world chess champion now?',
    a: 'Javokhir Sindarov of Uzbekistan. He beat Gukesh Dommaraju 7½-5½ in Geneva in December 2026 and is the 19th world champion.',
  },
  {
    q: 'How often is the World Chess Championship?',
    a: 'Usually every two years. The last matches were in 2021, 2023, 2024 and 2026, and the next one is planned for 2028.',
  },
  {
    q: 'Does it happen every year?',
    a: 'No. The title match is held once per cycle. The qualifying events run in the years between.',
  },
  {
    q: 'How does it work?',
    a: 'Eight players qualify for the Candidates Tournament. They play each other twice, and the winner plays the champion in a match for the title.',
  },
  {
    q: 'How many games are in the match?',
    a: 'Up to 14 classical games. The first player to reach 7½ points wins. At 7-7, rapid and blitz tiebreaks decide it.',
  },
  {
    q: 'How long does the match last?',
    a: 'About three weeks. The 2026 match ran from 24 November to 10 December, with rest days between games.',
  },
];

interface Path { title: string; places: string; when: string; how: string; border: string }

const PATHS: Path[] = [
  {
    title: 'FIDE Grand Swiss 2027',
    places: '2 places',
    when: '12 to 24 May 2027, Douglas, Isle of Man',
    how: 'An 11-round Swiss with 114 players, 100 of them chosen by rating. The top two qualify.',
    border: 'border-cycle-swiss',
  },
  {
    title: 'Total Chess World Championship Tour 2026-27',
    places: '2 places',
    when: 'Three legs in 2027, then a final',
    how: 'A new series by Norway Chess, approved by FIDE. Each leg mixes fast classical (45 minutes plus 30 seconds a move), rapid and blitz, with 24 players. The top two in the Tour qualify.',
    border: 'border-primary',
  },
  {
    title: 'FIDE World Cup 2027',
    places: '2 places',
    when: 'Late 2027, venue not yet announced',
    how: '224 players start in four groups of 56, each playing a 9-round Swiss. The best 16 go on to a knockout of two-game matches. The two finalists qualify.',
    border: 'border-primary',
  },
  {
    title: 'FIDE Circuit 2026-27',
    places: '2 places',
    when: 'All of 2026 and 2027',
    how: "Points from a player's best 12 tournaments over the two years, at most four of them rapid or blitz. The two highest players not yet qualified take the last places.",
    border: 'border-cycle-circuit',
  },
];

/* The owner's view of the contenders (2026-12-12), labelled as ours on the page. The first group is in order.
   Gukesh is the owner's special mention, said after the old guard in its own line (he is not old guard). */
const CONTENDERS: { label: string; names: string[] }[] = [
  {
    label: 'Most likely, in order:',
    names: ['Fabiano Caruana', 'R Praggnanandhaa', 'Vincent Keymer', 'Nodirbek Abdusattorov', 'Anish Giri', 'Alireza Firouzja'],
  },
  {
    label: 'A real chance, with so many paths:',
    names: ['Arjun Erigaisi', 'Wesley So', 'Wei Yi', 'Yağız Kaan Erdoğmuş', 'Hans Niemann'],
  },
  {
    label: 'The old guard still has something to say:',
    names: ['Maxime Vachier-Lagrave', 'Levon Aronian', 'Ian Nepomniachtchi'],
  },
];

/** One block of the page: a gold label above a glass box, as the board pages' cards. The same as the Rapid and
 *  Blitz champions pages' Block (SpeedChampionsPage.tsx); `.doc-glass` joins the board pages' glass rule. */
function Block({ id, label, icon, aside, children, className = 'mt-4', boxClass = 'p-4' }: {
  id: string; label: string; icon: React.ReactNode; aside?: string; children: React.ReactNode; className?: string; boxClass?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <h2 id={id} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-link">
          {icon}{label}
        </h2>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </div>
      <div className={`surface-card doc-glass rounded-lg ${boxClass}`}>{children}</div>
    </section>
  );
}

const icon = 'h-3.5 w-3.5';
const text = 'text-sm leading-6 text-muted-foreground';

function LinkRow({ links }: { links: { to: string; label: string }[] }) {
  return (
    <p className="mt-3 text-sm">
      {links.map((l, i) => (
        <span key={l.to}>
          {i > 0 && <span className="text-muted-foreground"> · </span>}
          <Link to={l.to} className="text-link hover:underline">{l.label}</Link>
        </span>
      ))}
    </p>
  );
}

const WorldChampionshipCycle = () => {
  const sindarov = championHref('Sindarov');

  return (
    <>
      <SeoHead routeKey="world-championship-cycle" />
      <BoardBackdrop />
      <div className="flex flex-col">
        <main className="flex-grow px-2 pb-8 pt-2 sm:px-4">
          <div className="mx-auto max-w-5xl">
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How the World Chess Championship Works
            </h1>

            <Block id="cycle-answers" label="Quick answers" icon={<HelpCircle className={icon} aria-hidden="true" />} className="">
              <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                {ANSWERS.map(({ q, a }) => (
                  <div key={q}>
                    <dt className="font-semibold text-foreground">{q}</dt>
                    <dd className={`mt-1 ${text}`}>{a}</dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="cycle-2026" label="How the last cycle ended" icon={<Crown className={icon} aria-hidden="true" />} aside="2026">
              <p className={text}>
                Sindarov won the Candidates in Paphos, Cyprus, from 29 March to 16 April 2026. He scored 10 out of 14
                and did not lose a game. Anish Giri was second on 8½ and Fabiano Caruana third on 7½.
              </p>
              <p className={`mt-2 ${text}`}>
                He then beat Gukesh 7½-5½ in Geneva. Game 13 was drawn on 10 December, so game 14 was not needed.
              </p>
              <LinkRow links={[
                { to: '/world-championship-2026', label: 'The match, game by game' },
                { to: '/news/candidates-2026-conclusion', label: 'Candidates 2026 conclusions' },
                sindarov,
              ]} />
            </Block>

            <Block id="cycle-paths" label="The road to 2028" icon={<Users className={icon} aria-hidden="true" />} aside="8 places, 2 from each path">
              <p className={text}>
                Eight players qualify for the Candidates Tournament 2028. Its winner plays Sindarov for the title.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {PATHS.map((p) => (
                  <div key={p.title} className={`border-l-4 ${p.border} pl-3`}>
                    <h3 className="font-semibold text-foreground">{p.title}</h3>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {p.places} · {p.when}
                    </p>
                    <p className={`mt-1 ${text}`}>{p.how}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                If a qualifier already has a place, the place passes to the next player in that event or to the
                Circuit. Dates and venue of the Candidates 2028 are not yet announced.
              </p>
            </Block>

            <Block id="cycle-new" label="What is new in this cycle" icon={<Target className={icon} aria-hidden="true" />}>
              <ul className={`space-y-2 ${text}`}>
                <li><strong className="text-foreground">No rating place.</strong> In 2026 one place went to a player by rating. In 2028 none does.</li>
                <li><strong className="text-foreground">A new path.</strong> The Total Chess Tour gives two places, and the World Cup gives two instead of three.</li>
                <li><strong className="text-foreground">A two-year Circuit.</strong> Results from 2026 and 2027 count together in one ranking.</li>
                <li><strong className="text-foreground">A new World Cup format.</strong> It starts with group Swiss events, and the knockout begins with the last 16.</li>
              </ul>
            </Block>

            <Block id="cycle-ahead" label="Who starts ahead" icon={<Flag className={icon} aria-hidden="true" />} aside="updated about once a month">
              <ul className={`space-y-2 ${text}`}>
                <li><strong className="text-foreground">Gukesh has no place yet.</strong> The match loser gets no free entry to the Candidates, so he has to qualify through one of the four paths.</li>
                <li><strong className="text-foreground">Giri and Caruana</strong>, second and third in the 2026 Candidates, are in the Total Chess Tour&apos;s first leg in 2027.</li>
                <li><strong className="text-foreground">Sindarov does not play the Candidates.</strong> He waits for its winner.</li>
              </ul>
              <div className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-link">Our view</h3>
                <p className={`mt-2 ${text}`}>These are our picks for the eight places, not a forecast from data.</p>
                {CONTENDERS.map(({ label, names }) => (
                  <p key={label} className={`mt-2 ${text}`}>
                    <strong className="text-foreground">{label}</strong> {names.join(', ')}.
                  </p>
                ))}
                <p className={`mt-2 ${text}`}>
                  <strong className="text-foreground">And Gukesh</strong> has not said his last word. We expect him to
                  climb back up the rating list soon.
                </p>
                <p className={`mt-2 ${text}`}>
                  The cycle runs for almost two years, and the young generation moves fast. Form comes and goes, so we
                  expect at least one player who is not on this list to reach the Candidates.
                </p>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                The live Circuit standings are on{' '}
                <a href="https://www.fide.com/fide-circuit-2026-2027/" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                  FIDE&apos;s site
                </a>
                .
              </p>
            </Block>

            <Block id="cycle-women" label="The women's cycle" icon={<Crown className={icon} aria-hidden="true" />}>
              <p className={text}>
                R Vaishali won the 2026 Women&apos;s Candidates and challenges Ju Wenjun for the title in 2027.
              </p>
              <p className={`mt-2 ${text}`}>
                The Women&apos;s Candidates 2028 also has eight places. Two each come from the Women&apos;s Grand Swiss
                2027, the Women&apos;s Grand Prix 2026-27, the Women&apos;s World Cup 2027 and the Women&apos;s Circuit 2026-27.
              </p>
              <LinkRow links={[{ to: '/news/vaishali-ju-wenjun-title-match', label: 'Vaishali vs Ju Wenjun' }]} />
            </Block>

            <Block id="cycle-history" label="A title held since 1886" icon={<Trophy className={icon} aria-hidden="true" />}>
              <p className={text}>
                The first official match was in 1886, when Wilhelm Steinitz beat Johannes Zukertort. Only 19 players
                have held the title since.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Records</p>
                  <ul className="space-y-1 text-sm text-foreground">
                    <li>Longest reign: Emanuel Lasker, 27 years (1894-1921)</li>
                    <li>Youngest champion: Gukesh Dommaraju, 18 (2024)</li>
                    <li>Highest peak rating: Magnus Carlsen, 2882</li>
                  </ul>
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">How it changed</p>
                  <ul className="space-y-1 text-sm text-foreground">
                    <li>1886-1946: the champion chose his challenger</li>
                    <li>1948: FIDE took over the title</li>
                    <li>1950 on: a Candidates event picks the challenger</li>
                  </ul>
                </div>
              </div>
              <LinkRow links={[{ to: '/champions/list', label: 'All 19 World Champions' }]} />
            </Block>

            <Block id="cycle-events" label="Follow the events" icon={<ArrowRight className={icon} aria-hidden="true" />}>
              <p className={text}>We cover the qualifying events and the title match as they are played.</p>
              <LinkRow links={[
                { to: '/live-events', label: 'Live events' },
                { to: '/candidates-2026', label: 'Candidates 2026' },
                { to: '/world-cup-2025', label: 'World Cup 2025' },
              ]} />
            </Block>

            <p className="mt-4 px-0.5 text-xs text-muted-foreground">
              Sources:{' '}
              {SOURCES.map((s, i) => (
                <span key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {s.label}
                  </a>
                  {i < SOURCES.length - 1 ? ', ' : '.'}
                </span>
              ))}
            </p>
          </div>
        </main>
      </div>
    </>
  );
};

export default WorldChampionshipCycle;
