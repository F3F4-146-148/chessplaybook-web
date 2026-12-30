import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EVAL_AGAIN_MS, EVAL_DEPTH, playableFen, readScore, useBoardEvals } from './boardEvals';
import type { RelayBoard } from './relay';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
const BLACK = FEN.replace(' w ', ' b ');
const board = (gameId: string, fen: string, result = '*') => ({ board: 1, roundId: 'r', gameId, fen, lastMove: null, result }) as unknown as RelayBoard;

let sent: string[];
let closed: number;
class FakeEngine {
  onmessage: ((e: { data: string }) => void) | null = null;
  postMessage(c: string) {
    sent.push(c);
    const say = (data: string) => queueMicrotask(() => this.onmessage?.({ data }));
    if (c === 'uci') say('uciok');
    if (c.startsWith('go')) { say(`info depth ${EVAL_DEPTH} score cp 30 nodes 1`); say('bestmove e2e4'); }
  }
  terminate() { closed += 1; }
}
beforeEach(() => { sent = []; closed = 0; vi.stubGlobal('Worker', FakeEngine); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.location.hash = ''; });

let known: ReturnType<typeof useBoardEvals>;
function Probe({ boards }: { boards: RelayBoard[] }) { known = useBoardEvals(boards); return null; }
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 20)); });
const searches = () => sent.filter((c) => c.startsWith('go')).length;

it('reads the score from White’s side, and none once the game is over on the board', () => {
  expect(readScore(['info depth 1 score cp 10', 'info depth 2 score cp 50 lowerbound', 'info depth 2 score cp 35 nodes 9'], true)).toEqual({ cp: 35, mate: null });
  expect(readScore(['info score cp 35'], false)).toEqual({ cp: -35, mate: null });
  expect(readScore(['info score mate 3'], false)).toEqual({ cp: -10_000, mate: -3 });
  expect(readScore(['info depth 0 score mate 0'], true)).toBeNull();
  expect(playableFen(FEN)).toBe(true);
  expect(playableFen('8/8/8/8/8/8/8/8 w - - 0 1')).toBe(false);
});

it('searches each new position once, to the same depth, and never a finished game', async () => {
  const { rerender, unmount } = render(<Probe boards={[board('a', FEN), board('b', BLACK), board('c', FEN, '1-0')]} />);
  await settle();
  expect(known.get('a')).toEqual({ cp: 30, mate: null });
  expect(known.get('b')).toEqual({ cp: -30, mate: null });
  expect(known.has('c')).toBe(false);
  expect(searches()).toBe(2);
  expect(sent).toContain(`go depth ${EVAL_DEPTH}`);
  // Read again 3 s later: the game that moved waits its ten seconds, then is searched once.
  rerender(<Probe boards={[board('a', FEN), board('b', FEN)]} />);
  await settle();
  expect(searches()).toBe(2);
  const later = Date.now() + EVAL_AGAIN_MS;
  vi.spyOn(Date, 'now').mockReturnValue(later);
  rerender(<Probe boards={[board('a', FEN), board('b', FEN)]} />);
  await settle();
  expect(searches()).toBe(3);
  vi.restoreAllMocks();
  unmount();
  expect(closed).toBe(1);
});

it('waits while a game is open over the boards', async () => {
  window.location.hash = '#game=r.a';
  render(<Probe boards={[board('a', FEN)]} />);
  await settle();
  expect(sent).toEqual([]);
});
