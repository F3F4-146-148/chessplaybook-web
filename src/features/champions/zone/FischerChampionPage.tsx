import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { parseGame } from '@/lib/game/gameModel';
import { portraitPath } from '@/config/championPortraits';
import { backendAPIClient } from '@/services/BackendAPIClient';
import { ChampionPuzzleBoard, ChampionPuzzleFrame, type ChampionPuzzle } from './ChampionPuzzleBoard';
import { Episodes } from './story/Episodes';
import { StoryText } from './story/StoryParts';
import { FISCHER_ESSAY } from './content/fischer/essay';
import { FISCHER_EVENTS } from './content/fischer/events';
import { FISCHER_CAREER, FISCHER_OPENINGS } from './content/fischer/numbers';
import { CareerChart, OpeningsList } from './InNumbers';
import { FISCHER_CHAPTERS, FISCHER_TOLD } from './content/fischer';
import { FISCHER_FAQ } from './content/fischer/faq';
import { useChampionPageEvents } from './championEvents';
import SeoHead from '@/components/SeoHead';
import './championZone.css';

/*
  BOBBY FISCHER'S PAGE, /champions/fischer (#654). Built as the dev mock (B2) and released with the owner's go,
  2026-12-09: a painted first screen with his puzzles in the board pages' glass panel, then the essay, the episodes of
  his life, his famous games told move by move, training, his record against champions, his numbers and every event.
  Figures are counted from our classical games; facts come from the fact logs (docs/Features Development/champion-facts).
*/
const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));
const ART = '/assets/images/champions/fischer-v1';
/** A painting at two sizes: the small file on phones, the large from 1024px wide (`.cz-art-sized`). */
const art = (small: string, large: string) =>
  ({ '--cz-art-s': `url(${ART}/${small}.webp)`, '--cz-art-l': `url(${ART}/${large}.webp)` }) as CSSProperties;

const RECORD = [
  { year: '1972', value: '12½-8½', label: 'Reykjavik' },
  { year: '1971', value: '6-0, 6-0', label: 'Candidates' },
  { year: '1963-64', value: '11 of 11', label: 'US title' },
];

// The told games, in the order of his life, each shown at the moment its card names (half-moves played).
const CARD_MOMENT: Record<string, number> = {
  'game-of-the-century-1956': 34,
  'fischer-larsen-1958': 43,
  'fischer-tal-1961': 51,
  'byrne-fischer-1963': 30,
  'fischer-petrosian-1971': 43,
  'reykjavik-1972-game-6': 81,
  'fischer-spassky-1992': 77,
};

// Games with no told page yet: the viewer opens at the moment shown. `index` is the game's place in
// /api/players/fischer/games, `ply` the half-moves played (read from production's list on 2026-12-08).
const PLAYED = [
  { who: 'Spassky - Fischer', index: 50, ply: 21, when: 'Reykjavik 1972, game 3', what: 'His first win against Spassky', fen: 'r1bqr1k1/pp1n1pbp/3p1np1/2pP4/4P3/2N5/PPQNBPPP/R1B2RK1 b - - 6 11', side: 'black' as const },
];

// The year line in the first screen: each year opens the episode it belongs to.
const RAIL = [
  { year: '1943', chapter: 'brooklyn-1943-1956' },
  { year: '1956', chapter: 'brooklyn-1943-1956' },
  { year: '1958', chapter: 'grandmaster-1957-1958' },
  { year: '1962', chapter: 'candidates-1959-1962' },
  { year: '1971', chapter: 'twenty-1968-1971' },
  { year: '1972', chapter: 'reykjavik-1972' },
  { year: '1992', chapter: 'never-defended-1972-1992' },
  { year: '2008', chapter: 'last-years-1992-2008' },
];

// `opponent` filters his games list (a substring of the opponent's name as the PGN spells it).
const VERSUS = [
  { name: 'Spassky', opponent: 'Spassky', w: 17, d: 28, l: 11 },
  { name: 'Petrosian', opponent: 'Petrosian', w: 8, d: 15, l: 4 },
  { name: 'Tal', opponent: 'Tal, M', w: 2, d: 5, l: 4 },
];

const GAMES_LIST = '/champions/fischer/games';

const half = (n: number) => `${Math.floor(n)}${n % 1 ? '½' : ''}`;

