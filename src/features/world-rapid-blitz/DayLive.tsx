/**
 * THE DAY'S PAGE WHILE THE DAY IS PLAYED (owner, 2026-12-27): the leaders, then every round begun today, newest first,
 * with our own lines on it, the top boards and the upsets. Nothing here needs a deploy: the boards and the standings come
 * from our relay, the lines from NOTES_URL. The built page holds the first line only, so nothing differs on hydration;
 * scripts/events/bake-live-page.mjs writes the leaders and our lines into the served page (LiveBrief, Baked).
 */
import { Link } from 'react-router-dom';
import { ChevronRight, Radio } from 'lucide-react';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { HUB_PATH, type EventDay } from './days';
import { NOTES_URL, daySlots, shortName, upsets, type LiveNote } from './dayRounds';
import { BeforeTheBlitz } from './BeforeTheBlitz';
import { Baked, LiveBrief } from './LiveBrief';
import { BODHANA_ID } from './AboutBodhana';
import { DayStatus } from './DayStatus';
import { splitLabel } from './RelayControls';
import {
  displayName, inPlay, overviewUrl, resultLabel, roundUrl, scoreLabel, standingsUrl, usePolled,
  type RelayBoard, type RelayOverview, type RelayRound, type RelayRoundBoards, type RelaySection, type RelayStanding,
} from './relay';

const TOP = 5;
const LEADERS = 8;
const gamePath = (b: RelayBoard) => `${HUB_PATH}#game=${b.roundId}.${b.gameId}`;
const part = (s: RelaySection) => splitLabel(s.label).part || s.label;

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{children}</h2>
);

