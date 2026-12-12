import { describe, expect, it } from 'vitest';
import { stripState } from './HomeLiveStrip';

describe('the homepage Live strip', () => {
  it('says the game is live while it is on, and links to the game', () => {
    const s = stripState(new Date('2026-11-29T15:30:00Z'));
    expect(s).toMatchObject({ live: true, to: '/world-championship-2026#game=5', text: 'Game 5 is live now' });
  });

  it('gives the start time before the game, without saying it is live', () => {
    const s = stripState(new Date('2026-11-29T09:00:00Z'));
    expect(s?.live).toBe(false);
    expect(s?.to).toBe('/world-championship-2026#game=5');
    expect(s?.text).toMatch(/^Game 5 today at /);
  });

  it('points to the game once it is over', () => {
    expect(stripState(new Date('2026-11-29T22:30:00Z'))).toMatchObject({ live: false, text: 'Game 5 is over. See how it went' });
  });

  it('names the next game on a rest day, linking to the hub', () => {
    const s = stripState(new Date('2026-12-01T10:00:00Z'));
    expect(s?.to).toBe('/world-championship-2026');
    expect(s?.text).toMatch(/^Rest day\. Game 7 on /);
  });

  it('is gone after the match, so it never leads to an empty page', () => {
    expect(stripState(new Date('2026-12-13T10:00:00Z'))).toBeNull();
    expect(stripState(new Date('2027-03-01T10:00:00Z'))).toBeNull();
  });
});