/* Every tournament and match (analysis v2, section 4, item 9): the main events first, all of them on request. */
function EventsTable() {
  const [all, setAll] = useState(false);
  const rows = all ? FISCHER_EVENTS : FISCHER_EVENTS.filter((e) => e.main);
  const games = FISCHER_EVENTS.reduce((n, e) => n + e.w + e.d + e.l, 0);
  return (
    <section className="cz-section" id="events">
      <span className="home-eyebrow">His career</span>
      <h2 className="cz-h2">Every tournament and match</h2>
      <p className="cz-note">His score in each event, counted from the {games} games of these events in our collection. For a few events we do not hold every round.</p>
      <div className="cz-events-wrap">
        <table className="cz-events">
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Event</th>
              <th scope="col" className="cz-num cz-wdl">Won</th>
              <th scope="col" className="cz-num cz-wdl">Drawn</th>
              <th scope="col" className="cz-num cz-wdl">Lost</th>
              <th scope="col" className="cz-num">Score</th>
              <th scope="col"><span className="sr-only">Games</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const n = e.w + e.d + e.l;
              return (
                <tr key={`${e.year}${e.name}`}>
                  <td className="cz-num">{e.year}</td>
                  <td>{e.name}</td>
                  <td className="cz-num cz-wdl">{e.w}</td>
                  <td className="cz-num cz-wdl">{e.d}</td>
                  <td className="cz-num cz-wdl">{e.l}</td>
                  <td className="cz-num">{half(e.w + e.d / 2)}/{n}</td>
                  <td>
                    <Link to={`${GAMES_LIST}?event=${encodeURIComponent(e.event)}&date-from=${e.year}&date-to=${e.year}&classical=1`} className="cz-events-link" aria-label={`${e.name} ${e.year}: the games`}>
                      Games <ChevronRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button type="button" className="home-btn home-btn-gold-line cz-events-more" aria-expanded={all} onClick={() => setAll((v) => !v)}>
        {all ? 'Main events only' : `All ${FISCHER_EVENTS.length} events`}
      </button>
    </section>
  );
}

/* His puzzles from the API (#654 B5). null while loading; none, or a failed request, offers a retry. */
function useFischerPuzzles() {
  const [puzzles, setPuzzles] = useState<ChampionPuzzle[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    setPuzzles(null);
    backendAPIClient.getChampionPuzzles('fischer')
      .then((list) => { setPuzzles(list); if (list.length === 0) setFailed(true); })
      .catch(() => { setFailed(true); setPuzzles([]); });
  }, []);
  useEffect(load, [load]);
  return { puzzles, failed, retry: load };
}



function MiniBoard({ fen, side }: { fen: string; side: 'white' | 'black' }) {
  return (
    <div className="aspect-square w-full">
      <Suspense fallback={<div className="aspect-square w-full rounded-md bg-muted" aria-hidden />}>
        <ChessBoard fen={fen} orientation={side} viewOnly coordinates={false} size="100%" />
      </Suspense>
    </div>
  );
}

// What the puzzle panel offers, under its title (owner, 2026-12-08: the line moved from the hero to the board).
const INTRO = 'Positions from games he won.';

/** The sections after the essay, linked from its top. */
const ON_PAGE: [string, string][] = [
  ['story', 'His story'], ['games', 'His most memorable games'], ['train', 'Train with him'],
  ['versus', 'Against other champions'], ['numbers', 'His career in numbers'], ['events', 'Every tournament and match'],
  ['questions', 'Questions'],
];

/* THE ESSAY FOLDS, AS THE EPISODES DO (owner, 2026-12-09: "you have the impression that there is a long text and
   that's it"). Folded, its opening shows and fades out; the rest stays in the page (clipped, not removed), so search
   engines read it all. A link reached by Tab opens it. Folding it again brings its top back into view. */
