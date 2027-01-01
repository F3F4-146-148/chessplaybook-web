import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';
import type { ChessEvent } from './eventTypes';

/**
 * SOMETHING TO DO HERE WHILE NOTHING IS BEING PLAYED (#1308, wording by the owner 2027-01-01). 428 people came to the World Rapid
 * and Blitz pages in six days, and the puzzles, Game review and Play online were opened by 4 of them: nothing led there.
 */
export function EventTools({ event, heading }: { event: ChessEvent; heading: React.ReactNode }) {
  const tools = [
    ...(event.challenge ? [{
      to: `/champion-challenge/${event.challenge.champion}`,
      title: `Guess ${event.challenge.short}\u2019s moves`,
      text: `Real positions from ${event.challenge.name}\u2019s games. Play your move, get a score out of 100, then see what ${event.challenge.short} played. One session a day is free.`,
    }] : []),
    { to: '/game-review', title: 'Review your own game', text: 'Type your Chess.com or Lichess name and pick a game. See your mistakes and the better moves. Free, no sign-up.' },
    { to: '/puzzles', title: 'Solve puzzles at your level', text: 'Free, with no daily limit.' },
  ];
  return (
    <section className="mt-12" data-event-tools>
      {heading}
      <ul className={`grid gap-3 ${tools.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {tools.map(({ to, title, text }) => (
          <li key={to}>
            <Link to={to} onClick={() => logGA4Event({ name: 'event_tool_clicked', params: { to, from: `/events/${event.slug}` } })}
              className="group flex h-full items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/60 md:items-start">
              <span><span className="block font-semibold text-foreground">{title}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{text}</span></span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
