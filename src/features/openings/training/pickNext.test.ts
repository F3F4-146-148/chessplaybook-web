import { describe, expect, it } from 'vitest';
import { pickNext, type PickInput } from './pickNext';

const base: PickInput = { open: false, due: 0, mistakes: 0, lastScope: null };
const lines = (main: number, secondary: number, both: number) => ({ main, secondary, both });

describe('pickNext (one-panel plan C1)', () => {
  it('resumes an open session before anything else', () => {
    expect(pickNext({ ...base, open: true, due: 4, mistakes: 2 }, null)).toEqual({ kind: 'resume' });
    expect(pickNext({ ...base, open: true }, lines(3, 0, 3))).toEqual({ kind: 'resume' });
  });

  it('picks the positions due for review first, then the mistakes', () => {
    expect(pickNext({ ...base, due: 6, mistakes: 3 }, null)).toEqual({ kind: 'start', scope: 'both', focus: 'review' });
    expect(pickNext({ ...base, mistakes: 3 }, null)).toEqual({ kind: 'start', scope: 'both', focus: 'mistakes' });
  });

  it('then the scope trained last, else main lines', () => {
    expect(pickNext({ ...base, lastScope: 'secondary' }, null)).toEqual({ kind: 'start', scope: 'secondary', focus: null });
    expect(pickNext(base, null)).toEqual({ kind: 'start', scope: 'main', focus: null });
  });

  it('from a position: never review or mistakes, the lines through it, main first', () => {
    expect(pickNext({ ...base, due: 6, mistakes: 3, lastScope: 'both' }, lines(4, 2, 6))).toEqual({ kind: 'start', scope: 'main', focus: null });
    expect(pickNext(base, lines(0, 2, 2))).toEqual({ kind: 'start', scope: 'secondary', focus: null });
    expect(pickNext(base, lines(0, 0, 1))).toEqual({ kind: 'start', scope: 'both', focus: null });
  });

  it('from a position with no line through it: nothing to train', () => {
    expect(pickNext({ ...base, due: 6 }, lines(0, 0, 0))).toEqual({ kind: 'none' });
  });
});
