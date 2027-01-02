import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarPlus, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import SeoHead, { type RouteMetaKey } from '@/components/SeoHead';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { RelayLive } from '@/features/world-rapid-blitz/RelayLive';
import { QuestionList } from '@/features/world-rapid-blitz/EventQuestions';
import { useHubLayerEvent, useLayerAddress } from '@/features/game-layer/useLayerAddress';
import { parseTournamentGame, tournamentGameKey } from '@/components/tournament-template/tournamentLayerKeys';
import { lazyRetry } from '@/app/prerenderable';
import { renderNow } from '@/app/buildClock';
import NotFound from '@/pages/NotFound';
import { EventBrief } from './EventBrief';
import { EventTools } from './EventTools';
import { calendarUrl, localTime, stageOf, utcTime, yourTime } from './eventStage';
import { eventBySlug, eventPath } from './events';
import type { ChessEvent, EventField, StoryPart } from './eventTypes';

/* A game opens over the page at #game=<roundId>.<gameId>; its board and poll load only then. */
const RelayGameLayer = lazy(() => lazyRetry(() =>
  import('@/features/world-rapid-blitz/RelayGameLayer').then((m) => ({ default: m.RelayGameLayer }))));

/**
 * ANY EVENT WE COVER, /events/<slug> (growth W12, plan EVENT_PAGE_IMPLEMENTATION_PLAN; first: Kolkata, January 2027). What the
 * World Rapid and Blitz taught us: the title is the question people ask, its answer stands right under it in the served page,
 * the boards follow, and nothing speaks of a leader or of "today" once the titles are decided (`after`).
 */
const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <h2 id={id} className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{children}</h2>
);
const TH = 'px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground';
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="inline-flex items-center gap-1 text-link underline" target="_blank" rel="noopener noreferrer">{children}<ExternalLink className="h-3.5 w-3.5" aria-hidden /></a>
);

function jsonLd(event: ChessEvent) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: event.name,
    description: event.before.answer[0],
    startDate: event.days[0].start,
    endDate: event.days[event.days.length - 1].end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
    location: [
      { '@type': 'Place', name: event.place.venue, address: { '@type': 'PostalAddress', addressLocality: event.place.city, addressCountry: event.place.countryCode } },
      { '@type': 'VirtualLocation', url: `https://www.chessplaybook.com${eventPath(event)}` },
    ],
    organizer: { '@type': 'Organization', name: event.organiser.name, url: event.organiser.url },
    sport: 'Chess',
    ...(event.photo ? { image: [`https://www.chessplaybook.com${event.photo.src}`] } : {}),
    performer: [...new Set(event.fields.flatMap((f) => f.players.map((p) => p.name)))].map((name) => ({ '@type': 'Person', name })),
    url: `https://www.chessplaybook.com${eventPath(event)}`,
  };
}

