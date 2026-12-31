/**
 * THE EVENT ON NOW, first on the app's home screen (owner, 2026-12-27: in the app "you can't see the boards live"): the
 * first board of the latest round, whether it is in play or when the next one starts, and one press to every board.
 * It is there only while the live calendar says an event is on (liveCalendar.ts); an event needs its line in EVENTS.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Radio } from 'lucide-react';
import type { Key } from '@lichess-org/chessground/types';
import { EVENTS as EVENTS_WITH_A_PAGE, eventPath } from '@/features/events/events';
import { liveEventAt } from '@/features/live-events/liveCalendar';
import {
  RELAY_EVENT, defaultRound, defaultSection, overviewUrl, rapidBlitzDelay, resultLabel, roundSoon, roundUrl, startLine, startsSoon, surname, usePolled,
  type RelayOverview, type RelayRoundBoards,
} from '@/features/world-rapid-blitz/relay';

const ChessBoard = lazy(() => import('@/components/chess/ChessBoard').then((m) => ({ default: m.ChessBoard })));

interface AppEvent { title: string; relay: string; delayMin: (section: string) => number }
const EVENTS: Record<string, AppEvent> = {
  '/world-rapid-blitz-championship': { title: 'World Rapid and Blitz', relay: RELAY_EVENT, delayMin: rapidBlitzDelay },
  ...Object.fromEntries(EVENTS_WITH_A_PAGE.map((e) => [eventPath(e), { title: e.name, relay: e.relay, delayMin: () => 0 }])),
};

function Card({ path, event }: { path: string; event: AppEvent }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 10_000); return () => clearInterval(id); }, []);
  const overview = usePolled<RelayOverview>(overviewUrl(event.relay), 60_000);
  const sections = overview.data?.sections ?? [];
  const section = sections.find((s) => s.key === defaultSection(sections, now, 0));
  const round = section?.rounds.find((r) => r.n === defaultRound(section, now));
  const next = roundSoon(section, now);
  const boards = usePolled<RelayRoundBoards>(
    section && round ? roundUrl(section.key, round.n, event.relay) : null,
    round && (round.ongoing || startsSoon(round, now)) ? 15_000 : null,
  );
  // The newest round that has moves, as on the event's page (owner, 2026-12-29): the next one from its first move.
  const paired = usePolled<RelayRoundBoards>(section && next ? roundUrl(section.key, next.n, event.relay) : null, 15_000);
  const hasMoves = (d: RelayRoundBoards | null) => !!d?.boards.some((b) => b.lastMove);
  const before = section && round && boards.data && !hasMoves(boards.data) ? section.rounds.find((r) => r.n === round.n - 1) : undefined;
  const played = usePolled<RelayRoundBoards>(section && before ? roundUrl(section.key, before.n, event.relay) : null, null);
  const shown = [paired.data, boards.data, played.data].find(hasMoves) ?? boards.data;
  const board = shown?.boards[0];
  const left = boards.data?.boards.filter((b) => b.result === '*').length ?? 0;
  const moving = !!boards.data?.boards.some((b) => b.lastMove);
  const inPlay = !!round && moving && left > 0;
  const line = section && round && !inPlay ? startLine(section, round.n, event.delayMin(section.key), now, boards.data ? moving : undefined) : null;
  const over = !!board && board.result !== '*';
  const status = inPlay ? `${round.name}, ${left} ${left === 1 ? 'game' : 'games'} going on`
    : line ? line.late ?? line.text : 'Every board, result and the standings';
  const lastMove = board?.lastMove && board.lastMove.length >= 4 ? [board.lastMove.slice(0, 2), board.lastMove.slice(2, 4)] as Key[] : undefined;
  return (
    <Link to={path} className="app-event">
      <span className="app-event-board" aria-hidden>
        {board && (
          <Suspense fallback={null}>
            <ChessBoard fen={board.fen} lastMove={lastMove} viewOnly coordinates={false} size="100%" animationDuration={0} />
          </Suspense>
        )}
      </span>
      <span className="app-event-text">
        <span className="app-event-title">{event.title}</span>
        <span className="app-row-sub">
          {inPlay && <span className="app-event-live"><Radio aria-hidden />Live</span>}{inPlay && ' '}{status}
        </span>
        {board && (
          <span className="app-event-game">
            {[board.black, board.white].map((p, i) => (
              <span key={p.name}><span className="truncate">{surname(p.name)}</span>{over && <span>{resultLabel(board.result).split('-')[1 - i]}</span>}</span>
            ))}
          </span>
        )}
        <span className="app-event-more">See all boards<ChevronRight aria-hidden /></span>
      </span>
    </Link>
  );
}

export function EventCard() {
  const [on] = useState(() => liveEventAt(Date.now()));
  const event = on && EVENTS[on.path];
  return on && event ? <Card path={on.path} event={event} /> : null;
}
