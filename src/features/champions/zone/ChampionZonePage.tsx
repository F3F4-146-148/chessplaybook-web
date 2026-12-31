import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { parseGame } from '@/lib/game/gameModel';
import { portraitPath } from '@/config/championPortraits';
import { backendAPIClient } from '@/services/BackendAPIClient';
import { ChampionPuzzleBoard, ChampionPuzzleFrame, type ChampionPuzzle } from './ChampionPuzzleBoard';
import { Episodes } from './story/Episodes';
import { StoryText } from './story/StoryParts';
import { CareerChart, OpeningsList } from './InNumbers';
import type { ArtPair, ChampionZoneContent } from './championZoneContent';
import { useChampionPageEvents } from './championEvents';
import SeoHead from '@/components/SeoHead';
import './championZone.css';

/*
  A CHAMPION'S PAGE, /champions/<slug> (#654). Built for Bobby Fischer (released 2026-12-09) and shared since the
  Carlsen plan's B0: a painted first screen with his puzzles in the board pages' glass panel, then the essay, the
  episodes of his life, his famous games told move by move, training, his record against champions, his numbers and
  every event. Everything that names a champion is his content object (content/<slug>/page.ts).
*/
const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));
/** A painting at two sizes: the small file on phones, the large from 1024px wide (`.cz-art-sized`). */
const art = (folder: string, [small, large]: ArtPair) =>
  ({ '--cz-art-s': `url(/assets/images/champions/${folder}/${small}.webp)`, '--cz-art-l': `url(/assets/images/champions/${folder}/${large}.webp)` }) as CSSProperties;

const half = (n: number) => `${Math.floor(n)}${n % 1 ? '½' : ''}`;

/* Every tournament and match (analysis v2, section 4, item 9): the main events first, all of them on request. */
function EventsTable({ events, gamesList }: { events: ChampionZoneContent['events']; gamesList: string }) {
  const [all, setAll] = useState(false);
  const rows = all ? events : events.filter((e) => e.main);
  const games = events.reduce((n, e) => n + e.w + e.d + e.l, 0);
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
                    <Link to={`${gamesList}#event=${encodeURIComponent(e.event)}&date-from=${e.year}&date-to=${e.year}&classical=1`} className="cz-events-link" aria-label={`${e.name} ${e.year}: the games`}>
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
        {all ? 'Main events only' : `All ${events.length} events`}
      </button>
    </section>
  );
}

/* His puzzles from the API (#654 B5). null while loading; none, or a failed request, offers a retry. */
function useChampionPuzzles(slug: string) {
  const [puzzles, setPuzzles] = useState<ChampionPuzzle[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    setPuzzles(null);
    backendAPIClient.getChampionPuzzles(slug)
      .then((list) => { setPuzzles(list); if (list.length === 0) setFailed(true); })
      .catch(() => { setFailed(true); setPuzzles([]); });
  }, [slug]);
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

