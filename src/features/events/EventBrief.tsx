/**
 * Who is leading, in sentences, for each section that has begun (else when the first starts). The served page holds the same
 * lines (scripts/events/bake-event-page.mjs) for readers that run no code, ChatGPT first; React leaves them until its own are here.
 */
import { useEffect, useState } from 'react';
import { Baked } from '@/features/world-rapid-blitz/LiveBrief';
import { updatedLine } from '@/features/world-rapid-blitz/briefText';
import { overviewUrl, standingsUrl, usePolled, type RelayOverview, type RelayStanding } from '@/features/world-rapid-blitz/relay';
import { eventLines } from './eventLines';
import type { ChessEvent } from './eventTypes';

const STYLE = 'space-y-3 text-lg leading-8 text-foreground';

export function EventBrief({ event }: { event: ChessEvent }) {
  const overview = usePolled<RelayOverview>(overviewUrl(event.relay), 60_000);
  const [standings, setStandings] = useState<Record<string, RelayStanding[]>>({});
  const [at, setAt] = useState(0);
  const begun = (overview.data?.sections ?? []).filter((s) => s.rounds.some((r) => r.ongoing || r.finished)).map((s) => s.key).join(' ');
  useEffect(() => {
    if (!begun) return;
    let off = false;
    void Promise.all(begun.split(' ').map(async (key) => {
      const res = await fetch(standingsUrl(key, event.relay));
      return [key, res.ok ? ((await res.json()) as { players?: RelayStanding[] }).players ?? [] : null] as const;
    })).then((read) => {
      if (off) return;
      setStandings((was) => ({ ...was, ...Object.fromEntries(read.filter(([, p]) => p !== null)) as Record<string, RelayStanding[]> }));
      setAt(Date.now());
    }).catch(() => undefined);
    return () => { off = true; };
    // the overview is read every minute, and each read brings the standings with it
  }, [begun, overview.data, event.relay]);

  const lines = overview.data ? eventLines(event, overview.data.sections, standings) : [];
  if (!lines.length || (begun && !at)) return <Baked slot="brief" className={STYLE} />;
  return (
    <div className={STYLE}>
      {lines.map((l) => <p key={l}>{l}</p>)}
      <p className="text-sm text-muted-foreground">{updatedLine(at || Date.now(), event.place)}</p>
    </div>
  );
}
