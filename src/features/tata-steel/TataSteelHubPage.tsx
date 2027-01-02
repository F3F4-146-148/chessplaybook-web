import { lazy, Suspense, useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { RelayLive } from '@/features/world-rapid-blitz/RelayLive';
import { useHubLayerEvent, useLayerAddress } from '@/features/game-layer/useLayerAddress';
import { parseTournamentGame, tournamentGameKey } from '@/components/tournament-template/tournamentLayerKeys';
import { lazyRetry } from '@/app/prerenderable';
import { renderNow } from '@/app/buildClock';
import {
  AROUND_THE_BOARDS, CHALLENGERS, HISTORY_PATH, HUB_PATH, LAST_YEAR_UNTIL, MASTERS, OFFICIAL, RELAY_EVENT_TATA, RELAY_LAST_YEAR, ROUND_DAYS, TATA_QUESTIONS, type Entrant,
} from './edition2027';
import '@/features/champions/zone/championZone.css';
import './tataSteel.css';

/* A game opens over the hub at #game=<roundId>.<gameId>; its board and poll load only then. */
const RelayGameLayer = lazy(() => lazyRetry(() =>
  import('@/features/world-rapid-blitz/RelayGameLayer').then((m) => ({ default: m.RelayGameLayer }))));

/*
  THE TATA STEEL CHESS TOURNAMENT HUB, /tata-steel-chess-tournament (#991, plan A3). One permanent address for the
  tournament (analysis 7.4): the 2027 edition now, the next one from February. The history story's look, calm and
  long-form (the owner's brief: relaxed, more than the chess). At its head the amateurs in the hall, the people who
  come back every January (owner, 22 Dec 2026). Every board and the standings from Lichess's broadcast through our
  relay (event tata-steel-2027), the schedule, both groups, what a visitor can do, and the story since 1938. Facts in
  edition2027.ts, with where they were read.
*/
const DIR = '/assets/images/tata-steel-v1/';
const hero = {
  '--cz-art-s': `url(${DIR}amateurs-hall-800.webp)`,
  '--cz-art-l': `url(${DIR}amateurs-hall-1600.webp)`,
} as CSSProperties;

const FACTS = [
  { value: '16 Jan', label: 'First round' },
  { value: '13', label: 'Rounds' },
  { value: '28', label: 'Grandmasters' },
];

const OFFICIAL_RESULTS = { href: OFFICIAL.masters, owner: 'The organisers\u2019', label: 'official results', site: 'the tournament\u2019s own site' };

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SportsEvent',
  name: 'Tata Steel Chess Tournament 2027',
  description: 'The 89th Tata Steel Chess Tournament, the Masters and Challengers round robins and the amateur events, in Wijk aan Zee from 15 to 31 January 2027.',
  startDate: '2027-01-15',
  endDate: '2027-01-31',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'De Moriaan',
    address: { '@type': 'PostalAddress', streetAddress: 'Dorpsduinen 4', postalCode: '1949 EG', addressLocality: 'Wijk aan Zee', addressCountry: 'NL' },
  },
  organizer: { '@type': 'Organization', name: 'Tata Steel Chess Tournament', url: OFFICIAL.home },
  sport: 'Chess',
  image: [`https://www.chessplaybook.com${DIR}amateurs-hall-1600.webp`],
  performer: MASTERS.map((p) => ({ '@type': 'Person', name: p.name })),
  url: `https://www.chessplaybook.com${HUB_PATH}`,
};

const PLAYED = ROUND_DAYS.filter((d) => d.round !== null);
const first = PLAYED[0];
const last = PLAYED[PLAYED.length - 1];
const REST = ROUND_DAYS.filter((d) => d.round === null).map((d) => d.date.split(' ')[0]);
const restDays = `${REST.slice(0, -1).join(', ')} and ${REST[REST.length - 1]} January`;

function Field({ title, players, note, href }: { title: string; players: Entrant[]; note: string; href: string }) {
  return (
    <div className="tsh-field">
      <h3 className="tsh-h3">{title}</h3>
      <div className="cz-events-wrap">
        <table className="cz-events">
          <thead>
            <tr>
              <th scope="col">Player</th>
              <th scope="col">Country</th>
              <th scope="col" className="cz-num">Rating</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.name}>
                <td>
                  {p.name}
                  {p.note && <span className="tsh-player-note">{p.note}</span>}
                </td>
                <td>{p.country}</td>
                <td className="cz-num">{p.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="cz-note">
        {note}{' '}
        <a href={href} className="tsh-out" target="_blank" rel="noopener noreferrer">The organisers&rsquo; page<ExternalLink className="h-3.5 w-3.5" aria-hidden /></a>
      </p>
    </div>
  );
}

