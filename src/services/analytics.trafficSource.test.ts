import { afterEach, describe, expect, it, vi } from 'vitest';
import { logGA4Event, toGtagParams } from './analytics';

/* GA4 reads an event parameter called `source` (or `medium`, `campaign`) as the visit's traffic source.
 * Our events sent `source: 'compact'` and similar, which filed real visits under those words (2026-12-12). */
describe('event parameters never overwrite the traffic source', () => {
  afterEach(() => {
    delete (window as { gtag?: unknown }).gtag;
  });

  it('renames source, medium and campaign and keeps everything else', () => {
    expect(toGtagParams({ source: 'compact', medium: 'x', campaign: 'y', from: '/puzzles', level: 3 }))
      .toEqual({ origin: 'compact', origin_medium: 'x', origin_campaign: 'y', from: '/puzzles', level: 3 });
    expect(toGtagParams(undefined)).toEqual({});
  });

  it('logGA4Event sends origin, never source', () => {
    const gtag = vi.fn();
    (window as { gtag?: unknown }).gtag = gtag;
    logGA4Event({ name: 'online_full_analysis_opened', params: { source: 'compact' } });
    expect(gtag).toHaveBeenCalledTimes(1);
    const sent = gtag.mock.calls[0][2] as Record<string, unknown>;
    expect(sent.origin).toBe('compact');
    expect('source' in sent).toBe(false);
  });
});
