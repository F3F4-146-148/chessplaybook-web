/**
 * The 2026 World Championship match hub: Gukesh vs Sindarov, Geneva.
 *
 * A Document page: the score, what is on today, and every game with its date and
 * result, each linking to its game page (the live board). Facts and schedule come
 * from `features/world-championship/match.ts`; the score and results from
 * Lichess's broadcast (`LICHESS_TOURNAMENT_ID`, set 2026-11-20); before a game has a
 * result (before the broadcast answers) the page has the final score, FINAL_SCORE. FIDE's trailer sits under the title.
 *
 * Indexed and in the sitemap (the queries: "Gukesh Sindarov live", "world chess
 * championship 2026 score"). The game pages are not: they are a board with no text.
 */

import { Link, useLocation } from 'react-router-dom';
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Newspaper, ChevronRight, Radio } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { QuickAnswer } from '@/components/QuickAnswer';
import { renderNow } from '@/app/buildClock';
import { PlayerPortrait } from '@/components/chess/PlayerPortrait';
import { CountryFlag } from '@/components/flags/CountryFlag';
import { logGA4Event } from '@/services/analytics';
import { downloadMatchCalendar, googleCalendarUrl, matchCalendarEvents } from '@/features/world-championship/matchCalendar';
import {
  CLASSICAL_GAMES,
  MATCH_DAYS,
  PLAYERS,
  PLAYER_ORDER,
  SCHEDULED_GAMES,
  calendarState,
  formatPoints,
  gamePath,
  genevaTime,
  parseGameParam,
  type PlayerKey,
  type ScoredGame,
  isFinished,
  whiteIn,
} from '@/features/world-championship/match';
import { startOf, useMatchBroadcast } from '@/features/world-championship/useMatchBroadcast';
import { MatchVideo, hubVideo } from '@/features/world-championship/MatchVideo';
import { recapOfGame, recapPath } from '@/features/world-championship/recaps/recaps';
import { championHref } from '@/features/champions/championStories';
import { useHubLayerEvent, useLayerAddress } from '@/features/game-layer/useLayerAddress';
import { lazyRetry } from '@/app/prerenderable';

/* One page per collection (plan B1, 2026-12-10): a game opens over this hub at ?game=N. The board, the broadcast
   poll and the engine load when a game is first opened; the hub, built into its HTML and indexed, carries none. */
const MatchGameLayer = lazy(() => lazyRetry(() =>
  import('@/features/world-championship/MatchGameLayer').then((m) => ({ default: m.MatchGameLayer }))));

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SportsEvent',
  name: 'FIDE World Championship Match 2026',
  // The match is over (SEO audit F3, 2026-12-11): Sindarov won 7½-5½, game 13 on 10 Dec was the last.
  description: 'Javokhir Sindarov beat Gukesh Dommaraju 7½-5½ in Geneva to become World Chess Champion; the thirteenth game, on 10 December, was the last.',
  startDate: '2026-11-24T15:00:00+01:00',
  endDate: '2026-12-10',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'Fondation Martin Bodmer',
    // The street from the foundation's own site (fondationbodmer.ch, read 2026-12-11).
    address: { '@type': 'PostalAddress', streetAddress: 'Route Martin-Bodmer 19', postalCode: '1223', addressLocality: 'Cologny', addressRegion: 'Geneva', addressCountry: 'CH' },
  },
  organizer: { '@type': 'Organization', name: 'FIDE', url: 'https://www.fide.com' },
  // No `offers` once the match is over (SEO audit F3, 2026-12-11): FIDE's tickets are no longer on sale. Search
  // Console's "Missing field offers" is a non-critical warning; a stale offer is false markup.
  competitor: [
    { '@type': 'Person', name: 'Gukesh Dommaraju' },
    { '@type': 'Person', name: 'Javokhir Sindarov' },
  ],
  // Google's event report asks for `performer` (SEO audit 2026-11-30): the same two players.
  performer: [
    { '@type': 'Person', name: 'Gukesh Dommaraju' },
    { '@type': 'Person', name: 'Javokhir Sindarov' },
  ],
  sport: 'Chess',
  url: 'https://www.chessplaybook.com/world-championship-2026',
  image: 'https://www.chessplaybook.com/assets/news/title-matches-2026/geneva-jet-deau.webp',
};

/**
 * Re-render each minute so "live now" and "next game" follow the clock. The first render reads `renderNow()`: the
 * build's time on the built page while it is taken over (E1), so its first render matches the built HTML; the effect
 * then moves it to the real time at once.
 */