function Leaders({ section }: { section: RelaySection }) {
  const { data } = usePolled<{ players?: RelayStanding[] }>(standingsUrl(section.key), 60_000);
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <h3 className="mb-1 text-base font-semibold text-foreground">{part(section)}</h3>
      <ol className="min-h-[14rem] text-sm leading-7">
        {data?.players?.slice(0, LEADERS).map((p, i) => (
          <li key={p.name} className="flex items-baseline gap-2">
            <span className="w-4 shrink-0 tabular-nums text-muted-foreground">{p.rank ?? i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-foreground">{displayName(p.name)}</span>
            <span className="font-semibold tabular-nums text-foreground">{scoreLabel(p.score)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One game on a line, the winner in bold; a press opens it on our board. */
function GameLine({ b }: { b: RelayBoard }) {
  const won = (side: '1-0' | '0-1') => (b.result === side ? 'font-semibold text-foreground' : 'text-muted-foreground');
  return (
    <Link to={gamePath(b)} className="grid min-h-10 grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] items-center gap-2 rounded-md px-2 text-sm hover:bg-muted">
      <span className={`truncate text-right ${won('1-0')}`}>{shortName(b.white.name)}</span>
      <span className={`text-center font-semibold tabular-nums ${inPlay(b) ? 'text-live' : 'text-link'}`}>{resultLabel(b.result, b.lastMove)}</span>
      <span className={`truncate ${won('0-1')}`}>{shortName(b.black.name)}</span>
    </Link>
  );
}

function RoundGames({ section, round }: { section: RelaySection; round: RelayRound }) {
  const { data, failed } = usePolled<RelayRoundBoards>(roundUrl(section.key, round.n), round.ongoing ? 30_000 : null);
  const left = data?.boards.filter((b) => b.result === '*').length ?? 0;
  const surprises = data ? upsets(data.boards, TOP) : [];
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-1 flex items-center justify-between gap-2 px-2">
        <h4 className="text-base font-semibold text-foreground">{part(section)}, {round.name.toLowerCase()}</h4>
        {round.ongoing && left > 0 && (
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-live"><Radio className="h-3 w-3" aria-hidden />{left} in play</span>
        )}
      </div>
      {!data && <p className="px-2 py-2 text-sm text-muted-foreground">{failed ? 'This round cannot be read right now. It will try again.' : 'Loading the round...'}</p>}
      {data?.boards.length === 0 && <p className="px-2 py-2 text-sm text-muted-foreground">The games appear here once the round starts.</p>}
      {data?.boards.slice(0, TOP).map((b) => <GameLine key={b.gameId} b={b} />)}
      {surprises.length > 0 && (
        <>
          <p className="mt-2 border-t border-border px-2 pb-1 pt-2 text-sm font-semibold text-foreground">Surprises</p>
          {surprises.map(({ board, gap }) => (
            <div key={board.gameId}>
              <GameLine b={board} />
              <p className="-mt-1 pb-1 text-center text-xs text-muted-foreground">The winner is rated {gap} points lower</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function Note({ note }: { note: LiveNote }) {
  return (
    <div className="mb-4 space-y-4 text-base leading-7 text-foreground">
      {note.paragraphs.map((p) => <p key={p}>{p}</p>)}
      {note.photo && (
        <figure>
          <ResponsivePhoto src={note.photo.src} width={note.photo.width} height={note.photo.height} alt={note.photo.alt} className="h-auto w-full rounded-lg" />
          <figcaption className="mt-2 text-xs text-muted-foreground">{note.photo.alt}. PHOTO: {note.photo.credit}</figcaption>
        </figure>
      )}
    </div>
  );
}

export function DayLive({ day }: { day: EventDay }) {
  const overview = usePolled<RelayOverview>(overviewUrl(), 60_000);
  const notes = usePolled<{ notes: LiveNote[] }>(NOTES_URL, 60_000);
  const sections = (overview.data?.sections ?? []).filter((s) => s.key.startsWith(`${day.event}-`));
  const slots = daySlots(day, sections);
  return (
    <>
      <p className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
        <span className="min-w-0 flex-1 basis-64">The results and the leaders update by themselves. We add our own lines after each round, and our full report in the evening.</span>
        <Link to={`${HUB_PATH}#live`} className="inline-flex items-center gap-0.5 font-semibold text-link hover:underline">Every board live<ChevronRight className="h-4 w-4" aria-hidden /></Link>
      </p>

      <DayStatus sections={sections} />

      <section className="mt-10">
        <H2>The leaders now</H2>
        <LiveBrief event={day.event} className="mb-4" />
        {/* no empty boxes before the day's first round (2026-12-29) */}
        {!(overview.data && slots.length === 0) && (
        <div className="grid min-h-72 gap-3 sm:grid-cols-2">
          {sections.filter((s) => s.kind === 'swiss').map((s) => <Leaders key={s.key} section={s} />)}
        </div>
        )}
        {day.event === 'blitz' && (
          <a href={`#${BODHANA_ID}`} className="mt-3 inline-flex min-h-10 items-center gap-0.5 text-sm font-semibold text-link hover:underline">Who is Bodhana Sivanandan?<ChevronRight className="h-4 w-4" aria-hidden /></a>
        )}
      </section>

      <section className="mt-10">
        <H2>Round by round</H2>
        {slots.length === 0 && (
          <>
            <p className="text-base leading-7 text-muted-foreground">
              {overview.failed ? 'The rounds cannot be read right now. They will appear here as soon as they can.' : 'Each round appears here once it starts.'}
            </p>
            <Baked slot="notes" className="mt-4 space-y-4 text-base leading-7 text-foreground" />
            {overview.data && day.slug === 'blitz-day-1' && <div className="mt-6"><BeforeTheBlitz sectionKey="blitz-open" /></div>}
          </>
        )}
        {slots.map((slot) => (
          <div key={slot.key} className="mb-8" data-live-slot={slot.key}>
            <h3 className="mb-3 font-playfair text-xl font-bold text-foreground">
              {slot.rounds.map(({ section, round }) => `${round.name} (${part(section).toLowerCase()})`).join(', ')}
            </h3>
            {slot.rounds.flatMap(({ section, round }) => (notes.data?.notes ?? []).filter((n) => n.round === `${section.key}-${round.n}`))
              .map((n) => <Note key={n.round} note={n} />)}
            <div className="grid items-start gap-3 md:grid-cols-2">
              {slot.rounds.map(({ section, round }) => <RoundGames key={section.key} section={section} round={round} />)}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
