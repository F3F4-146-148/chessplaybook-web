import { Link } from 'react-router-dom';
import { LayoutList, Timer, Zap } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { QuickAnswer } from '@/components/QuickAnswer';
import { editionWinners } from '@/features/champions/speedChampions';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { TATA_INDIA, TATA_WIJK } from '@/features/events/nextEvents';

/**
 * THE WORLD RAPID AND BLITZ 2026 PREVIEW (growth W3 A3, 2026-12-12). Every fact from the facts sheet
 * docs/Features Development/champion-content/research/world-rapid-blitz.md (two sources per champion; the entry
 * lists read on FIDE's site on 12 Dec). Who is entered can change until the event: re-read the lists before deploy.
 *
 * Told as a story (owner, 2026-12-12, as the recaps are): six expressions, none used in an earlier article ("the man
 * to beat", "in his element", "the lion's share", "a tall order", "a changing of the guard", "brimming with
 * experience"; "an embarrassment of riches" was replaced, owner 2026-12-12: open to a wrong reading). Opinions (who is the favourite) are said as ours. House style: no em dashes, semicolons or colon breaks.
 */

const CARLSEN = '/assets/images/champions/carlsen-v1/hero';
const ISTANBUL = '/assets/news/world-rapid-blitz-2026/istanbul-bosphorus.webp';
const ASSAUBAYEVA = '/assets/news/world-rapid-blitz-2026/assaubayeva-samarkand-2026.webp';

/** The recaps' button (WorldChampionship2026Recap NAV_BUTTON). */
const NAV_BUTTON =
  'inline-flex items-center gap-1.5 rounded-md border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary/20 transition-colors';

