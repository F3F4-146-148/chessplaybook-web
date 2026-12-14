import { Link, useParams } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Timer, Trophy, Zap } from 'lucide-react';
import SeoHead, { type RouteMetaKey } from '@/components/SeoHead';
import { EVENT_DAYS, HUB_PATH, PREVIEW_PATH, dayBySlug, dayPath, utcOf, type EventDay } from '@/features/world-rapid-blitz/days';
import NotFound from './NotFound';

/**
 * ONE DAY OF THE WORLD RAPID AND BLITZ 2026, /news/world-rapid-blitz-2026/<slug> (growth W3, owner 2026-12-14).
 *
 * Published before the event as the day's preview (its programme in Istanbul time and UTC, what it decides, what we
 * will watch) and replaced at the same address by the day's report on that evening, with route-meta's title,
 * description and dateModified rewritten then. Data: src/features/world-rapid-blitz/days.ts.
 */

const NAV_BUTTON =
  'inline-flex items-center gap-1.5 rounded-md border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary/20 transition-colors';

function DayNav({ day }: { day: EventDay }) {
  const i = EVENT_DAYS.findIndex((d) => d.slug === day.slug);
  const prev = EVENT_DAYS[i - 1];
  const next = EVENT_DAYS[i + 1];
  return (
    <nav aria-label="The other days" className="flex flex-wrap justify-center gap-3">
      {prev && (
        <Link to={dayPath(prev.slug)} className={NAV_BUTTON}><ChevronLeft className="h-4 w-4" aria-hidden />{prev.label}</Link>
      )}
      <Link to={HUB_PATH} className={NAV_BUTTON}><CalendarDays className="h-4 w-4" aria-hidden />All five days</Link>
      {next && (
        <Link to={dayPath(next.slug)} className={NAV_BUTTON}>{next.label}<ChevronRight className="h-4 w-4" aria-hidden /></Link>
      )}
    </nav>
  );
}

function Schedule({ day }: { day: EventDay }) {
  return (
    <div className="my-6 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <caption className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {day.dateLabel}, Istanbul time (UTC+3) and UTC
        </caption>
        <thead>
          <tr className="border-b border-border">
            {['Istanbul', 'UTC', 'Open', 'Women'].map((h) => (
              <th key={h} scope="col" className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {day.schedule.map((row) => (
            <tr key={`${row.local}-${row.open ?? ''}-${row.women ?? ''}-${row.both ?? ''}`} className="border-b border-border/40 last:border-0">
              <td className="px-3 py-2 tabular-nums text-foreground">{row.local}</td>
              <td className="px-3 py-2 tabular-nums text-muted-foreground">{utcOf(row.local)}</td>
              {row.both ? (
                <td colSpan={2} className="px-3 py-2 text-foreground">{row.both}</td>
              ) : (
                <>
                  <td className="px-3 py-2 text-muted-foreground">{row.open ?? ''}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.women ?? ''}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const WorldRapidBlitz2026Day = () => {
  const { slug } = useParams();
  const day = dayBySlug(slug);
  if (!day) return <NotFound />;
  const EventIcon = day.event === 'rapid' ? Timer : Zap;

  return (
    <div className="flex flex-col bg-background">
      <SeoHead routeKey={`news/world-rapid-blitz-2026/${day.slug}` as RouteMetaKey} />

      <div className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-editorial">
            <EventIcon className="mr-1.5 inline h-4 w-4 align-[-2px]" aria-hidden />
            Preview &middot; {day.label} &middot; {day.dateLabel}
          </p>
          <h1 className="mb-4 font-playfair text-4xl font-bold leading-tight text-foreground sm:text-5xl">{day.heading}</h1>
          <p className="mx-auto mb-6 max-w-3xl font-playfair text-xl text-link sm:text-2xl">{day.standfirst}</p>
          <DayNav day={day} />
        </div>
      </div>

      <article className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
        <p className="mt-8 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
          {day.titleDay && <Trophy className="mr-1.5 inline h-4 w-4 align-[-2px] text-link" aria-hidden />}
          This is our preview of the day. On the evening of {day.dateLabel.split(' ').slice(1).join(' ')}, after the last
          game, this page becomes our report on it.
        </p>

        <section className="mt-10">
          <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">The programme</h2>
          <p className="text-base leading-7 text-muted-foreground">{day.roundsLabel}.</p>
          <Schedule day={day} />
        </section>

        {day.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{s.title}</h2>
            <div className="space-y-4 text-base leading-7 text-muted-foreground">
              {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
          </section>
        ))}

        <section className="mt-10">
          <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">More on the event</h2>
          <p className="text-base leading-7 text-muted-foreground">
            The whole week, with every day&rsquo;s schedule, is on our{' '}
            <Link to={HUB_PATH} className="text-link underline">World Rapid and Blitz 2026</Link> page. The field and the
            favourites are in our <Link to={PREVIEW_PATH} className="text-link underline">preview</Link>, and every
            champion since 2012 on the <Link to="/champions/rapid" className="text-link underline">World Rapid Champions</Link>{' '}
            and <Link to="/champions/blitz" className="text-link underline">World Blitz Champions</Link> pages.
          </p>
        </section>

        <div className="mt-10"><DayNav day={day} /></div>

        <section className="mt-12 border-t border-border pt-6 text-xs leading-6 text-muted-foreground">
          <h2 className="mb-2 text-sm font-semibold text-foreground">Sources</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Schedule: <a href="https://worldrapidandblitz.fide.com/schedule" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE World Rapid and Blitz Championships 2026</a> (read on 14 December 2026)</li>
            <li>Format: FIDE&rsquo;s regulations for the <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_open.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">open</a> and <a href="https://handbook.fide.com/files/handbook/wrbc_regulations_2026_women.pdf" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">women&rsquo;s</a> championships</li>
            <li>Entry lists and ratings: FIDE&rsquo;s entry lists, read on 12 December 2026</li>
          </ul>
        </section>
      </article>
    </div>
  );
};

export default WorldRapidBlitz2026Day;
