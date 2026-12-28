/**
 * Who is leading, in sentences, at the top of the live day and of the event page. The served page can already hold them
 * (scripts/events/bake-live-page.mjs writes them there for readers that run no code, ChatGPT first): React leaves that text
 * alone when it takes the page over, and shows its own once the standings are here.
 */
import { useEffect, useState } from 'react';
import { briefLine, updatedLine } from './briefText';
import { overviewUrl, standingsUrl, usePolled, type RelayOverview, type RelayStanding } from './relay';

/** An empty place in the built page that the script fills. */
export function Baked({ slot, className }: { slot: 'brief' | 'notes'; className?: string }) {
  return <div data-baked={slot} className={className} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}

const STYLE = 'space-y-3 text-base leading-7 text-foreground';

export function LiveBrief({ event, className = '' }: { event: 'rapid' | 'blitz'; className?: string }) {
  const overview = usePolled<RelayOverview>(overviewUrl(), 60_000);
  const open = usePolled<{ players?: RelayStanding[] }>(standingsUrl(`${event}-open`), 60_000);
  const women = usePolled<{ players?: RelayStanding[] }>(standingsUrl(`${event}-women`), 60_000);
  const [at, setAt] = useState(0);
  useEffect(() => { if (open.data || women.data) setAt(Date.now()); }, [open.data, women.data]);

  const lines = ([['open', open.data], ['women', women.data]] as const).flatMap(([part, data]) => {
    const section = overview.data?.sections.find((s) => s.key === `${event}-${part}`);
    const line = section && data?.players && briefLine(event, section, data.players);
    return line ? [line] : [];
  });
  if (!lines.length || !at) return <div className={className}><Baked slot="brief" className={STYLE} /></div>;
  return (
    <div className={className}>
      <div className={STYLE}>
        {lines.map((l) => <p key={l}>{l}</p>)}
        <p className="text-sm text-muted-foreground">{updatedLine(at)}</p>
      </div>
    </div>
  );
}
