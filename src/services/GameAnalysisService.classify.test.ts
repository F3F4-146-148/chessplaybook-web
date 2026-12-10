import { describe, expect, it } from 'vitest';
import { classifyMove } from './GameAnalysisService';

/*
  #815: the owner's table (2026-12-10). Evaluations from the mover's side, in pawns. Each row is the owner's own
  call or one he approved; a change to the rule that moves any of them needs his word.
*/
const TABLE: Array<[number, number, string]> = [
  [0.0, -2.5, 'blunder'],
  [1.0, -1.5, 'blunder'],
  [-1.0, -3.5, 'blunder'],
  [2.0, -0.5, 'blunder'],
  [1.5, -1.0, 'blunder'],
  [3.0, 0.0, 'blunder'],
  [0.0, -1.5, 'mistake'],
  [5.0, 2.5, 'mistake'],
  [4.0, 1.5, 'mistake'],
  [8.0, 3.0, 'mistake'],
  [-1.5, -4.0, 'mistake'],
  [-3.0, -6.0, 'inaccuracy'],
];

describe('classifyMove, the owner rule (#815)', () => {
  for (const [b, a, want] of TABLE) {
    it(`${b} to ${a} is ${want}`, () => {
      expect(classifyMove(b * 100, a * 100, false)).toBe(want);
    });
  }

  it('-12 to -14 is no error', () => {
    const c = classifyMove(-1200, -1400, false);
    expect(['good', 'excellent']).toContain(c);
  });

  it('giving up a forced mate while still clearly winning is no error', () => {
    expect(['good', 'excellent']).toContain(classifyMove(10000, 1500, false));
  });

  it('allowing a forced mate is a blunder even when already lost (owner, option B)', () => {
    expect(classifyMove(-571, -10000, false)).toBe('blunder');
    expect(['good', 'excellent']).toContain(classifyMove(-10000, -10000, false));
  });

  it('a winning position thrown away to lost stays a severe blunder', () => {
    expect(classifyMove(500, -500, false)).toBe('severe_blunder');
  });

  it('the best move is best whatever the numbers', () => {
    expect(classifyMove(0, -300, true)).toBe('best');
  });
});
