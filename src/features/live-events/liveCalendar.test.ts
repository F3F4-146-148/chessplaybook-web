import { describe, expect, it } from 'vitest';
import { EVENT_DAYS, HUB_PATH } from '@/features/world-rapid-blitz/days';
import { HUB_PATH as TATA_PATH, ROUND_DAYS } from '@/features/tata-steel/edition2027';
import { EVENTS, eventPath } from '@/features/events/events';
import { liveEventAt } from './liveCalendar';

const at = (iso: string) => liveEventAt(Date.parse(iso));

describe('the live calendar', () => {
  it.each(EVENT_DAYS)('is playing from the first round of $slug', (day) => {
    const start = Date.parse(`${day.date}T${day.firstRound.utc}Z`);
    expect(liveEventAt(start)).toEqual({ path: HUB_PATH, playing: true });
    expect(liveEventAt(start - 60_000)).toEqual({ path: HUB_PATH, playing: false });
  });

  it.each(ROUND_DAYS)('follows Tata Steel on $date', (day) => {
    const iso = `2027-01-${day.date.slice(0, 2)}`;
    const start = Date.parse(`${iso}T${day.utc ?? '14:00'}Z`);
    expect(liveEventAt(start)).toEqual({ path: TATA_PATH, playing: day.round !== null });
    expect(liveEventAt(start - 60_000)).toEqual({ path: TATA_PATH, playing: false });
  });

  it.each(EVENTS.flatMap((e) => e.days.map((d) => ({ path: eventPath(e), ...d }))))('is playing on $label', (d) => {
    expect(liveEventAt(Date.parse(d.start))).toEqual({ path: d.path, playing: true });
    expect(liveEventAt(Date.parse(d.start) - 60_000)).toEqual({ path: d.path, playing: false });
    expect(liveEventAt(Date.parse(d.end))).toEqual({ path: d.path, playing: false });
  });

  it('is off outside the events', () => {
    expect(at('2026-12-25T23:59Z')).toBeNull();
    expect(at('2026-12-31T00:00Z')).toBeNull();
    expect(at('2027-02-01T00:00Z')).toBeNull();
  });

  it('stops playing in the evening', () => {
    expect(at('2026-12-26T17:30Z')).toEqual({ path: HUB_PATH, playing: false });
  });
});