export default function ChampionZonePage({ content: c }: { content: ChampionZoneContent }) {
  const { puzzles, failed, retry } = useChampionPuzzles(c.slug);
  const GAMES_LIST = `/champions/${c.slug}/games`;
  const toldCards = useMemo(() => c.story.told.map((t) => {
    const parsed = parseGame(t.pgn);
    const plies = parsed.ok ? parsed.game.plies : [];
    const at = c.cardMoment[t.slug] ?? plies.length;
    const fen = plies[at - 1]?.fen ?? (parsed.ok ? parsed.game.startFen : '');
    const name = (x: string) => x.split(' ').slice(-1)[0];
    return { slug: t.slug, occasion: t.occasion, title: t.title, who: t.cardWho ?? `${name(t.white)} - ${name(t.black)}`, fen, orientation: t.orientation };
  }), [c]);
  const pageRef = useRef<HTMLDivElement>(null);
  useChampionPageEvents(pageRef, c.slug);
  return (
    <div className="cz-page" ref={pageRef}>
      <SeoHead routeKey={c.routeKey}>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.chessplaybook.com/' },
              { '@type': 'ListItem', position: 2, name: 'Champions', item: 'https://www.chessplaybook.com/champions/list' },
              { '@type': 'ListItem', position: 3, name: c.fullName, item: `https://www.chessplaybook.com/champions/${c.slug}` },
            ],
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            // A Person, not a ProfilePage: Google keeps ProfilePage for a person "affiliated with the overall website"
            // (SEO audit analysis F2, 2026-12-11); a champion is the page's subject, not one of ours.
            '@type': 'Person',
            ...c.person,
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: c.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
          })}
        </script>
      </SeoHead>
      {/* FIRST SCREEN: his painting, the name and the record over it, the puzzle in the board pages' glass panel. */}
      <section className="cz-hero" id="top">
        <div className="cz-hero-art cz-art-sized" style={art(c.art.folder, c.art.hero)} aria-hidden />
        <div className="cz-hero-shade" aria-hidden />
        <div className="cz-hero-inner">
          <div className="cz-hero-id">
            <span className="home-eyebrow">{c.hero.eyebrow}</span>
            <h1 className="cz-name">{c.heading[0]} <span>{c.heading[1]}</span></h1>
            <p className="cz-lead">{c.hero.lead}</p>
            <div className="cz-chips">
              {c.hero.record.map((r) => (
                <div key={r.label} className="cz-chip">
                  <span className="cz-chip-value">{r.value}</span>
                  <span className="cz-chip-label">{r.label} {r.year}</span>
                </div>
              ))}
            </div>
            <ol className="cz-rail" aria-label="His life">
              {c.hero.rail.map((r) => (
                <li key={r.year} data-current={r.year === c.hero.current || undefined}>
                  <a href={`#${r.chapter}`}><span />{r.year}</a>
                </li>
              ))}
            </ol>
          </div>
          <div className="home-glass cz-panel">
            {puzzles && puzzles.length > 0
              ? <ChampionPuzzleBoard puzzles={puzzles} champion={c.name} slug={c.slug} intro={c.puzzleIntro} />
              : <ChampionPuzzleFrame champion={c.name} failed={failed} onRetry={retry} intro={c.puzzleIntro} />}
          </div>
        </div>
        <a href="#who" className="home-btn home-btn-gold-line cz-more"><span>{c.hero.more}</span><ChevronDown className="h-5 w-5" aria-hidden /></a>
      </section>

      <div className="cz-body">
        {c.latest && (
          <section className="cz-section cz-latest" id="latest" aria-labelledby="cz-latest-event">
            <span className="home-eyebrow">{c.latest.eyebrow}</span>
            <div className="cz-latest-head">
              <h2 className="cz-latest-event" id="cz-latest-event">{c.latest.event}</h2>
              {c.latest.when && <span className="cz-latest-when">{c.latest.when}</span>}
            </div>
            <p className="cz-latest-text">{c.latest.text}</p>
            {c.latest.next && (
              <dl className="cz-latest-next">
                {c.latest.next.map((n) => (
                  <div key={n.what}>
                    <dt><span className="cz-latest-when">{n.when}</span>{n.to ? <Link to={n.to}>{n.what}</Link> : <strong>{n.what}</strong>}</dt>
                    <dd>{n.text}</dd>
                  </div>
                ))}
              </dl>
            )}
            {c.latest.result && <p className="cz-latest-text">{c.latest.result}</p>}
            <p className="cz-latest-foot">
              <Link to={c.latest.link.to}>{c.latest.link.label}<ChevronRight className="inline h-4 w-4" aria-hidden /></Link>
              <span className="cz-latest-updated">Updated {c.latest.updated}</span>
            </p>
            {c.latest.sources && (
              <p className="cz-latest-sources">
                Sources:{' '}
                {c.latest.sources.map((s, i) => (
                  <span key={s.href}>{i > 0 && ' · '}<a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></span>
                ))}
              </p>
            )}
          </section>
        )}
        {/* WHO HE WAS: the essay a visitor reads first (analysis v2, section 4, item 2). "Who he is" for a living champion
            (owner, 2026-12-10), read from his structured data: a death date makes it the past. */}
        <section className="cz-section" id="who">
          <span className="home-eyebrow">{c.person.deathDate ? 'Who he was' : 'Who he is'}</span>
          <h2 className="cz-h2">{c.essay.title}</h2>
          <p className="cz-byline">By Chess Playbook · Last reviewed {c.essay.reviewed} · Every fact is in the episodes below, with its sources</p>
          {/* WHAT FOLLOWS, SAID BEFORE THE ESSAY (owner, 2026-12-09: "so people see his stats and numbers"). */}
          <nav className="cz-onpage" aria-label="On this page">
            <span className="cz-onpage-label">On this page</span>
            <ul>
              {ON_PAGE.map(([id, label]) => <li key={id}><a href={`#${id}`}>{id === 'versus' && c.versusLabel ? c.versusLabel : label}</a></li>)}
            </ul>
          </nav>
          <EssayFold>
            <StoryText blocks={c.essay.blocks} champion={c.slug} level={3} />
          </EssayFold>
        </section>

        <section className="cz-section" id="story">
          <span className="home-eyebrow">His story</span>
          <h2 className="cz-h2">{c.story.title}</h2>
          {/* The episodes of his life, read here (owner, 2026-12-08). Only written episodes are listed. */}
          <p className="cz-note">The episodes of his life, in order. Open one to read it here.</p>
          <Episodes chapters={c.story.chapters} told={c.story.told} champion={c.slug} />
        </section>

        <section className="cz-match cz-art-sized" data-theme="dark" style={art(c.art.folder, c.art.match)}>
          <div className="cz-match-shade" aria-hidden />
          <div className="cz-match-inner">
            <span className="home-eyebrow">{c.match.eyebrow}</span>
            <div className="cz-score">{c.match.score}</div>
            <p>{c.match.text}</p>
            <div className="cz-match-actions">
              <a href={`#${c.match.story}`} className="home-btn home-btn-gold">Read the story</a>
              <Link to={`${GAMES_LIST}#${c.match.gamesQuery}`} className="home-btn home-btn-gold-line">Play through the match games</Link>
            </div>
          </div>
        </section>

        <section className="cz-section cz-has-art" id="games">
          <div className="cz-section-art cz-art-sized" style={art(c.art.folder, c.art.games)} aria-hidden />
          <span className="home-eyebrow">Games that made his name</span>
          {/* The whole collection beside the six (owner, 2026-12-08: "it looks like we only have these 6 games"). The
              count is the games API's total; the built page reads it. */}
          <div className="cz-head-row">
            <h2 className="cz-h2">His most memorable games</h2>
            <div className="cz-head-links">
              <Link to={GAMES_LIST} className="home-btn home-btn-gold-line">All {c.gamesTotal} of his games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
              <Link to={`/champions/${c.slug}/best-games`} className="home-btn home-btn-ghost">His best games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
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
            {c.played.map((g) => (
              <article key={g.who + g.when} className="cz-card cz-game">
                <span className="cz-card-label">{g.when}</span>
                <div className="cz-game-row">
                  <MiniBoard fen={g.fen} side={g.side} />
                  <div className="cz-card-rows">
                    <span className="cz-card-strong">{g.who}</span>
                    <span className="cz-card-muted">{g.what}</span>
                  </div>
                </div>
                <Link to={`${GAMES_LIST}#game=${g.id}&ply=${g.ply}`} className="cz-card-foot">Play through <ChevronRight className="h-4 w-4" aria-hidden /></Link>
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
              <span className="cz-card-muted">Positions from his games. Choose your move, then see what {c.name} played and why.</span>
              <Link to={`/champion-challenge/${c.slug}`} className="cz-card-foot">Start the challenge <ChevronRight className="h-4 w-4" aria-hidden /></Link>
            </article>
            <article className="cz-card">
              <span className="cz-card-label">{c.play.label}</span>
              <span className="cz-card-strong">{c.play.strong}</span>
              <span className="cz-card-muted">{c.play.muted}</span>
              <Link to={c.play.to} className="cz-card-foot">{c.play.foot} <ChevronRight className="h-4 w-4" aria-hidden /></Link>
            </article>
          </div>
        </section>

        <section className="cz-section cz-has-art" id="versus">
          <div className="cz-section-art cz-art-sized" style={art(c.art.folder, c.art.versus)} aria-hidden />
          <span className="home-eyebrow">{c.versusLabel ?? 'Against other champions'}</span>
          <h2 className="cz-h2">How he did against them</h2>
          <p className="cz-note">{c.versusNote}</p>
          {/* The record as a gold ring around the opponent, his share of the points (owner's pick of four, 2026-12-08). */}
          <div className="cz-versus">
            {c.versus.map((v) => {
              const n = v.w + v.d + v.l;
              const share = (v.w + v.d / 2) / n;
              const r = 40, circ = 2 * Math.PI * r;
              return (
                <article key={v.name} className="cz-card cz-vs">
                  <span className="cz-card-label">Against {v.name}</span>
                  <div className="cz-vb">
                    <div className="cz-vb-ring">
                      <svg viewBox="0 0 96 96" aria-hidden>
                        <circle cx="48" cy="48" r={r} className="cz-vb-track" />
                        <circle cx="48" cy="48" r={r} className="cz-vb-arc" strokeDasharray={`${circ * share} ${circ}`} />
                      </svg>
                      {v.initial
                        ? <span className="cz-vb-initial" aria-hidden>{v.name[0]}</span>
                        : <img src={`/${portraitPath(v.name)}`} alt={v.name} aria-hidden width={64} height={64} />}
                    </div>
                    <div className="cz-vb-text">
                      <b>{Math.round(share * 100)}%</b>
                      <span>of the points to {c.name}</span>
                      <small>{v.w} won, {v.d} drawn, {v.l} lost</small>
                    </div>
                  </div>
                  <Link to={`${GAMES_LIST}#opponent=${encodeURIComponent(v.opponent)}&classical=1`} className="cz-card-foot"><span className="cz-card-muted">{n} classical games</span>View the games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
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
          <CareerChart years={c.career} champion={c.name} />
          <h3 className="cz-h3">The openings he played most</h3>
          <OpeningsList openings={c.openings} gamesList={GAMES_LIST} />
        </section>

        <EventsTable events={c.events} gamesList={GAMES_LIST} />

        {/* QUESTIONS (#654 B12): new ones, /games asks its own. The JSON-LD above reads the same list. */}
        <section className="cz-section" id="questions">
          <span className="home-eyebrow">Questions</span>
          <h2 className="cz-h2">Questions about {c.fullName}</h2>
          <div className="cz-faq">
            {c.faq.map(({ q, a }) => (
              <div key={q}>
                <h3 className="cz-faq-q">{q}</h3>
                <p className="cz-faq-a">{a}</p>
              </div>
            ))}
          </div>
        </section>

        <nav className="cz-nextprev" aria-label="Other champions">
          <Link to={c.prev.to} className="home-glass cz-np">
            <ChevronLeft className="h-5 w-5 text-link" aria-hidden />
            <img src={`/${portraitPath(c.prev.portrait)}`} alt={c.prev.name} aria-hidden width={64} height={64} />
            <span><small>{c.prev.ordinal}</small>{c.prev.name}</span>
          </Link>
          {c.next && (
            <Link to={c.next.to} className="home-glass cz-np cz-np-next">
              <span><small>{c.next.ordinal}</small>{c.next.name}</span>
              <img src={`/${portraitPath(c.next.portrait)}`} alt={c.next.name} aria-hidden width={64} height={64} />
              <ChevronRight className="h-5 w-5 text-link" aria-hidden />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