export default function TataSteelHubPage() {
  const layer = useLayerAddress();
  const { open, close } = layer;
  const game = parseTournamentGame(layer.params.get('game'));
  const openGame = useCallback((roundId: string, gameId: string, review?: boolean) => open({ game: tournamentGameKey(roundId, gameId), review: review ? '1' : null }), [open]);
  const closeGame = useCallback(() => close(['game', 'review']), [close]);
  useHubLayerEvent(RELAY_EVENT_TATA, 'game', game ? tournamentGameKey(game.roundId, game.gameId) : null);

  // The first render reads the build's time, as the built page did; then the real one, every minute, so an open page moves on.
  const [now, setNow] = useState(() => renderNow().getTime());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="cz-page tsh-page">
      <SeoHead routeKey="tata-steel-chess-tournament">
        <script type="application/ld+json">{JSON.stringify(JSON_LD)}</script>
      </SeoHead>

      <section className="cz-hero tsh-hero tsh-hub-hero" id="top">
        <div className="cz-hero-art cz-art-sized" style={hero} aria-hidden />
        <div className="cz-hero-shade" aria-hidden />
        <div className="cz-hero-inner">
          <div className="cz-hero-id">
            <span className="home-eyebrow">The 89th edition &middot; Wijk aan Zee, 15 to 31 January 2027</span>
            <h1 className="cz-name">Tata Steel Chess <span>2027</span></h1>
            <p className="cz-lead">
              Fourteen grandmasters in the Masters, fourteen in the Challengers, and the amateurs in the same hall by the
              dunes. Thirteen rounds from 16 to 31 January, with every board and the standings on this page as the games
              are played.
            </p>
            <div className="cz-chips">
              {FACTS.map((f) => (
                <div key={f.label} className="cz-chip">
                  <span className="cz-chip-value">{f.value}</span>
                  <span className="cz-chip-label">{f.label}</span>
                </div>
              ))}
            </div>
            <Link to={HISTORY_PATH} className="home-btn home-btn-gold tsh-now">
              The story since 1938 <ChevronRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </div>
        <a href="#live" className="home-btn home-btn-gold-line cz-more"><span>Boards and standings</span><ChevronDown className="h-5 w-5" aria-hidden /></a>
      </section>

      <div className="cz-body">
        <section className="cz-section" id="when" aria-labelledby="when-h">
          <span className="home-eyebrow">Dates and place</span>
          <h2 className="cz-h2" id="when-h">When is Tata Steel Chess 2027?</h2>
          <p className="cz-note tsh-prose">
            Tata Steel Chess 2027 is from 15 to 31 January 2027 in Wijk aan Zee, in the Netherlands. The grandmasters play
            thirteen rounds. Round 1 is on Saturday {first.date} at {first.cet} local time ({first.utc} UTC), and the last
            round is on Sunday {last.date} at {last.cet} ({last.utc} UTC). The rest days are {restDays}.
          </p>
          <p className="cz-note tsh-prose">
            The games are played in De Moriaan, the village hall. Entry is free, but visitors must register first.
          </p>
          <p className="cz-note tsh-prose">
            The rapid and blitz event in Kolkata, from 7 to 10 January, is a different tournament:{' '}
            <Link to="/events/tata-steel-chess-india" className="tsh-out">Tata Steel Chess India 2027</Link>.
          </p>
        </section>

        <section className="cz-section" id="live" aria-labelledby="live-h">
          <span className="home-eyebrow">Masters and Challengers</span>
          <h2 className="cz-h2" id="live-h">Every board and the standings</h2>
          <div className="tsh-live">
            <RelayLive
              onOpenGame={openGame}
              event={RELAY_EVENT_TATA}
              before="Every board of the Masters and the Challengers, and the standings, appear here close to live from the first round on Saturday 16 January at 14:00 in Wijk aan Zee (13:00 UTC)."
              official={OFFICIAL_RESULTS}
              findExample="Giri, NED..."
            />
          </div>
        </section>

        {now < LAST_YEAR_UNTIL && (
          <section className="cz-section" id="last-year" aria-labelledby="last-year-h" data-last-year>
            <span className="home-eyebrow">January 2026</span>
            <h2 className="cz-h2" id="last-year-h">Last year&rsquo;s games: Tata Steel Chess 2026</h2>
            <p className="cz-note tsh-prose">
              These games were played in 2026. Open any of them to play through the moves and see its review. The 2027
              boards take their place when play begins.
            </p>
            <div className="tsh-live">
              <RelayLive
                onOpenGame={openGame}
                event={RELAY_LAST_YEAR}
                year={2026}
                before="The games of Tata Steel Chess 2026 appear here."
                official={OFFICIAL_RESULTS}
                findExample="Giri, NED..."
              />
            </div>
          </section>
        )}

        <section className="cz-section" id="schedule" aria-labelledby="schedule-h">
          <span className="home-eyebrow">16 to 31 January</span>
          <h2 className="cz-h2" id="schedule-h">What time does each round start?</h2>
          <p className="cz-note tsh-prose">
            Every round starts at 14:00 in Wijk aan Zee (13:00 UTC), except the last one, which starts at 12:00 (11:00 UTC).
            Both groups play on the same days.
          </p>
          <p className="cz-note tsh-prose">
            Rounds 1 to 5 are from 16 to 20 January, rounds 6 to 8 from 22 to 24, rounds 9 and 10 on 26 and 27, and rounds
            11 to 13 from 29 to 31 January.
          </p>
        </section>

        <section className="cz-section" id="players" aria-labelledby="players-h">
          <span className="home-eyebrow">The two groups</span>
          <h2 className="cz-h2" id="players-h">Who is playing in Tata Steel Chess 2027?</h2>
          <p className="cz-note tsh-prose">
            Fourteen grandmasters play in the Masters: {MASTERS.slice(0, -1).map((p) => p.name).join(', ')} and{' '}
            {MASTERS[MASTERS.length - 1].name}. Abdusattorov won in 2026 and defends his title. Fourteen more play in the
            Challengers.
          </p>
          <p className="cz-note tsh-prose">
            Two round robins of fourteen: everyone plays everyone once. Sindarov and Firouzja were announced for the
            Masters and withdrew, and So, Erigaisi and Maghsoodloo joined. The winner of the Challengers is usually
            invited to the next year&rsquo;s Masters, as Andy Woodward is this year.
          </p>
          <div className="tsh-fields">
            <Field title="Masters" players={MASTERS} href={OFFICIAL.masters} note="Ratings from FIDE’s list of January 2027." />
            <Field title="Challengers" players={CHALLENGERS} href={OFFICIAL.challengers} note="Ratings from FIDE’s list of January 2027." />
          </div>
        </section>

        <section className="cz-section" id="visit" aria-labelledby="visit-h">
          <span className="home-eyebrow">For visitors and amateur players</span>
          <h2 className="cz-h2" id="visit-h">Around the boards</h2>
          <p className="cz-note tsh-prose">
            The games are played in De Moriaan, the village hall at Dorpsduinen 4, and anyone may come and watch on every
            playing day. Entry is free, but visitors must register first on the{' '}
            <a href={OFFICIAL.visitors} className="tsh-out" target="_blank" rel="noopener noreferrer">organisers&rsquo; visitor page<ExternalLink className="h-3.5 w-3.5" aria-hidden /></a>.
          </p>
          <ul className="tsh-cards">
            {AROUND_THE_BOARDS.map((e) => (
              <li key={e.what}>
                <a href={e.href} className="tsh-card" target="_blank" rel="noopener noreferrer">
                  <span className="tsh-card-when">{e.when}</span>
                  <span className="tsh-card-what">{e.what}<ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden /></span>
                  <span className="tsh-card-text">{e.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="cz-section" id="questions" aria-labelledby="questions-h">
          <span className="home-eyebrow">Questions</span>
          <h2 className="cz-h2" id="questions-h">Questions about Tata Steel Chess 2027</h2>
          <div className="cz-faq">
            {TATA_QUESTIONS.map(({ q, a }) => (
              <div key={q}>
                <h3 className="cz-faq-q">{q}</h3>
                <p className="cz-faq-a">{a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cz-section" id="story" aria-labelledby="story-h">
          <span className="home-eyebrow">1938 to today</span>
          <h2 className="cz-h2" id="story-h">The Wimbledon of Chess</h2>
          <Link to={HISTORY_PATH} className="tsh-story">
            <img
              src={`${DIR}flags-old-church-800.webp`}
              srcSet={`${DIR}flags-old-church-800.webp 800w, ${DIR}flags-old-church-1600.webp 1600w`}
              sizes="(min-width: 1024px) 420px, 100vw"
              alt="The tournament's flags on the dunes in front of the old church of Wijk aan Zee"
              loading="lazy"
              className="tsh-story-img"
            />
            <span className="tsh-story-text">
              <span className="tsh-card-what"><BookOpen className="h-5 w-5 shrink-0" aria-hidden />The story in eleven chapters</span>
              <span className="tsh-card-text">
                How a weekend tournament for the chess players of a steelworks became the one every great player has wanted
                to win, and the one thousands of amateurs come back to every January. With every winner since 1938.
              </span>
            </span>
          </Link>
        </section>

        <section className="cz-section tsh-sources" aria-labelledby="sources-h">
          <h2 className="tsh-h3" id="sources-h">Sources</h2>
          <ul>
            <li>The schedule, the venue and the events around the boards: the organisers&rsquo; <a href={OFFICIAL.programme} target="_blank" rel="noopener noreferrer">event programme</a> (read on 22 December 2026)</li>
            <li>The line-ups: the organisers&rsquo; announcements of 13 November and 14 December 2026</li>
            <li>Ratings: <a href="https://ratings.fide.com/" target="_blank" rel="noopener noreferrer">FIDE</a>&rsquo;s standard list of January 2027</li>
            <li>Time control and tiebreaks: the organisers&rsquo; <a href={OFFICIAL.format} target="_blank" rel="noopener noreferrer">format page</a> (read on 1 January 2027)</li>
            <li>Photos: the amateurs in the hall by Jurriaan Hoefsmit, the flags before the old church by the Tata Steel Chess Tournament (credits on the <Link to="/credits#tata-steel-photos">credits page</Link>)</li>
          </ul>
        </section>
      </div>

      <Suspense fallback={null}>
        {game && <RelayGameLayer roundId={game.roundId} gameId={game.gameId} review={layer.params.has('review')} onClose={closeGame} />}
      </Suspense>
    </div>
  );
}
