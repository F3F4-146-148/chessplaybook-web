import { expect, it } from 'vitest';
import { lastEval, reviewQuestion } from './reviewQuestion';

const pgn = (...evals: string[]) => evals.map((e, i) => `${i + 1}. e4 { [%eval ${e}] [%clk 0:01:00] }`).join(' ');

it('asks where the losing side went wrong', () => {
  expect(reviewQuestion('1-0', pgn('0.2', '4.1'))).toBe('Where did Black go wrong?');
  expect(reviewQuestion('0-1', pgn('0.2', '#-3'))).toBe('Where did White go wrong?');
});
it('asks it too when the broadcast has no evaluations', () => {
  expect(reviewQuestion('0-1', '1. e4 { [%clk 0:01:00] } e5')).toBe('Where did White go wrong?');
});
it('keeps its plain words when the loser was not losing (a loss on time)', () => {
  expect(reviewQuestion('1-0', pgn('3', '-5.2'))).toBe('Review this game');
  expect(reviewQuestion('0-1', pgn('0.0'))).toBe('Review this game');
  expect(reviewQuestion('0-1', pgn('#4'))).toBe('Review this game');
});
it('asks where the mated side went wrong', () => {
  expect(reviewQuestion('0-1', pgn('#-1', '#0'))).toBe('Where did White go wrong?');
  expect(reviewQuestion('1-0', pgn('#1', '#0'))).toBe('Where did Black go wrong?');
});
it('asks about a win after a draw', () => {
  expect(reviewQuestion('1/2-1/2', pgn('9'))).toBe('Did anyone miss a win?');
});
it('reads the last evaluation', () => {
  expect([lastEval(pgn('1', '-0.31')), lastEval('1. e4'), lastEval(pgn('#-2'))]).toEqual([-0.31, null, -100]);
});