function TopNav({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="More on the World Rapid and Blitz" className={`flex flex-wrap justify-center gap-3 ${className}`}>
      <Link to="/champions/rapid" className={NAV_BUTTON}><Timer className="h-4 w-4" aria-hidden />World Rapid Champions</Link>
      <Link to="/champions/blitz" className={NAV_BUTTON}><Zap className="h-4 w-4" aria-hidden />World Blitz Champions</Link>
      <Link to="/news" className={NAV_BUTTON}><LayoutList className="h-4 w-4" aria-hidden />All news</Link>
    </nav>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 flow-root">
      <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      <div className="space-y-4 text-base leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

function Row({ cells, head = false }: { cells: string[]; head?: boolean }) {
  const Cell = head ? 'th' : 'td';
  return (
    <tr className={head ? 'border-b border-border' : 'border-b border-border/40 last:border-0'}>
      {cells.map((c, i) => (
        <Cell key={i} scope={head ? 'col' : undefined} className={`px-3 py-2 text-left ${head ? 'text-xs font-semibold uppercase tracking-wide text-muted-foreground' : i === 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{c}</Cell>
      ))}
    </tr>
  );
}

const blitz = editionWinners('blitz', 2026);

const WorldRapidBlitz2026Preview = () => (
  <div className="flex flex-col bg-background">
    <SeoHead routeKey="news/world-rapid-blitz-2026-preview" />

    <div className="border-b border-border">
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-14 lg:px-8">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-editorial">Preview &middot; Istanbul, 26-30 December</p>
        <h1 className="mb-4 font-playfair text-4xl font-bold leading-tight text-foreground sm:text-5xl">
          World Rapid and Blitz 2026: Four Titles, and Carlsen Defends Both
        </h1>
        <p className="mb-6 font-playfair text-xl text-link sm:text-2xl">
          Five days in Istanbul, many of the best players in the world, and the man who has won fourteen of these titles
        </p>
        <p className="mx-auto max-w-3xl text-lg leading-8 text-muted-foreground">
          In the quiet week between Christmas and New Year, many of the best players in the world gather in Istanbul.
          Four world titles are decided in five days, and Magnus Carlsen, who holds both open titles, is the man to beat.
        </p>
        <TopNav className="mt-8" />
      </div>
    </div>

    <article className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
      {/* The winners first, from the champions' list; the preview stays as written (#1306, wording approved 2026-12-29). */}
      <QuickAnswer question="Who won the World Rapid and Blitz 2026?" className="mt-8">
        <p>
          Rapid: {editionWinners('rapid', 2026)!.line}.{' '}
          {blitz ? `Blitz: ${blitz.line}.` : 'The blitz titles are decided on 30 December.'}
        </p>
        <p className="text-muted-foreground">
          The rest of this page is our preview, written before the first round.{' '}
          <Link to="/world-rapid-blitz-championship" className="underline hover:text-link">All the results and games</Link>
        </p>
      </QuickAnswer>

      <figure className="my-8">
        <img
          src={`${CARLSEN}-1600.webp`}
          srcSet={`${CARLSEN}-960.webp 960w, ${CARLSEN}-1600.webp 1600w`}
          sizes="(max-width: 768px) 100vw, 768px"
          width={1600}
          height={1067}
          alt="Magnus Carlsen at a rapid and blitz event in Zagreb, 2025"
          className="w-full rounded-lg"
          fetchPriority="high"
          decoding="async"
        />
        <figcaption className="mt-2 text-xs text-muted-foreground">
          Magnus Carlsen in Zagreb, 2025. Photo: Miroslav.vajdic, Wikimedia Commons, CC BY 4.0.
        </figcaption>
      </figure>

      <Section title="A city on two continents">
        <p>
          Istanbul lies on both Europe and Asia, and at the end of December it hosts the FIDE World Rapid and Blitz
          Championships. There is an open section and a women&rsquo;s section in each, so four titles in all.
        </p>
        <figure className="my-6">
          <ResponsivePhoto
            src={ISTANBUL}
            width={1600}
            height={900}
            sizes="(max-width: 768px) 100vw, 768px"
            alt="A ferry crossing the Bosphorus in Istanbul, with the city on the hill behind it"
            className="w-full rounded-lg"
          />
          <figcaption className="mt-2 text-xs text-muted-foreground">
            The Bosphorus, Istanbul. Photo: SegLig, Wikimedia Commons, CC BY 4.0.
          </figcaption>
        </figure>
        <p>
          The rapid comes first, from 26 to 28 December, at 15 minutes for each player plus 10 seconds a move. The open
          section has 13 rounds, five on the first day and four on each of the next two. The women play 11 rounds. The
          first round starts at 14:00 in Istanbul, which is 11:00 UTC. If first place is shared, a playoff decides the
          title on 28 December.
        </p>
        <p>
          The blitz follows on 29 and 30 December, at 3 minutes plus 2 seconds a move. The open section plays 19 rounds
          over the two days, and the top four then meet in a knockout of four-game matches. The women play 15 rounds, and their top four also meet in a knockout. The finals are on 30 December.
          More than 200 players are entered in the open section and about 150 in the women&rsquo;s, and the prize fund is
          over one million euros.
        </p>
      </Section>

      <Section title="Carlsen in his element">
        <p>
          Fast chess is where Carlsen is in his element. Since FIDE started this series in 2012 he has taken the
          lion&rsquo;s share of the titles. He has won six in rapid and eight in blitz, fourteen of the twenty-six open titles
          decided.
          Five times he won both in the same year, in 2014, 2019, 2022, 2023 and 2025. In 2024 he shared the blitz title
          with Ian Nepomniachtchi.
        </p>
        <p>
          Last year in Doha he scored 10&frac12; out of 13 in the rapid, then beat Nodirbek Abdusattorov 2&frac12;-1&frac12;
          in the blitz final. He comes to Istanbul rated 2792 in rapid and 2867 in blitz, the highest in the field in
          both. Nobody else is above 2800 in either.
        </p>
        <p>
          Every champion since 2012 is on our <Link to="/champions/rapid" className="text-link underline">World Rapid Champions</Link> and{' '}
          <Link to="/champions/blitz" className="text-link underline">World Blitz Champions</Link> pages.
        </p>
      </Section>

      <Section title="Who can stop him">
        <p>
          Stopping him is a tall order, but the field behind him is deep. The next seeds in the rapid are Arjun Erigaisi
          (2741), Ian Nepomniachtchi (2731), Praggnanandhaa (2728), Nihal Sarin (2712), Vladislav Artemiev (2707),
          Nodirbek Abdusattorov and Fabiano Caruana (both 2701). In the blitz, Erigaisi (2788), Abdusattorov (2787) and
          Daniil Dubov (2779) are the closest.
        </p>
        <p>
          Several players in the field have won these titles before. Abdusattorov won the rapid in 2021, Dubov in 2018. Nepomniachtchi shared
          the blitz title in 2024, Maxime Vachier-Lagrave won it in 2021 and Alexander Grischuk twice, in 2012 and 2015.
          Vassily Ivanchuk, the rapid champion of 2016, is entered too. Artemiev finished second in last year&rsquo;s rapid
          on tiebreak, and Erigaisi third.
        </p>
        <p>
          Our view is that Carlsen is the favourite in both, more so in blitz, where his rating is 79 points above anyone
          else&rsquo;s. The rapid has been less certain. Since his first title in 2014, others have won it five times. To us,
          Volodar Murzin&rsquo;s win in 2024 hinted at a changing of the guard. Murzin is playing again this year.
        </p>
        <p>
          As of 12 December, the new World Champion, Javokhir Sindarov, is not entered either. Neither is Gukesh, the
          champion before him.
        </p>
      </Section>

      <Section title="The women's titles">
        <figure className="mx-auto mb-5 w-full max-w-[300px] sm:float-right sm:mb-3 sm:ml-6 sm:w-[240px]">
          <ResponsivePhoto
            src={ASSAUBAYEVA}
            width={1067}
            height={1600}
            sizes="(max-width: 640px) 300px, 240px"
            alt="Bibisara Assaubayeva at the board at the 2026 Chess Olympiad"
            className="w-full rounded-lg"
          />
          <figcaption className="mt-2 text-xs text-muted-foreground">
            Bibisara Assaubayeva at the 2026 Olympiad, Samarkand. Photo: Yunfan Zhao / lichess.org, Wikimedia Commons,
            CC BY-SA 4.0, resized.
          </figcaption>
        </figure>
        <p>
          The women&rsquo;s field is brimming with experience. Nine players who have won a world rapid or blitz title are entered.
        </p>
        <p>
          Aleksandra Goryachkina won the rapid title last year after a blitz playoff against Zhu Jiner. Bibisara
          Assaubayeva won the blitz for the third time, after 2021 and 2022, beating Anna Muzychuk in the final. All four
          are entered.
        </p>
        <p>
          The rapid seeds are Tan Zhongyi (2502), Goryachkina (2492) and Lei Tingjie (2488). In blitz, Goryachkina leads
          (2469), ahead of Anna Muzychuk (2440) and Lei Tingjie (2430). Koneru Humpy, rapid champion in 2019 and 2024, and
          Kateryna Lagno, who has won three titles, are in the field. Ju Wenjun, who won three titles between 2017 and
          2024, is not.
        </p>
      </Section>

      <div className="my-8 overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">The 2025 champions, defending in Istanbul</caption>
          <thead><Row head cells={['Title', 'Open', 'Women']} /></thead>
          <tbody>
            <Row cells={['World Rapid', 'Magnus Carlsen', 'Aleksandra Goryachkina']} />
            <Row cells={['World Blitz', 'Magnus Carlsen', 'Bibisara Assaubayeva']} />
          </tbody>
        </table>
      </div>

      <Section title="Following it">
        <p>
          We will cover every day here, with a short report each evening and a full story on the day each title is decided,
          28 December for rapid and 30 December for blitz.
        </p>
        <p>
          After this event: <Link to={TATA_INDIA.to} className="text-link underline">{TATA_INDIA.name}</Link> in Kolkata, 7 to
          10 January, and <Link to={TATA_WIJK.to} className="text-link underline">{TATA_WIJK.name}</Link> in Wijk aan Zee,
          16 to 31 January.
        </p>
      </Section>

      <TopNav className="mt-10" />

      <section className="mt-12 border-t border-border pt-6 text-xs leading-6 text-muted-foreground">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Sources</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Format, schedule and prize fund: FIDE&rsquo;s regulations for the <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_open.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">open</a> and <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_women.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">women&rsquo;s</a> championships</li>
          <li>Entry lists: <a href="https://worldrapidandblitz.fide.com/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE World Rapid and Blitz Championships 2026</a> (lists read on 12 December 2026)</li>
          <li>2025 results: <a href="https://www.fide.com/carlsen-and-goryachkina-take-world-rapid-titles-in-doha/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE, rapid</a> and <a href="https://www.fide.com/magnus-carlsen-and-bibisara-assaubayeva-win-world-blitz-crowns/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE, blitz</a></li>
          <li>Past champions: <a href="https://www.chess.com/article/view/world-rapid-and-blitz-chess-champions" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Chess.com</a> and Wikipedia</li>
          <li>Photos: Carlsen by Miroslav.vajdic (<a href="https://commons.wikimedia.org/wiki/File:Magnus_Carlsen_at_Rapid_$_Blitz_2025.jpg" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Commons</a>, <a href="https://creativecommons.org/licenses/by/4.0/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>); the Bosphorus by SegLig (<a href="https://commons.wikimedia.org/wiki/File:Istanbul_skyline_01.jpg" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Commons</a>, <a href="https://creativecommons.org/licenses/by/4.0/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>); Assaubayeva by Yunfan Zhao / lichess.org (<a href="https://commons.wikimedia.org/wiki/File:Bibisara_Assaubayeva_2026_Olympiad.jpg" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>), resized</li>
        </ul>
      </section>
    </article>
  </div>
);

export default WorldRapidBlitz2026Preview;
