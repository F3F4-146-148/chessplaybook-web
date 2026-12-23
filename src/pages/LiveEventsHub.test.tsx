import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { fixRenderClock } from '@/app/buildClock';
import LiveEventsHub from './LiveEventsHub';

/** The page as the build renders it at a given time. */
function builtAt(iso: string): string {
  fixRenderClock(iso);
  return renderToString(<HelmetProvider><MemoryRouter><LiveEventsHub /></MemoryRouter></HelmetProvider>).replace(/<!-- -->/g, '');
}

describe('/live-events built into its HTML (SEO audit 10)', () => {
  afterEach(() => fixRenderClock(null));

  it("reads the build's clock, not the machine's, in every state of the featured event", () => {
    const before = builtAt('2026-12-24T11:00:00Z');
    expect(before).toContain('Starts in 2d 0h');
    expect(before).not.toContain('Today:');
    expect(builtAt('2026-12-26T09:00:00Z')).toContain('Today:');
    const after = builtAt('2027-01-02T09:00:00Z');
    expect(after).toContain('Completed');
    expect(after).toContain('Results and games');
    expect(after).not.toContain('Today:');
  });

  it('holds its written content without JavaScript', () => {
    const html = builtAt('2026-12-24T11:00:00Z');
    for (const text of ['Live Chess Tournaments', 'World Rapid and Blitz Championship 2026', 'World Chess Championship 2026', 'FIDE World Cup 2025']) {
      expect(html).toContain(text);
    }
  });
});
