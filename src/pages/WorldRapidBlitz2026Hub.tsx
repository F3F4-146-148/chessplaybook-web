import { lazy, Suspense, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ExternalLink, FileText, Timer, Trophy, Zap } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { EVENT_DAYS, HUB_PATH, PREVIEW_PATH, dayPath } from '@/features/world-rapid-blitz/days';
import { RoundNotesLink } from '@/features/world-rapid-blitz/RoundNotesLink';
import { DAY_REPORTS } from '@/features/world-rapid-blitz/dayReports';
import { BeforeTheBlitz } from '@/features/world-rapid-blitz/BeforeTheBlitz';
import { BODHANA_ID } from '@/features/world-rapid-blitz/AboutBodhana';
import { RelayLive } from '@/features/world-rapid-blitz/RelayLive';
import { rapidBlitzDelay } from '@/features/world-rapid-blitz/relay';
import { useHubLayerEvent, useLayerAddress } from '@/features/game-layer/useLayerAddress';
import { parseTournamentGame, tournamentGameKey } from '@/components/tournament-template/tournamentLayerKeys';
import { TATA_INDIA, TATA_WIJK } from '@/features/events/nextEvents';
import { lazyRetry } from '@/app/prerenderable';

/* A game opens over the hub at #game=<roundId>.<gameId>; its board and poll load only then. */
const RelayGameLayer = lazy(() => lazyRetry(() =>
  import('@/features/world-rapid-blitz/RelayGameLayer').then((m) => ({ default: m.RelayGameLayer }))));

/**
 * THE WORLD RAPID AND BLITZ 2026 HUB, /world-rapid-blitz-championship (growth W3 B2, brought forward by the owner on
 * 2026-12-14 so the address is indexed before the event). One permanent address for the event (analysis 7.4): this
 * edition now, the next edition's page from January, when 2026 moves to an archive.
 *
 * What it holds before the event: the four titles, the defending champions, the five days with their first round in
 * Istanbul time and UTC (each day its own page), how to follow, and the links. Standings (D2, a backend route) and the
 * Lichess broadcasts come once Lichess creates them (B0, 22 Dec).
 *
 * Facts from the facts sheet and FIDE's schedule page (read 2026-12-14). House style: no em dashes, semicolons or colon
 * breaks in the prose.
 */

const ISTANBUL = '/assets/news/world-rapid-blitz-2026/istanbul-bosphorus.webp';

const TITLES: { title: string; dates: string; control: string; rounds: string; holder: string; winner: string; icon: typeof Timer }[] = [
  { title: 'World Rapid, open', dates: '26-28 December', control: '15 min + 10 s', rounds: '13-round Swiss', holder: 'Magnus Carlsen', winner: 'Pranav V', icon: Timer },
  { title: 'World Rapid, women', dates: '26-28 December', control: '15 min + 10 s', rounds: '11-round Swiss', holder: 'Aleksandra Goryachkina', winner: 'Lei Tingjie', icon: Timer },
  { title: 'World Blitz, open', dates: '29-30 December', control: '3 min + 2 s', rounds: '19-round Swiss, then a knockout of four', holder: 'Magnus Carlsen', winner: 'Magnus Carlsen', icon: Zap },
  { title: 'World Blitz, women', dates: '29-30 December', control: '3 min + 2 s', rounds: '15-round Swiss, then a knockout of four', holder: 'Bibisara Assaubayeva', winner: 'Zhu Jiner', icon: Zap },
];

// 2025's second and third places in the four sections (chess-results final rankings, Doha), all on this year's entry
// lists (chess-results, read 15 Dec). Women's rapid: Goryachkina won the playoff after the Swiss, Zhu Jiner second.
const PODIUM_2025 = [
  'Vladislav Artemiev', // rapid open, 2nd
  'Arjun Erigaisi', // rapid open and blitz open, 3rd
  'Nodirbek Abdusattorov', // blitz open, 2nd
  'Zhu Jiner', // rapid women, 2nd
  'Humpy Koneru', // rapid women, 3rd
  'Anna Muzychuk', // blitz women, 2nd
  'Eline Roebers', // blitz women, 3rd
];

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SportsEvent',
  name: 'FIDE World Rapid and Blitz Championships 2026',
  description: 'The FIDE World Rapid and World Blitz Championships 2026, open and women\'s, in Istanbul from 26 to 30 December 2026.',
  startDate: '2026-12-26T14:00:00+03:00',
  endDate: '2026-12-30',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'WOW Hotel Istanbul',
    address: { '@type': 'PostalAddress', addressLocality: 'Istanbul', addressCountry: 'TR' },
  },
  organizer: { '@type': 'Organization', name: 'FIDE', url: 'https://www.fide.com' },
  sport: 'Chess',
  // Search Console asked for both (#975). The image is the hub's own photo in Google's three shapes; the performers
  // are the defending champions (from TITLES) and the rest of 2025's podiums, each entered again.
  image: ['16x9', '4x3', '1x1'].map((shape) => `https://www.chessplaybook.com/assets/share/world-rapid-blitz-2026-${shape}.jpg`),
  performer: [...new Set([...TITLES.map((t) => t.holder), ...PODIUM_2025])].map((name) => ({ '@type': 'Person', name })),
  url: `https://www.chessplaybook.com${HUB_PATH}`,
};

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{children}</h2>;
}