/** Every day of play, in the event's city, in UTC, and where the visitor is (known only in the browser; its place is kept). */
function Schedule({ event, over }: { event: ChessEvent; over: boolean }) {
  const [here, setHere] = useState(false);
  useEffect(() => setHere(true), []);
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {event.days.map((d) => (
        <li key={d.start} className="flex flex-col rounded-lg border border-border bg-card p-4">
          <p className="font-semibold text-foreground">{d.label}</p>
          <p className="mt-1 text-foreground">{d.what}</p>
          <p className="mt-1 text-sm text-muted-foreground">From {localTime(event, d.start)} in {event.place.city} ({utcTime(d.start)} UTC)</p>
          {!over && <p className="min-h-5 text-sm font-medium text-link">{here ? `Your time: ${yourTime(d.start)}` : ''}</p>}
          {d.note && <p className="mt-1 text-sm text-muted-foreground">{d.note}</p>}
          {!over && (
            <a href={calendarUrl(event, d)} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-10 items-center gap-1.5 self-start pt-2 text-sm font-semibold text-link hover:underline">
              <CalendarPlus className="h-4 w-4" aria-hidden />Add to Google Calendar
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Field({ field }: { field: EventField }) {
  const rated = field.players.some((p) => p.rapid);
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <caption className="px-3 pt-3 text-left text-base font-semibold text-foreground">{field.title}</caption>
        <thead><tr className="border-b border-border"><th scope="col" className={TH}>Player</th><th scope="col" className={TH}>Country</th>{rated && <><th scope="col" className={`${TH} text-right`}>Rapid</th><th scope="col" className={`${TH} text-right`}>Blitz</th></>}</tr></thead>
        <tbody>
          {field.players.map((p) => (
            <tr key={p.name} className="border-b border-border/40 last:border-0">
              <td className="px-3 py-2 text-foreground">{p.name}{p.note && <span className="block text-xs text-muted-foreground">{p.note}</span>}</td>
              <td className="px-3 py-2 text-muted-foreground">{p.country}</td>
              {rated && [p.rapid, p.blitz].map((r, i) => <td key={i} className="px-3 py-2 text-right tabular-nums text-muted-foreground">{r ?? ''}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A photo stands whole beside its part, the text around it; the next part starts under both. */
function Story({ parts }: { parts: StoryPart[] }) {
  return (
    <div className="mb-8 space-y-8" data-event-story>
      {parts.map(({ title, text, photo }) => (
        <section key={title} className="flow-root">
          <h3 className="mb-3 font-playfair text-xl font-bold text-foreground sm:text-2xl">{title}</h3>
          {photo && (
            <figure className="float-right mb-2 ml-4 w-[42%] max-w-[180px] sm:ml-6">
              <ResponsivePhoto src={photo.src} width={photo.width} height={photo.height} sizes="(min-width: 440px) 180px, 42vw" alt={photo.alt} className="h-auto w-full rounded-lg" />
              <figcaption className="mt-1.5 text-xs leading-5 text-muted-foreground">{photo.alt}. Photo: {photo.credit}, <a href={photo.licenceUrl} className="whitespace-nowrap underline" target="_blank" rel="noopener noreferrer">{photo.licence}</a></figcaption>
            </figure>
          )}
          <div className="space-y-3 text-base leading-7 text-foreground">{text.map((p) => <p key={p}>{p}</p>)}</div>
        </section>
      ))}
    </div>
  );
}

function PastWinners({ past }: { past: NonNullable<ChessEvent['past']> }) {
  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border">{['Year', ...past.columns].map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}</tr></thead>
          <tbody>
            {past.years.map((y) => (
              <tr key={y.year} className="border-b border-border/40 last:border-0">
                <td className="px-3 py-2 font-semibold tabular-nums text-foreground">{y.year}</td>
                {y.winners.map((w, i) => <td key={past.columns[i]} className="px-3 py-2 text-muted-foreground">{w}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{past.note}</p>
    </>
  );
}

function Event({ event }: { event: ChessEvent }) {
  const layer = useLayerAddress();
  const { open, close } = layer;
  const game = parseTournamentGame(layer.params.get('game'));
  const openGame = useCallback((roundId: string, gameId: string, review?: boolean) => open({ game: tournamentGameKey(roundId, gameId), review: review ? '1' : null }), [open]);
  const closeGame = useCallback(() => close(['game', 'review']), [close]);
  useHubLayerEvent(event.relay, 'game', game ? tournamentGameKey(game.roundId, game.gameId) : null);

  // The first render reads the build's time, as the built page did; then the real one, every minute, so an open page moves on.
  const [now, setNow] = useState(() => renderNow().getTime());
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const stage = stageOf(event, now);
  const head = (stage === 'after' && event.after) || (stage === 'during' ? event.during : event.before);
  const first = event.days[0];
  const over = stage === 'after';

  return (
    <div className="bg-background">
      <SeoHead routeKey={`events/${event.slug}` as RouteMetaKey}>
        <script type="application/ld+json">{JSON.stringify(jsonLd(event))}</script>
      </SeoHead>

      <header className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-editorial">{event.eyebrow}</p>
          <h1 className="mb-4 font-playfair text-3xl font-bold leading-tight text-foreground sm:text-5xl">{head.question}</h1>
          <div className="space-y-3 text-lg leading-8 text-foreground">
            {stage === 'during' && <EventBrief event={event} />}
            {head.answer.map((p) => <p key={p}>{p}</p>)}
          </div>
          <a href={stage === 'before' ? '#schedule' : '#live'} className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-md border border-primary/60 bg-primary/10 px-4 text-sm font-semibold text-foreground transition-colors hover:bg-primary/20">
            {stage === 'before' ? 'Start times where you are' : 'Every board'}<ChevronDown className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <section className="mt-10 scroll-mt-[calc(var(--nav-block,64px)+16px)]" id="live">
          <H2>{over ? 'Every game and the standings' : 'Live boards and standings'}</H2>
          <RelayLive
            onOpenGame={openGame}
            event={event.relay}
            before={`Every game appears here live, with the standings, from ${localTime(event, first.start)} in ${event.place.city} on ${first.label} (${utcTime(first.start)} UTC).`}
            official={{ href: event.organiser.url, owner: 'The organisers\u2019', label: 'official results', site: 'the organisers\u2019 site' }}
            findExample={`${event.fields[0].players[0].name.split(' ').at(-1)}...`}
          />
        </section>

        {stage === 'before' && event.lastYear && (
          <section className="mt-12 scroll-mt-[calc(var(--nav-block,64px)+16px)]" id="last-year" data-last-year>
            <H2>Last year&rsquo;s games: {event.lastYear.name}</H2>
            <p className="mb-4 text-base leading-7 text-muted-foreground">
              These games were played in {event.lastYear.year}. Open any of them to play through the moves and see its review. The {event.lastYear.year + 1} boards take their place when play begins.
            </p>
            <RelayLive
              onOpenGame={openGame}
              event={event.lastYear.relay}
              year={event.lastYear.year}
              before={`The games of ${event.lastYear.name} appear here.`}
              official={{ href: event.organiser.url, owner: 'The organisers\u2019', label: 'official results', site: 'the organisers\u2019 site' }}
              findExample="Anand..."
            />
          </section>
        )}

        <EventTools event={event} heading={<H2>{over ? 'Try it yourself' : 'While you wait'}</H2>} />

        <section className="mt-12 scroll-mt-[calc(var(--nav-block,64px)+16px)]" id="schedule">
          <H2>{over ? 'The days' : 'When does each day start?'}</H2>
          <Schedule event={event} over={over} />
          <div className="mt-4 space-y-3 text-base leading-7 text-muted-foreground">{event.format.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="mt-12 scroll-mt-[calc(var(--nav-block,64px)+16px)]" id="players">
          <H2>{`Who ${over ? 'played' : 'is playing'} in ${event.name}?`}</H2>
          {/* the answer in sentences first: an assistant quotes a sentence, not a table. Before play the page's first lines name everyone. */}
          {(stage !== 'before' || !event.story) && <div className="mb-6 space-y-3 text-base leading-7 text-foreground">{event.playing.map((p) => <p key={p}>{p}</p>)}</div>}
          {event.story && !over && <Story parts={event.story} />}
          <div className="grid items-start gap-4 sm:grid-cols-2">{event.fields.map((f) => <Field key={f.title} field={f} />)}</div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{event.fieldsNote}</p>
        </section>

        {event.photo && (
          <figure className="mt-10">
            <ResponsivePhoto src={event.photo.src} width={event.photo.width} height={event.photo.height} sizes="(max-width: 896px) 100vw, 864px" alt={event.photo.alt} className="h-auto w-full rounded-lg" />
            <figcaption className="mt-2 text-xs text-muted-foreground">{event.photo.alt}. Photo: {event.photo.credit}</figcaption>
          </figure>
        )}

        {event.past && (
          <section className="mt-12">
            <H2>Who won it before?</H2>
            <PastWinners past={event.past} />
          </section>
        )}

        <section className="mt-12">
          <H2>{`Questions about ${event.name}`}</H2>
          <QuestionList items={event.questions} />
        </section>

        <section className="mt-12">
          <H2>What comes next</H2>
          <Link to={event.next.to} className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60">
            <span><span className="block font-semibold text-foreground">{event.next.label}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{event.next.text}</span></span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </section>

        <section className="mt-12 border-t border-border pt-6 text-xs leading-6 text-muted-foreground">
          <h2 className="mb-2 text-sm font-semibold text-foreground">Sources</h2>
          <ul className="list-disc space-y-1 pl-5">{event.sources.map((s) => <li key={s.text}>{s.text}: <Out href={s.href}>{s.label}</Out></li>)}</ul>
        </section>
      </div>

      <Suspense fallback={null}>
        {game && <RelayGameLayer roundId={game.roundId} gameId={game.gameId} review={layer.params.has('review')} onClose={closeGame} />}
      </Suspense>
    </div>
  );
}

export default function EventPage() {
  const { slug } = useParams();
  const event = eventBySlug(slug);
  return event ? <Event key={event.slug} event={event} /> : <NotFound />;
}
