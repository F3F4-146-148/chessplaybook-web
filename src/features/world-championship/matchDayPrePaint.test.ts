import { afterEach, describe, expect, it, vi } from 'vitest';
import { liveEventAt } from '../live-events/liveCalendar';
import { MATCH_DAY_ATTRIBUTE, matchDayPrePaintScript } from './matchDayPrePaint';

const run = (iso: string) => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(iso));
  const attrs: Record<string, string> = {};
  const document = { documentElement: { setAttribute: (k: string, v: string) => { attrs[k] = v; } } };
  const body = matchDayPrePaintScript().replace(/^<script>/, '').replace(/<\/script>$/, '');
  new Function('document', body)(document);
  return MATCH_DAY_ATTRIBUTE in attrs;
};

afterEach(() => { vi.useRealTimers(); });

describe('match-day pre-paint script', () => {
  // Each instant is checked against the nav's own answer, so the script cannot drift from the live calendar.
  it.each([
    '2026-12-25T23:59:00Z', // the minute before the Rapid and Blitz
    '2026-12-26T00:00:00Z',
    '2026-12-30T23:59:00Z',
    '2026-12-31T00:00:00Z',
    '2027-01-21T12:00:00Z', // Tata Steel, a rest day
    '2027-03-01T12:00:00Z',
  ])('marks <html> exactly when an event is on: %s', (iso) => {
    expect(run(iso)).toBe(liveEventAt(Date.parse(iso)) !== null);
  });
});