function EssayFold({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toggle = () => {
    setOpen((o) => {
      if (o) {
        const el = ref.current?.closest('section');
        if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
      }
      return !o;
    });
  };
  return (
    <>
      <div ref={ref} id="who-essay" className="cz-essay" data-open={open ? '' : undefined} onFocus={() => setOpen(true)}>
        {children}
      </div>
      <button type="button" className="home-btn home-btn-gold-line cz-essay-toggle" aria-expanded={open} aria-controls="who-essay" onClick={toggle}>
        {open ? 'Fold the essay' : 'Read the whole essay'}
        <ChevronDown className="cz-episode-chev h-5 w-5" aria-hidden />
      </button>
    </>
  );
}

export default function FischerChampionPage() {
  const { puzzles, failed, retry } = useFischerPuzzles();
  const toldCards = useMemo(() => FISCHER_TOLD.map((t) => {
    const parsed = parseGame(t.pgn);
    const plies = parsed.ok ? parsed.game.plies : [];
    const at = CARD_MOMENT[t.slug] ?? plies.length;
    const fen = plies[at - 1]?.fen ?? (parsed.ok ? parsed.game.startFen : '');
    const name = (x: string) => x.split(' ').slice(-1)[0];
    return { slug: t.slug, occasion: t.occasion, title: t.title, who: `${name(t.white)} - ${name(t.black)}`, fen, orientation: t.orientation };
  }), []);
  const pageRef = useRef<HTMLDivElement>(null);
  useChampionPageEvents(pageRef, 'fischer');
  return (
    <div className="cz-page" ref={pageRef}>
      <SeoHead routeKey="champions/fischer">
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.chessplaybook.com/' },
              { '@type': 'ListItem', position: 2, name: 'Champions', item: 'https://www.chessplaybook.com/champions/list' },
              { '@type': 'ListItem', position: 3, name: 'Bobby Fischer', item: 'https://www.chessplaybook.com/champions/fischer' },
            ],
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ProfilePage',
            mainEntity: {
              '@type': 'Person', name: 'Bobby Fischer', alternateName: 'Robert James Fischer',
              birthDate: '1943-03-09', birthPlace: 'Chicago', deathDate: '2008-01-17', deathPlace: 'Reykjavik',
              jobTitle: 'World Chess Champion (1972-1975)', nationality: 'United States',
            },
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FISCHER_FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
          })}
        </script>
      </SeoHead>
      {/* FIRST SCREEN: his painting, the name and the record over it, the puzzle in the board pages' glass panel. */}
      <section className="cz-hero" id="top">
        <div className="cz-hero-art cz-art-sized" style={art('hero-960', 'hero-1600')} aria-hidden />
        <div className="cz-hero-shade" aria-hidden />
        <div className="cz-hero-inner">
          <div className="cz-hero-id">
            <span className="home-eyebrow">11th World Champion · 1972-1975</span>
            <h1 className="cz-name">Bobby <span>Fischer</span></h1>
            <p className="cz-lead">He taught himself, beat the Soviet school on his own and won the World Championship in Reykjavik in 1972.</p>
            <div className="cz-chips">
              {RECORD.map((r) => (
                <div key={r.label} className="cz-chip">
                  <span className="cz-chip-value">{r.value}</span>
                  <span className="cz-chip-label">{r.label} {r.year}</span>
                </div>
              ))}
            </div>
            <ol className="cz-rail" aria-label="His life">
              {RAIL.map((r) => (
                <li key={r.year} data-current={r.year === '1972' || undefined}>
                  <a href={`#${r.chapter}`}><span />{r.year}</a>
                </li>
              ))}
            </ol>
          </div>
          <div className="home-glass cz-panel">
            {puzzles && puzzles.length > 0
              ? <ChampionPuzzleBoard puzzles={puzzles} champion="Fischer" slug="fischer" intro={INTRO} />
              : <ChampionPuzzleFrame champion="Fischer" failed={failed} onRetry={retry} intro={INTRO} />}
          </div>
        </div>
        <a href="#who" className="home-btn home-btn-gold-line cz-more"><span>His story, his games, his record</span><ChevronDown className="h-5 w-5" aria-hidden /></a>
      </section>

      <div className="cz-body">
        {/* WHO HE WAS: the essay a visitor reads first (analysis v2, section 4, item 2). */}
        <section className="cz-section" id="who">
          <span className="home-eyebrow">Who he was</span>
          <h2 className="cz-h2">Bobby Fischer, 1943-2008</h2>
          <p className="cz-byline">By Chess Playbook · Last reviewed {FISCHER_ESSAY.reviewed} · Every fact is in the episodes below, with its sources</p>
          {/* WHAT FOLLOWS, SAID BEFORE THE ESSAY (owner, 2026-12-09: "so people see his stats and numbers"). */}
          <nav className="cz-onpage" aria-label="On this page">
            <span className="cz-onpage-label">On this page</span>
            <ul>
              {ON_PAGE.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
            </ul>
          </nav>
          <EssayFold>
            <StoryText blocks={FISCHER_ESSAY.blocks} champion="fischer" level={3} />
          </EssayFold>
        </section>

        <section className="cz-section" id="story">
          <span className="home-eyebrow">His story</span>
          <h2 className="cz-h2">From Brooklyn to Reykjavik</h2>
          {/* The episodes of his life, read here (owner, 2026-12-08). Only written episodes are listed. */}
          <p className="cz-note">The episodes of his life, in order. Open one to read it here.</p>
          <Episodes chapters={FISCHER_CHAPTERS} told={FISCHER_TOLD} champion="fischer" />
        </section>

        <section className="cz-match cz-art-sized" data-theme="dark" style={art('match-800', 'match-1600')}>
          <div className="cz-match-shade" aria-hidden />
          <div className="cz-match-inner">
            <span className="home-eyebrow">Fischer defeats Spassky · Reykjavik 1972</span>
            <div className="cz-score">12½ - 8½</div>
            <p>He lost the first game and forfeited the second, then won the match.</p>
            <div className="cz-match-actions">
              <a href="#reykjavik-1972" className="home-btn home-btn-gold">Read the story</a>
              <Link to={`${GAMES_LIST}?opponent=Spassky&date-from=1972&date-to=1972`} className="home-btn home-btn-gold-line">Play through the match games</Link>
            </div>
          </div>
        </section>

        <section className="cz-section cz-has-art" id="games">
          <div className="cz-section-art cz-art-sized" style={art('v1956-800', 'v1956-1600')} aria-hidden />
          <span className="home-eyebrow">Games that made his name</span>
          {/* The whole collection beside the six (owner, 2026-12-08: "it looks like we only have these 6 games"). The
              count is the games API's total; the built page reads it. */}
          <div className="cz-head-row">
            <h2 className="cz-h2">His most memorable games</h2>
            <div className="cz-head-links">
              <Link to={GAMES_LIST} className="home-btn home-btn-gold-line">All 825 of his games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
              <Link to="/champions/fischer/best-games" className="home-btn home-btn-ghost">His best games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
            </div>
          </div>
          <div className="cz-games">
            {toldCards.map((g) => (
              <article key={g.slug} className="cz-card cz-game">
                <span className="cz-card-label">{g.occasion}</span>
                <div className="cz-game-row">
                  <MiniBoard fen={g.fen} side={g.orientation} />
                  <div className="cz-card-rows">
                    <span className="cz-card-strong">{g.who}</span>
                    <span className="cz-card-muted">{g.title}</span>
                  </div>
                </div>
                <a href={`#${g.slug}`} className="cz-card-foot">The game told move by move <ChevronRight className="h-4 w-4" aria-hidden /></a>
              </article>
            ))}
            {PLAYED.map((g) => (
              <article key={g.who + g.when} className="cz-card cz-game">
                <span className="cz-card-label">{g.when}</span>
                <div className="cz-game-row">
                  <MiniBoard fen={g.fen} side={g.side} />
                  <div className="cz-card-rows">
                    <span className="cz-card-strong">{g.who}</span>
                    <span className="cz-card-muted">{g.what}</span>
                  </div>
                </div>
                <Link to={`${GAMES_LIST}/${g.index}?ply=${g.ply}`} className="cz-card-foot">Play through <ChevronRight className="h-4 w-4" aria-hidden /></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="cz-section" id="train">
          <span className="home-eyebrow">Train with him</span>
          <h2 className="cz-h2">Learn from his games</h2>
          <div className="cz-train">
            <article className="cz-card">
              <span className="cz-card-label">Puzzles</span>
              <span className="cz-card-strong">Solve his positions</span>
              <span className="cz-card-muted">Moments from games he won. Find the moves he played.</span>
              <a href="#top" className="cz-card-foot">Solve a puzzle <ChevronRight className="h-4 w-4" aria-hidden /></a>
            </article>
            <article className="cz-card">
              <span className="cz-card-label">Champion Challenge</span>
              <span className="cz-card-strong">Play his move</span>
              <span className="cz-card-muted">Positions from his games. Choose your move, then see what Fischer played and why.</span>
              <Link to="/champion-challenge/fischer" className="cz-card-foot">Start the challenge <ChevronRight className="h-4 w-4" aria-hidden /></Link>
            </article>
            <article className="cz-card">
              <span className="cz-card-label">Coming soon</span>
              <span className="cz-card-strong">Play Fischer's openings</span>
              <span className="cz-card-muted">A game against the Master, playing the openings Fischer played.</span>
              <Link to="/play" className="cz-card-foot">Play the Master now <ChevronRight className="h-4 w-4" aria-hidden /></Link>
            </article>
          </div>
        </section>

        <section className="cz-section cz-has-art" id="versus">
          <div className="cz-section-art cz-art-sized" style={art('v1971-800', 'v1971-1600')} aria-hidden />
          <span className="home-eyebrow">Against other champions</span>
          <h2 className="cz-h2">How he did against them</h2>
          <p className="cz-note">Classical games in our collection, 1955 to 1992.</p>
          {/* The record as a gold ring around the opponent, his share of the points (owner's pick of four, 2026-12-08). */}
          <div className="cz-versus">
            {VERSUS.map((v) => {
              const n = v.w + v.d + v.l;
              const share = (v.w + v.d / 2) / n;
              const r = 40, c = 2 * Math.PI * r;
              return (
                <article key={v.name} className="cz-card cz-vs">
                  <span className="cz-card-label">Against {v.name}</span>
                  <div className="cz-vb">
                    <div className="cz-vb-ring">
                      <svg viewBox="0 0 96 96" aria-hidden>
                        <circle cx="48" cy="48" r={r} className="cz-vb-track" />
                        <circle cx="48" cy="48" r={r} className="cz-vb-arc" strokeDasharray={`${c * share} ${c}`} />
                      </svg>
                      <img src={`/${portraitPath(v.name)}`} alt="" width={64} height={64} />
                    </div>
                    <div className="cz-vb-text">
                      <b>{Math.round(share * 100)}%</b>
                      <span>of the points to Fischer</span>
                      <small>{v.w} won, {v.d} drawn, {v.l} lost</small>
                    </div>
                  </div>
                  <Link to={`${GAMES_LIST}?opponent=${encodeURIComponent(v.opponent)}&classical=1`} className="cz-card-foot"><span className="cz-card-muted">{n} classical games</span>View the games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
                </article>
              );
            })}
          </div>
        </section>


        {/* IN NUMBERS: his results by year and the openings he played most (analysis v2, section 4, item 8). */}
        <section className="cz-section" id="numbers">
          <span className="home-eyebrow">In numbers</span>
          <h2 className="cz-h2">His career in his games</h2>
          <p className="cz-note">Counted from his classical games in our collection.</p>
          <CareerChart years={FISCHER_CAREER} champion="Fischer" />
          <h3 className="cz-h3">The openings he played most</h3>
          <OpeningsList openings={FISCHER_OPENINGS} gamesList={GAMES_LIST} />
        </section>

        <EventsTable />

        {/* QUESTIONS (#654 B12): new ones, /games asks its own. The JSON-LD above reads the same list. */}
        <section className="cz-section" id="questions">
          <span className="home-eyebrow">Questions</span>
          <h2 className="cz-h2">Questions about Bobby Fischer</h2>
          <div className="cz-faq">
            {FISCHER_FAQ.map(({ q, a }) => (
              <div key={q}>
                <h3 className="cz-faq-q">{q}</h3>
                <p className="cz-faq-a">{a}</p>
              </div>
            ))}
          </div>
        </section>

        <nav className="cz-nextprev" aria-label="Other champions">
          <Link to="/champions/spassky/games" className="home-glass cz-np">
            <ChevronLeft className="h-5 w-5 text-link" aria-hidden />
            <img src={`/${portraitPath('Spassky')}`} alt="" width={64} height={64} />
            <span><small>The 10th champion</small>Boris Spassky</span>
          </Link>
          <Link to="/champions/karpov/games" className="home-glass cz-np cz-np-next">
            <span><small>The 12th champion</small>Anatoly Karpov</span>
            <img src={`/${portraitPath('Karpov')}`} alt="" width={64} height={64} />
            <ChevronRight className="h-5 w-5 text-link" aria-hidden />
          </Link>
        </nav>
      </div>
    </div>
  );
}
