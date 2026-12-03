import { describe, expect, it } from 'vitest';
import { composeYourDay, dayWord, lastMoveLabel, type AllowanceRead, type LastActivityRead } from './yourDayData';

const NOW = new Date('2026-12-03T19:00:00Z');
const LONDON = { id: 'london', name: 'London System', rootLine: ['d2d4'] };

const allowance = (features: AllowanceRead['features'], member = false): AllowanceRead => ({ identified: true, member, exempt: member, features });
const none: LastActivityRead = { lastAt: null, puzzles: null, opening: null, learning: null, guided: null, game: null };

describe('dayWord', () => {
  it('today, yesterday, a weekday this week, else nothing', () => {
    expect(dayWord('2026-12-03', NOW)).toBe('Today');
    expect(dayWord('2026-12-02', NOW)).toBe('Yesterday');
    expect(dayWord('2026-11-30', NOW)).toBe('On Monday');
    expect(dayWord('2026-11-20', NOW)).toBeNull();
  });
});

describe('lastMoveLabel', () => {
  it("names the last move with its number, White's and Black's", () => {
    expect(lastMoveLabel(['d2d4', 'd7d5', 'c1f4'])).toBe('2.Bf4');
    expect(lastMoveLabel(['d2d4', 'd7d5'])).toBe('1...d5');
  });
  it('says nothing for a move that does not play', () => {
    expect(lastMoveLabel(['d2d5'])).toBeNull();
    expect(lastMoveLabel([])).toBeNull();
  });
});

describe('composeYourDay', () => {
  it('a greeting from the recorded facts only, and Continue for a paused session', () => {
    const day = composeYourDay(
      allowance({ puzzle: { limit: 5, left: 3 } }),
      {
        ...none,
        puzzles: { day: '2026-12-02', attempted: 4, solved: 3, at: '2026-12-02T12:00:00Z' },
        opening: { repertoireId: 'london', status: 'paused', resumable: true, line: ['d7d5', 'c1f4'], startLine: [], at: '2026-12-02T13:00:00Z' },
      },
      [LONDON],
      { now: NOW, premiumPrice: '€22.49' },
    );
    expect(day.greeting).toMatch(/^Good (morning|afternoon|evening)\. Yesterday you solved 3 of 4 puzzles\. You stopped the London System at 2\.Bf4\.$/);
    expect(day.continueTo).toEqual({ label: 'London System', sub: 'You stopped at 2.Bf4', href: '/openings?repertoire=london&mode=train' });
  });

  it('nothing recorded recently: Welcome back, no Continue', () => {
    const day = composeYourDay(allowance({}), { ...none, puzzles: { day: '2026-10-01', attempted: 2, solved: 2, at: '2026-10-01T10:00:00Z' } }, [], { now: NOW, premiumPrice: null });
    expect(day.greeting).toMatch(/Welcome back\.$/);
    expect(day.continueTo).toBeUndefined();
  });

  it('tiles from the counts; a feature switched off is left out, a tile with none is not shown', () => {
    const day = composeYourDay(allowance({
      puzzle: { limit: 5, left: 0 },
      guided_game: null,
      opening_variation: { limit: 1, left: 0, started: true, repertoireId: 'london' },
      opening_session: { limit: 1, left: 1 },
      puzzle_explanation: null,
      explain_position: null,
      game_report: { limit: 1, left: 0 },
      game_puzzles: { limit: 3, left: 3 },
      challenge_session: { limit: 1, left: 1 },
    }), none, [], { now: NOW, premiumPrice: null });
    expect(day.tiles.map((t) => t.title)).toEqual(['Puzzles', 'Openings', 'Your games', 'Champion Challenge']);
    expect(day.tiles[0].rows).toEqual([{ left: 0, limit: 5 }]);
    expect(day.tiles[1].rows).toEqual([{ label: 'New line', text: "Continue today's line" }, { label: 'Training', left: 1, limit: 1 }]);
  });

  it('a member: no tiles', () => {
    const day = composeYourDay(allowance({ puzzle: null }, true), none, [], { now: NOW, premiumPrice: null });
    expect(day.member).toBe(true);
    expect(day.tiles).toEqual([]);
  });
});
