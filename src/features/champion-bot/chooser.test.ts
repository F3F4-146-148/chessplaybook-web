import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chooseMove, chooserProbabilities, type Candidate } from './chooser';
import fixture from './__fixtures__/chooser-parity.json';
import frozen from './chooser.json';

interface Case {
  fen: string;
  candidates: Candidate[];
  maia: Record<string, number>;
  probs: number[];
}
const cases = (fixture as { cases: Case[] }).cases;

describe('champion bot chooser', () => {
  it('uses the same frozen weights as the training scripts', () => {
    const scripts = JSON.parse(readFileSync(resolve(__dirname, '../../../scripts/champion-bot/chooser.json'), 'utf-8'));
    expect(frozen).toEqual(scripts);
  });

  it('matches the Python scorer to 1e-6 on 500 real positions', () => {
    expect(cases.length).toBe(500);
    let worst = 0;
    for (const c of cases) {
      const p = chooserProbabilities(c.candidates, c.maia);
      p.forEach((v, i) => (worst = Math.max(worst, Math.abs(v - c.probs[i]))));
    }
    expect(worst).toBeLessThan(1e-6);
  });

  it('picks the same move as the Python scorer on every position', () => {
    for (const c of cases) {
      const i = c.probs.indexOf(Math.max(...c.probs));
      expect(chooseMove(c.candidates, c.maia)).toBe(c.candidates[i].uci);
    }
  });

  it('returns nothing for no candidates', () => {
    expect(chooseMove([], {})).toBeNull();
  });
});
