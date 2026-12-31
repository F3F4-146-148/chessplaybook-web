/** The leaders' sentences of an event, the section played last first. Read by the page and by scripts/events. */
import { leaderLine } from '../world-rapid-blitz/briefText.ts';
import type { RelaySection, RelayStanding } from '../world-rapid-blitz/relay';
import type { ChessEvent } from './eventTypes';

export function eventLines(event: ChessEvent, sections: RelaySection[], standings: Record<string, RelayStanding[]>): string[] {
  const known = event.sections.flatMap((s) => { const relay = sections.find((r) => r.key === s.key && r.rounds.length > 0); return relay ? [{ ...s, relay }] : []; });
  const begun = known.filter((s) => s.relay.rounds.some((r) => r.ongoing || r.finished));
  // Before the first game: when the first group starts, open and women on their own lines.
  const shown = begun.length ? [...begun].reverse().sort((a, b) => lastStart(b.relay) - lastStart(a.relay) || known.indexOf(a) - known.indexOf(b)) : known.filter((s) => s.group === known[0].group);
  return shown.flatMap((s) => {
    const line = leaderLine(s.name, s.relay, standings[s.key] ?? [], event.place);
    return line ? [line] : [];
  });
}

const lastStart = (s: RelaySection) => Math.max(0, ...s.rounds.filter((r) => r.ongoing || r.finished).map((r) => r.startsAt ?? 0));
