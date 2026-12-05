import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { RepertoireExport, ExportMove } from '../services/openingsApi';
import { linesInScope } from './trainingLines';
import { averageScore, moveScore, percent, positionWeights, weightedScore } from './score';

describe('score', () => {
  it('scores a move as the owner set it', () => {
    expect(moveScore('first_time', 0)).toBe(1);
    expect(moveScore('with_help', 0)).toBe(0.5);
    expect(moveScore('after_retry', 1)).toBe(0.5);
    expect(moveScore('after_retry', 2)).toBe(0);
    expect(moveScore('revealed', 0)).toBe(0);
  });
  it('keeps the same rule as the server', () => {
    const src = readFileSync('backend/src/services/openings/trainingSessions.ts', 'utf8');
    const body = (s: string) => s.slice(s.indexOf('export function moveScore'), s.indexOf('}', s.indexOf("return 0;", s.indexOf('export function moveScore'))));
    expect(body(src).replace(/\s+/g, ' ')).toBe(body(readFileSync('src/features/openings/training/score.ts', 'utf8')).replace(/\s+/g, ' '));
  });
  it('averages over positions, unplayed ones counting 0', () => {
    expect(averageScore(['a', 'b', 'c', 'd'], { a: 1, b: 0.5 })).toBe(0.375);
    expect(averageScore([], {})).toBeNull();
  });
  it('shows a percent, one decimal under 10%', () => {
    expect(percent(0.734)).toBe('73%');
    expect(percent(0.0137)).toBe('1.4%');
    expect(percent(0)).toBe('0%');
  });
});

// White: R (ours) e4 -> X (theirs) e5 0.7 -> A, c5 0.2 -> B, d5 0.1 not covered (flag 3); A and B ours, to the end.
const mv = (uci: string, child: string, flag: 0 | 1 | 3, share: number): ExportMove => ({ uci, san: uci, child, share, flag, explanation: null, cp: null, mate: null });
const data: RepertoireExport = {
  bookVersion: 'v', stamp: 's',
  repertoire: { id: 'r', name: 'R', side: 'white', rootLine: [], rootSan: [], rootFens: [], rootKey: 'R', maxPly: 20 },
  positions: {
    R: { f: '', t: 'o', j: 0, m: [mv('e2e4', 'X', 1, 1)] },
    X: { f: '', t: 'x', j: 1, m: [mv('e7e5', 'A', 1, 0.7), mv('c7c5', 'B', 0, 0.2), mv('d7d5', 'D', 3, 0.1)] },
    A: { f: '', t: 'o', j: 0, m: [mv('g1f3', 'Y', 1, 1)] },
    Y: { f: '', t: 'x', j: 0, m: [mv('b8c6', 'C', 0, 0), mv('g8f6', 'C2', 0, 0)] },
    B: { f: '', t: 'o', j: 0, m: [mv('g1f3', 'END', 1, 1)] },
    C: { f: '', t: 'o', j: 0, m: [mv('f1b5', 'END', 1, 1)] },
    C2: { f: '', t: 'o', j: 0, m: [mv('b1c3', 'END', 1, 1)] },
    END: { f: '', t: 'x', j: 0, m: [] },
  },
  explanations: {},
};

describe('weighted score (owner, 2026-12-05)', () => {
  const w = positionWeights(data, linesInScope(data, 'both'));
  it('weighs a position by the chance of meeting it, engine-only replies sharing equally', () => {
    expect(w.get('R')).toBe(1);
    expect(w.get('A')).toBeCloseTo(0.7);
    expect(w.get('B')).toBeCloseTo(0.2);
    expect(w.get('C')).toBeCloseTo(0.35);
    expect(w.get('C2')).toBeCloseTo(0.35);
  });
  it('a known popular move counts more than a known rare one', () => {
    const popular = weightedScore(w, { R: 1, A: 1 })!;
    const rare = weightedScore(w, { R: 1, B: 1 })!;
    expect(popular).toBeGreaterThan(rare);
    expect(weightedScore(w, { R: 1, A: 1, B: 1, C: 1, C2: 1 })).toBeCloseTo(1);
    expect(weightedScore(new Map(), {})).toBeNull();
  });
});

describe('levels (owner, 2026-12-05)', () => {
  it('ends a line on our move at the chosen move number', () => {
    expect(linesInScope(data, 'both', 2)).toEqual([['e2e4', 'e7e5', 'g1f3'], ['e2e4', 'c7c5', 'g1f3']]);
    expect(linesInScope(data, 'both', 1)).toEqual([['e2e4']]);
    expect(linesInScope(data, 'both', null)).toEqual(linesInScope(data, 'both'));
  });
  it('ends a Black line on our move too', () => {
    const black: RepertoireExport = { ...data, repertoire: { ...data.repertoire, side: 'black', rootLine: ['e2e4'], rootKey: 'X' },
      positions: { ...data.positions, X: { ...data.positions.X, t: 'o' }, A: { ...data.positions.A, t: 'x' }, Y: { ...data.positions.Y, t: 'o', m: [mv('b8c6', 'C', 1, 1)] }, C: { ...data.positions.C, t: 'x' } } };
    // ...e5 is Black's move 1; after 2.Nf3, ...Nc6 is move 2
    expect(linesInScope(black, 'main', 1)).toEqual([['e7e5']]);
    expect(linesInScope(black, 'main', 2)).toEqual([['e7e5', 'g1f3', 'b8c6']]);
  });
});