function useNow(): Date {
  const [now, setNow] = useState(renderNow);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function resultText(g: ScoredGame | undefined): string {
  if (!g || g.result === 'pending') return '';
  if (g.result === 'playing') return 'Live';
  if (g.result === 'draw') return '½-½';
  return g.result === 'white' ? '1-0' : '0-1';
}

/** "Gukesh - Sindarov" (White first): the broadcast's game, else worked out by `whiteIn`; '' while unknown. */
function colours(g: ScoredGame | undefined, n: number, known: ScoredGame[]): string {
  const white = g?.white ?? whiteIn(n, known);
  if (!white) return '';
  const black = PLAYER_ORDER.find((k) => k !== white)!;
  return `${PLAYERS[white].shortName} - ${PLAYERS[black].shortName}`;
}

/* The games list's last column: a recap button, a calendar button or nothing, one width for all, so every row's
   result sits in the same column. Wide enough for "Recap Game 14". On a phone it takes only what it holds: a fixed
   width there pushed the dates of the games to come onto two lines (measured at 360 and 390). */
const RECAP_SLOT = 'ml-3 flex shrink-0 justify-end sm:w-[8.75rem]';

export default function WorldChampionship2026Hub() {
  /* A link with `#games` (a recap's "All games and recaps", owner 2026-12-02) opens the page at the games list. The
     shell's scroll reset leaves a hash alone (SiteShell), but a client-side navigation does not scroll to it by
     itself, so the page does. The rows are always rendered, so nothing above moves after this. */
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#games') document.getElementById('games')?.scrollIntoView({ block: 'start' });
  }, [hash]);
  const now = useNow();
  const broadcast = useMatchBroadcast();
  const score = broadcast.score;
  const points: Record<PlayerKey, number> = score?.points ?? { gukesh: 0, sindarov: 0 };
  const lastGame = score?.winner?.afterGame ?? CLASSICAL_GAMES;
  const start = (g: number) => startOf(g, broadcast.rounds);
  const cal = calendarState(now, start, lastGame);
  const liveGame = [...(score?.games.values() ?? [])].find((g) => g.result === 'playing')?.game
    ?? (cal.liveNow ? cal.todaysGame?.game : undefined);

  const timeKnown = (g: number) => broadcast.rounds.get(g)?.startsAt != null || SCHEDULED_GAMES[g - 1].timeConfirmed;
  const calendar = matchCalendarEvents(start, timeKnown, lastGame);

  const knownColours = [...(score?.games.values() ?? [])];

  // The score card's one button: the live game, else the next one, else the last game played.
  const playedGames = [...(score?.games.values() ?? [])].filter((g) => isFinished(g.result)).map((g) => g.game);
  const gameLink: { game: number; live: boolean; label: string } | null = liveGame
    ? { game: liveGame, live: true, label: `Watch game ${liveGame} live` }
    : cal.nextGame
      ? { game: cal.nextGame.game, live: false, label: `Follow game ${cal.nextGame.game}` }
      : playedGames.length
        ? { game: Math.max(...playedGames), live: false, label: `Replay game ${Math.max(...playedGames)}` }
        : null;

  let status: string;
  if (score?.winner) {
    const w = PLAYERS[score.winner.player];
    const l = PLAYERS[PLAYER_ORDER.find((k) => k !== w.key)!];
    status = `${w.name} wins the match ${formatPoints(points[w.key])}-${formatPoints(points[l.key])}.`;
  } else if (score?.tiebreak) {
    status = 'It is 7-7. The title is decided in rapid and blitz tiebreaks on Saturday 12 December.';
  } else if (liveGame) {
    status = `Game ${liveGame} is being played now.`;
  } else if (cal.nextGame) {
    const g = cal.nextGame;
    status = timeKnown(g.game)
      ? `Game ${g.game} starts ${g.label} at ${genevaTime(start(g.game))} in Geneva.`
      : `Game ${g.game} is on ${g.label}.`;
  } else {
    status = 'The classical games are over.';
  }

  const layer = useLayerAddress();
  const openGame = parseGameParam(layer.params.get('game'));
  const { select, hrefWith, close } = layer;
  const selectGame = useCallback((g: number) => select({ game: String(g) }), [select]);
  const hrefForGame = useCallback((g: number) => hrefWith({ game: String(g) }), [hrefWith]);
  const closeGame = useCallback(() => close(['game']), [close]);
  useHubLayerEvent('world-championship-2026', 'game', openGame === null ? null : String(openGame));

  return (
    <>
      <SeoHead routeKey="world-championship-2026">
        <script type="application/ld+json">{JSON.stringify(JSON_LD)}</script>
      </SeoHead>

      <div className="bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <p className="text-editorial font-semibold tracking-wider uppercase text-sm mb-3 text-center">
            FIDE World Championship 2026
          </p>
          <h1 className="text-4xl sm:text-5xl font-playfair font-bold text-foreground mb-3 text-center">
            World Chess Championship 2026
          </h1>
          <p className="text-muted-foreground text-center mb-8">
            Geneva, 24 November to 10 December 2026
          </p>

          <QuickAnswer question="Who won the World Chess Championship 2026?" className="mb-8">
            <p>
              Javokhir Sindarov of Uzbekistan won it. He beat Gukesh Dommaraju of India 7&frac12;-5&frac12; in Geneva and is
              the 19th world champion.
            </p>
            <p>
              Sindarov won three games, Gukesh won one, and nine were drawn. The first to reach 7&frac12; points won, so the
              match ended with game 13 on 10 December and the fourteenth game was not needed.
            </p>
          </QuickAnswer>

          {/* -- FIDE's trailer: at the top, small until enlarged (owner, 2026-11-20) -- */}
          <MatchVideo video={hubVideo(score?.games.values() ?? [], liveGame)} />

          {/* -- The score ---------------------------------------------------- */}
          <section aria-label="Match score" className="surface-card rounded-lg p-5 sm:p-7 mb-8">
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4 sm:items-center">
              {/* Each photo sits beside the score with the name on the outside; on a
                  phone the photo goes above the name so the row fits 390px. */}
              {PLAYER_ORDER.map((key, i) => (
                <div
                  key={key}
                  className={`flex flex-col items-center gap-2 text-center sm:gap-4 ${
                    i === 0 ? 'order-1 sm:flex-row-reverse sm:justify-start sm:text-right' : 'order-3 sm:flex-row sm:text-left'
                  }`}
                >
                  <PlayerPortrait
                    src={PLAYERS[key].portrait}
                    name={PLAYERS[key].name}
                    flag={<CountryFlag code={PLAYERS[key].countryCode} className="h-full w-full" />}
                    className="h-14 w-14 sm:h-20 sm:w-20"
                  />
                  <div>
                    <Link to={championHref(PLAYERS[key].shortName).to} className="text-lg sm:text-2xl font-semibold text-foreground underline-offset-4 hover:underline" title={championHref(PLAYERS[key].shortName).label}>{PLAYERS[key].shortName}</Link>
                    {/* The role and the country on separate lines: "Champion, India" read as
                        champion of India (owner). */}
                    <div className="text-xs sm:text-sm text-muted-foreground">{PLAYERS[key].role}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground">{PLAYERS[key].country}</div>
                  </div>
                </div>
              ))}
              {/* The widest score, "7½ - 6½", measures 4.22em; held from the start, so a score arriving after load
                  never narrows the players' columns and rewraps their lines (+16px on a phone at "½ - ½"). */}
              <div className="order-2 mt-2.5 min-w-[4.3em] text-center text-3xl sm:mt-0 sm:text-5xl font-bold tabular-nums text-foreground whitespace-nowrap">
                {formatPoints(points.gukesh)} <span className="text-muted-foreground">-</span> {formatPoints(points.sindarov)}
              </div>
            </div>
            {/* Two lines held on a phone: "Game 1 starts Tue 24 Nov at 15:00 in Geneva." takes two there and "Game 2
                is being played now." one, and the switch comes after load (CLS 0.051 at 390). One line from sm. */}
            <p className="mt-5 min-h-12 text-center text-foreground sm:min-h-0">{status}</p>
            {/* Always one button, so nothing moves when a game goes live: the live game is known only after the
                page's clock moves from the build's time and Lichess answers (a CLS of 0.054 on a phone when the
                button appeared late). Same box both ways; only the fill and the words change. */}
            {gameLink && (
              <div className="mt-4 flex justify-center">
                <Link
                  to={gamePath(gameLink.game)}
                  state={layer.openState}
                  className={`inline-flex items-center gap-2 rounded-md border px-5 py-2.5 font-semibold ${
                    gameLink.live
                      ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'border-border text-foreground hover:bg-muted [[data-theme=light]_&]:border-transparent [[data-theme=light]_&]:bg-tonal [[data-theme=light]_&]:text-tonal-foreground [[data-theme=light]_&]:font-bold [[data-theme=light]_&]:hover:bg-tonal-hover [[data-theme=light]_&]:hover:text-tonal-foreground'
                  }`}
                >
                  {gameLink.live ? <Radio className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  {gameLink.label}
                </Link>
              </div>
            )}
          </section>

          {/* -- The games ---------------------------------------------------- */}
          {/* `#games`: a recap's "All games and recaps" lands here, below the sticky nav. */}
          <section id="games" className="surface-card rounded-lg p-5 sm:p-7 mb-8 scroll-mt-[calc(var(--nav-block,64px)+16px)]">
            <h2 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">The games</h2>
            <ol>
              {MATCH_DAYS.filter((d) => d.kind === 'game' || d.kind === 'tiebreak').map((d) => {
                if (d.kind === 'tiebreak') {
                  return (
                    <li key={d.date} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="text-foreground">Tiebreaks, if 7-7</span>
                      {/* The spacer lines the date up with the games', which leave room for their calendar button. */}
                      <span className="flex items-baseline text-sm text-muted-foreground whitespace-nowrap">
                        {d.label}
                        <span className="ml-1 w-4" aria-hidden />
                        <span className={RECAP_SLOT} aria-hidden />
                      </span>
                    </li>
                  );
                }
                const n = d.game!;
                const g = score?.games.get(n);
                const notNeeded = n > lastGame;
                const right = notNeeded ? 'Not needed' : resultText(g) || (timeKnown(n) ? `${d.label}, ${genevaTime(start(n))}` : d.label);
                // Only a game still to come can go into a calendar.
                const event = !g && !notNeeded ? calendar.find((e) => e.game === n) : undefined;
                return (
                  <li key={d.date} className="flex items-center border-b border-border/60">
                    <Link
                      to={gamePath(n)}
                      state={layer.openState}
                      className="flex flex-1 items-baseline justify-between gap-4 py-3 hover:text-foreground group"
                    >
                      <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
                        <span className="font-semibold text-foreground">Game {n}</span>
                        {/* Always rendered: on a phone the colours are a second line, and appearing when Lichess
                            answers moved every row below (CLS 0.021 at 390). Known colours from the broadcast,
                            else alternating from any known game (whiteIn, as the game pages), else held empty. */}
                        <span className="text-sm text-muted-foreground">{colours(g, n, knownColours) || ' '}</span>
                      </span>
                      <span className="flex items-center gap-1 text-sm whitespace-nowrap">
                        <span className={g?.result === 'playing' ? 'text-live font-semibold' : 'text-muted-foreground'}>{right}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                      </span>
                    </Link>
                    {/* A published recap takes the slot a game to come gives the calendar (fixed at build: no shift).
                        A labelled button, not an icon (owner, 2026-12-02: readers did not see that the recaps exist).
                        Every row's slot is one width (`RECAP_SLOT`), so the results stay in one column. */}
                    <span className={RECAP_SLOT}>
                    {recapOfGame(n) ? (
                      <Link
                        to={recapPath(recapOfGame(n)!)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-primary/60 bg-primary/10 px-2.5 py-1.5 text-sm font-semibold text-foreground hover:bg-primary/20 transition-colors"
                      >
                        <Newspaper className="h-4 w-4" aria-hidden />
                        Recap Game {n}
                      </Link>
                    ) : event ? (
                      <a
                        href={googleCalendarUrl(event)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Add game ${n} to Google Calendar`}
                        title="Add to Google Calendar"
                        onClick={() => logGA4Event({ name: 'match_calendar_added', params: { method: 'google', game: n, surface: 'hub' } })}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <CalendarPlus className="h-4 w-4" aria-hidden />
                      </a>
                    ) : (
                      <span className="h-9 w-9" aria-hidden />
                    )}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="text-xs text-muted-foreground mt-3">
              {/* Lichess publishes every game's time; the second sentence only while one is still missing. */}
              Times are in Geneva (CET).
              {SCHEDULED_GAMES.some((_, i) => !timeKnown(i + 1)) && ' Each game shows its start time once it is published.'}
            </p>
            {calendar.some((e) => !score?.games.has(e.game)) && (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadMatchCalendar(calendar.filter((e) => !score?.games.has(e.game)));
                    logGA4Event({ name: 'match_calendar_added', params: { method: 'ics', game: 'all', surface: 'hub' } });
                  }}
                  className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden />
                  Add all games to your calendar
                </button>
                <span className="text-xs text-muted-foreground">Or add one game to Google Calendar with the button beside it.</span>
              </div>
            )}
          </section>

          {/* -- Read more ---------------------------------------------------- */}
          <section className="surface-card rounded-lg p-5 sm:p-7">
            <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">About the match</h2>
            <ul className="space-y-2">
              <li><Link to="/news/world-championship-2026-geneva" className="text-link hover:underline">The schedule, the venue and the rules</Link></li>
              <li><Link to="/news/sindarov-gukesh-head-to-head" className="text-link hover:underline">Every game Gukesh and Sindarov have played</Link></li>
              <li><Link to="/news/candidates-2026-conclusion" className="text-link hover:underline">How Sindarov won the Candidates</Link></li>
              <li><Link to="/champions/gukesh/games" className="text-link hover:underline">Gukesh&rsquo;s games</Link></li>
            </ul>
          </section>
        </div>
      </div>
      {openGame !== null && (
        <Suspense fallback={null}>
          <MatchGameLayer n={openGame} onSelect={selectGame} hrefFor={hrefForGame} linkState={layer.state} onClose={closeGame} />
        </Suspense>
      )}
    </>
  );
}
