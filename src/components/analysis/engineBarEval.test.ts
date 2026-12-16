import { describe, expect, it } from 'vitest';
import { engineBarEval } from '@/features/game-review/reviewBoardEval';

describe('engineBarEval: the Engine card evaluation as the review bar reads it (White\'s side)', () => {
  it('reads centipawns, mates and finished positions', () => {
    expect(engineBarEval('+0.35', null)).toEqual({ cp: 35, mate: null });
    expect(engineBarEval('-1.20', null)).toEqual({ cp: -120, mate: null });
    expect(engineBarEval('M3', null)).toEqual({ cp: 0, mate: 3 });
    expect(engineBarEval('M-2', null)).toEqual({ cp: 0, mate: -2 });
    expect(engineBarEval('TERMINAL', '0-1')).toEqual({ cp: -10000, mate: null });
    expect(engineBarEval('TERMINAL', '½-½')).toEqual({ cp: 0, mate: null });
  });
  it('gives no number for an engine state that is not one', () => {
    expect(engineBarEval('ERROR', null)).toBeNull();
    expect(engineBarEval('OTHER_TAB', null)).toBeNull();
  });
});
