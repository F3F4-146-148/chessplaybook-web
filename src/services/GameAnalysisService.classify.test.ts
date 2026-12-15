import { describe, expect, it } from 'vitest';
import { classifyMove, expectedPoints, expectedPointsK, DEFAULT_RATING } from './GameAnalysisService';

/*
  #899: move classes by expected points (chess.com's model, the owner 2026-12-15). Evaluations from the mover's
  side, in pawns. The rows are the owner's #815 examples, now as chess.com's model classes them at a 2400 player's
  curve; -3 to -6 was an inaccuracy under #815 and is a mistake here (the owner chose chess.com's).
*/
const AT_2400: Array<[number, number, string]> = [
  [0.0, -2.5, 'blunder'],
  [2.0, -0.5, 'blunder'],
  [3.0, 0.0, 'blunder'],
  [5.0, 2.5, 'mistake'],
  [8.0, 3.0, 'mistake'],
  [-1.5, -4.0, 'mistake'],
  [-3.0, -6.0, 'mistake'],
];

describe('classifyMove, expected points (#899)', () => {
  for (const [b, a, want] of AT_2400) {
    it(`${b} to ${a} is ${want} for a 2400 player`, () => {
      expect(classifyMove(b * 100, a * 100, false, 2400)).toBe(want);
    });
  }

  it('the same drop costs a lower-rated player less (a flatter curve)', () => {
    // 1 to -1.5: 0.26 expected points at 2400 (blunder), 0.18 at 1500 (mistake), 0.12 under 1000 (mistake).
    expect(classifyMove(100, -150, false, 2400)).toBe('blunder');
    expect(classifyMove(100, -150, false, 1500)).toBe('mistake');
    expect(expectedPointsK(900)).toBeLessThan(expectedPointsK(1500));
  });

  it('a game without ratings is classed on the default rating', () => {
    expect(classifyMove(100, -150, false)).toBe(classifyMove(100, -150, false, DEFAULT_RATING));
    expect(classifyMove(100, -150, false, null)).toBe(classifyMove(100, -150, false, DEFAULT_RATING));
  });

  it("chess.com's bands: under 0.02 excellent, 0.05 good, 0.10 inaccuracy, 0.20 mistake", () => {
    const k = expectedPointsK(2400);
    const lose = (pts: number) => {
      // the evaluation after a move from 0 that loses `pts` expected points
      const e = 0.5 - pts;
      return Math.log(e / (1 - e)) / k;
    };
    expect(classifyMove(0, lose(0.01), false, 2400)).toBe('excellent');
    expect(classifyMove(0, lose(0.03), false, 2400)).toBe('good');
    expect(classifyMove(0, lose(0.07), false, 2400)).toBe('inaccuracy');
    expect(classifyMove(0, lose(0.15), false, 2400)).toBe('mistake');
    expect(classifyMove(0, lose(0.25), false, 2400)).toBe('blunder');
  });

  it('-12 to -14 is no error', () => {
    expect(['good', 'excellent']).toContain(classifyMove(-1200, -1400, false, 2400));
  });

  it('a mate is all or nothing: 1 for the mating side, 0 for the mated', () => {
    expect(expectedPoints(10000, 0.003)).toBe(1);
    expect(expectedPoints(-10000, 0.003)).toBe(0);
  });

  it('allowing a forced mate is a blunder even when already lost (#815, kept)', () => {
    expect(classifyMove(-571, -10000, false, 2400)).toBe('blunder');
    expect(['good', 'excellent']).toContain(classifyMove(-10000, -10000, false, 2400));
  });

  it('the best move is best whatever the numbers', () => {
    expect(classifyMove(0, -300, true, 2400)).toBe('best');
  });
});