const WorldRapidBlitz2026Hub = () => {
  const layer = useLayerAddress();
  const { open, close } = layer;
  const game = parseTournamentGame(layer.params.get('game'));
  const openGame = useCallback((roundId: string, gameId: string) => open({ game: tournamentGameKey(roundId, gameId) }), [open]);
  const closeGame = useCallback(() => close(['game']), [close]);
  useHubLayerEvent('world-rapid-blitz-2026', 'game', game ? tournamentGameKey(game.roundId, game.gameId) : null);

  return (
  <>
    <SeoHead routeKey="world-rapid-blitz-championship">
      <script type="application/ld+json">{JSON.stringify(JSON_LD)}</script>
    </SeoHead>

    <div className="bg-background">
      <div className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-10 text-center sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-editorial">FIDE &middot; Istanbul, 26-30 December 2026</p>
          <h1 className="mb-4 font-playfair text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            World Rapid and Blitz Chess Championship 2026
          </h1>
          <p className="mx-auto max-w-3xl text-lg leading-8 text-muted-foreground">
            Four world titles in five days in Istanbul. The rapid was from 26 to 28 December and the blitz on 29 and 30
            December, each with an open and a women&rsquo;s section. Every game is below, with our report on each day.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        {/* the answer people come for, before the boards; the newest first; the day's report brings it */}
        {/* who was leading goes once that title is decided */}
        {[...EVENT_DAYS].reverse().filter((d) => d.titleDay || !EVENT_DAYS.some((t) => t.titleDay && t.event === d.event && DAY_REPORTS[t.slug])).map((d) => ({ d, w: DAY_REPORTS[d.slug]?.winners })).map(({ d, w }) => w && (
          <section key={d.slug} className="mt-10">
            <H2>{w.question}</H2>
            <div className="space-y-3 text-base leading-7 text-foreground">
              {w.answers.map((p) => <p key={p}>{p}</p>)}
              <p><Link to={dayPath(d.slug)} className="font-medium text-link hover:underline">{w.more ?? 'How they won it: our report'}</Link></p>
            </div>
          </section>
        ))}

        <section className="mt-10 scroll-mt-[calc(var(--nav-block,64px)+16px)]" id="live">
          <H2>Every board and the standings</H2>
          <p className="mb-4 text-base leading-7 text-foreground">
            The player who lost the women&rsquo;s blitz final is 11 years old. <Link to={`${dayPath('blitz-day-2')}#${BODHANA_ID}`} className="font-medium text-link hover:underline">Who is Bodhana Sivanandan?</Link>
          </p>
          <RelayLive onOpenGame={openGame} delayMin={rapidBlitzDelay} beforePlay={(section) => (section.startsWith('blitz') ? <BeforeTheBlitz sectionKey={section} /> : null)} whileWaiting={(section, before) => <RoundNotesLink section={section} round={before} />} />
        </section>

        <section className="mt-12">
          <H2>The five days</H2>
          <p className="mb-4 text-base leading-7 text-muted-foreground">
            Every day started at 14:00 in Istanbul, which is 11:00 UTC. Open a day for our report on it.
          </p>
          <ol className="grid gap-3 sm:grid-cols-2">
            {EVENT_DAYS.map((d) => (
              <li key={d.slug}>
                <Link
                  to={dayPath(d.slug)}
                  className="group flex h-full items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-editorial">{d.label}</p>
                    <p className="mt-1 font-semibold text-foreground">{d.dateLabel}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{d.roundsLabel}</p>
                    {DAY_REPORTS[d.slug] && <p className="mt-2 text-sm font-medium text-link">Report: {DAY_REPORTS[d.slug]?.standfirst}</p>}
                    {d.titleDay && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-link">
                        <Trophy className="h-4 w-4" aria-hidden />
                        {d.event === 'rapid' ? 'Both rapid titles decided' : 'Both blitz titles decided'}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <H2>The four titles</H2>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">The champions and the format</caption>
              <thead>
                <tr className="border-b border-border">
                  {['Title', '2026 champion', '2025 champion', 'Dates', 'Time control', 'Format'].map((h) => (
                    <th key={h} scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TITLES.map((t) => (
                  <tr key={t.title} className="border-b border-border/40 last:border-0">
                    <td className="px-3 py-2 text-foreground"><span className="inline-flex items-center gap-1.5"><t.icon className="h-4 w-4 text-link" aria-hidden />{t.title}</span></td>
                    <td className="whitespace-nowrap px-3 py-2 font-semibold text-foreground">{t.winner}</td>
                    <td className="px-3 py-2 text-muted-foreground">{t.holder}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{t.dates}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{t.control}</td>
                    <td className="px-3 py-2 text-muted-foreground">{t.rounds}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Pranav V and Lei Tingjie are the world rapid champions, and the story of their last day is
            in <Link to={dayPath('rapid-day-3')} className="text-link underline">our report</Link>. Magnus Carlsen and Zhu Jiner
            won the blitz on 30 December, in <Link to={dayPath('blitz-day-2')} className="text-link underline">semifinals and a
            final of four games each</Link>. The prize fund was &euro;1,050,000. Javokhir Sindarov, the new World Champion, did
            not play.
          </p>
        </section>

        <section className="mt-12" data-next-events>
          <H2>What comes next</H2>
          <p className="text-base leading-7 text-muted-foreground">
            <Link to={TATA_INDIA.to} className="text-link underline">{TATA_INDIA.name}</Link> in Kolkata, 7 to 10 January, with
            Arjun Erigaisi, Ian Nepomniachtchi and Hans Niemann. <Link to={TATA_WIJK.to} className="text-link underline">{TATA_WIJK.name}</Link>{' '}
            in Wijk aan Zee, 16 to 31 January, with Erigaisi and Niemann again.
          </p>
        </section>

        <figure className="mt-10">
          <ResponsivePhoto
            src={ISTANBUL}
            width={1600}
            height={900}
            sizes="(max-width: 896px) 100vw, 864px"
            alt="A ferry crossing the Bosphorus in Istanbul, with the city on the hill behind it"
            className="w-full rounded-lg"
          />
          <figcaption className="mt-2 text-xs text-muted-foreground">The Bosphorus, Istanbul. Photo: SegLig, Wikimedia Commons, CC BY 4.0.</figcaption>
        </figure>

        <section className="mt-12">
          <H2>How to follow it</H2>
          <p className="text-base leading-7 text-muted-foreground">
            Each evening we report on the day on its own page, linked above. The games and FIDE&rsquo;s official standings are
            on <a href="https://worldrapidandblitz.fide.com/" className="inline-flex items-center gap-1 text-link underline" target="_blank" rel="noopener noreferrer">FIDE&rsquo;s event site<ExternalLink className="h-3.5 w-3.5" aria-hidden /></a>.
          </p>
        </section>

        <section className="mt-12">
          <H2>Read more</H2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              { to: PREVIEW_PATH, label: 'The preview', text: 'The field, the favourites and Carlsen\'s fourteen titles', icon: FileText },
              { to: '/champions/rapid', label: 'World Rapid Champions', text: 'Every winner since 2012, open and women\'s', icon: Timer },
              { to: '/champions/blitz', label: 'World Blitz Champions', text: 'Every winner since 2012, open and women\'s', icon: Zap },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="flex h-full flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground"><l.icon className="h-4 w-4 text-link" aria-hidden />{l.label}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{l.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-border pt-6 text-xs leading-6 text-muted-foreground">
          <h2 className="mb-2 text-sm font-semibold text-foreground">Sources</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Schedule: <a href="https://worldrapidandblitz.fide.com/schedule" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE World Rapid and Blitz Championships 2026</a> (read on 14 December 2026)</li>
            <li>Format and prize fund: FIDE&rsquo;s regulations for the <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_open.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">open</a> and <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_women.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">women&rsquo;s</a> championships</li>
            <li>Photo: the Bosphorus by SegLig (<a href="https://commons.wikimedia.org/wiki/File:Istanbul_skyline_01.jpg" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Commons</a>, <a href="https://creativecommons.org/licenses/by/4.0/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>)</li>
          </ul>
        </section>
      </div>
    </div>

    <Suspense fallback={null}>
      {game && <RelayGameLayer roundId={game.roundId} gameId={game.gameId} onClose={closeGame} />}
    </Suspense>
  </>
  );
};

export default WorldRapidBlitz2026Hub;
