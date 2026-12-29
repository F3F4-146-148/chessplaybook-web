/**
 * WHEN THE NEXT ROUND STARTS, AND WHEN IT IS LATE, on the day's own page (owner, 2026-12-29: the blitz has a round every half
 * hour, so rounds will run late, and most visitors from ChatGPT land here, not on the boards). The same sentences as above
 * the boards (startLine), for the open and the women.
 */
import { useEffect, useState } from 'react';
import { RelayStatus, splitLabel } from './RelayControls';
import { defaultRound, rapidBlitzDelay, roundUrl, startLine, usePolled, type RelayRoundBoards, type RelaySection } from './relay';

function SectionStatus({ section }: { section: RelaySection }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 10_000); return () => clearInterval(id); }, []);
  const n = defaultRound(section);
  const round = section.rounds.find((r) => r.n === n);
  const boards = usePolled<RelayRoundBoards>(round?.ongoing ? roundUrl(section.key, round.n) : null, 15_000).data;
  // "Ongoing" is only the planned time: whether the round has begun is known from its games.
  if (!round || (round.ongoing && boards?.n !== round.n)) return null;
  const games = boards?.boards ?? [];
  const moving = round.ongoing ? games.some((b) => b.lastMove) : undefined;
  const left = games.filter((b) => b.result === '*').length;
  const line = startLine(section, round.n, rapidBlitzDelay(section.key), now, moving);
  const playing = moving && left > 0 ? `${round.name} in play, ${left} ${left === 1 ? 'game' : 'games'} going on` : null;
  if (!line && !playing) return null;
  return (
    <div data-day-status={section.key}>
      <h3 className="px-1 text-sm font-semibold text-muted-foreground">{splitLabel(section.label).part || section.label}</h3>
      <RelayStatus playing={playing} line={line} />
    </div>
  );
}

export function DayStatus({ sections }: { sections: RelaySection[] }) {
  return (
    <div className="mt-4 space-y-3">
      {sections.filter((s) => s.kind === 'swiss').map((s) => <SectionStatus key={s.key} section={s} />)}
    </div>
  );
}
