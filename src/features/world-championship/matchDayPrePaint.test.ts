import { afterEach, describe, expect, it, vi } from 'vitest';
import { calendarState } from './match';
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
  // Each instant is checked against the app's own answer, so the script cannot drift from calendarState.
  it.each([
    '2026-11-21T22:59:00Z', // 23:59 in Geneva the day before the opening ceremony
    '2026-11-21T23:00:00Z', // midnight in Geneva: the opening ceremony's day
    '2026-12-02T14:30:00Z', // game 7, live
    '2026-12-12T22:59:00Z', // the last minute of the closing day
    '2026-12-12T23:00:00Z', // the day after
    '2027-03-01T12:00:00Z',
  ])('marks <html> exactly when calendarState says the match is on: %s', (iso) => {
    expect(run(iso)).toBe(calendarState(new Date(iso)).duringMatch);
  });
});
