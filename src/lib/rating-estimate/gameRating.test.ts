import { describe, expect, it } from 'vitest';
import { gameRatings, timeClassOf } from './gameRating';

/*
  #900: the game rating by the Lichess fit. The expected values are the fit's own Python (game_rating_fit.py's
  function on fit.json, numpy's interp), so a change to the constants or the interpolation shows here.
*/
describe('gameRatings', () => {
  const cases: Array<[Parameters<typeof gameRatings>[0]['timeClass'], number, number, number, number, number, number]> = [
    ['rapid', 2415, 2434, 85.39, 96.42, 1892, 2957],
    ['blitz', 1200, 1300, 70.0, 82.0, 935, 1565],
    ['classical', 1600, 1550, 88.0, 75.0, 2005, 1145],
    ['rapid', 500, 3000, 60.0, 90.0, 228, 3272],
  ];
  for (const [timeClass, whiteRating, blackRating, whiteAccuracy, blackAccuracy, w, b] of cases) {
    it(`${timeClass} ${whiteRating} (${whiteAccuracy}) against ${blackRating} (${blackAccuracy})`, () => {
      const g = gameRatings({ whiteRating, blackRating, whiteAccuracy, blackAccuracy, timeClass })!;
      expect(Math.abs(g.white - w)).toBeLessThanOrEqual(1);
      expect(Math.abs(g.black - b)).toBeLessThanOrEqual(1);
    });
  }

  it('equal accuracy relative to each rating leaves both ratings as they are', () => {
    const g = gameRatings({ whiteRating: 1500, blackRating: 1500, whiteAccuracy: 80, blackAccuracy: 80, timeClass: 'rapid' })!;
    expect(g).toEqual({ white: 1500, black: 1500 });
  });

  it('a game without both ratings has no game rating (owner, option 1)', () => {
    expect(gameRatings({ whiteRating: 1500, blackRating: null, whiteAccuracy: 80, blackAccuracy: 80, timeClass: 'rapid' })).toBeNull();
    expect(gameRatings({ whiteAccuracy: 80, blackAccuracy: 80, timeClass: 'rapid' })).toBeNull();
  });
});

describe('timeClassOf', () => {
  it('classes a TimeControl by base + 40 x increment, as Lichess', () => {
    expect(timeClassOf('180+2')).toBe('blitz');
    expect(timeClassOf('60+0')).toBe('blitz'); // bullet takes the blitz function
    expect(timeClassOf('600')).toBe('rapid');
    expect(timeClassOf('600+5')).toBe('rapid');
    expect(timeClassOf('1800+0')).toBe('classical');
    expect(timeClassOf('1/86400')).toBe('classical');
  });

  it('takes rapid when the game gives no time control or an unreadable one', () => {
    expect(timeClassOf(undefined)).toBe('rapid');
    expect(timeClassOf('?')).toBe('rapid');
  });
});
