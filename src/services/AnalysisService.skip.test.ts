/**
 * #899, the report's skip rule: a position is searched only when the game has left the line of the last search. On
 * the line the value is carried, the best move is the line's next move, and a mate comes nearer by the mating side's
 * moves played.
 *
 * The engine is a fake, as in AnalysisService.timeouts.test.ts: commands are recorded, and the test feeds the
 * engine's lines through the service's own output handler.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalysisService } from './AnalysisService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Internals = any;

let svc: Internals;
let sent: string[];
const emit = (line: string) => svc.handleEngineOutput(line);
const positions = () => sent.filter((c) => c.startsWith('position '));

beforeEach(() => {
  vi.useFakeTimers();
  svc = AnalysisService.getInstance() as Internals;
  sent = [];
  svc.worker = { postMessage: (c: string) => sent.push(c) };
  svc.isInitialized = true;
  svc.isAnalyzing = false;
  svc.batchSearchMode = false;
  svc.batchSearchResolve = null;
  svc.engineHeld = false;
  svc.engineTail = Promise.resolve();
  svc.engineWaiters = 0;
  svc.abandonedSearches = 0;
  svc.pendingAnalysis = null;
  svc.interruptedSearch = null;
});
afterEach(() => {
  vi.useRealTimers();
  svc.worker = null;
});

describe('the report batch skips positions on the last line (#899)', () => {
  it('a game that follows the line is searched once; the value is carried and the best moves are the line', async () => {
    const run = svc.analyzeFullGameClientSide(['e2e4', 'e7e5', 'g1f3']);
    await vi.advanceTimersByTimeAsync(0);
    emit('info depth 16 score cp 30 pv e2e4 e7e5 g1f3 b8c6');
    emit('bestmove e2e4');
    const r = await run;
    expect(positions()).toEqual(['position startpos']);
    expect(r.evals).toEqual([30, 30, 30, 30]);
    expect(r.bestMoves).toEqual(['e2e4', 'e7e5', 'g1f3', 'b8c6']);
    expect(r.lines[2]).toEqual(['g1f3', 'b8c6']);
  });

  it('a move off the line is searched afresh, and its search starts the next line', async () => {
    const run = svc.analyzeFullGameClientSide(['e2e4', 'd7d5', 'e4d5']);
    await vi.advanceTimersByTimeAsync(0);
    emit('info depth 16 score cp 30 pv e2e4 e7e5 g1f3');
    emit('bestmove e2e4');
    await vi.advanceTimersByTimeAsync(0);
    // e2e4 is on the line (carried); d7d5 is not, so the position after it is searched (Black has moved: White to move)
    expect(positions()).toEqual(['position startpos', 'position startpos moves e2e4 d7d5']);
    emit('info depth 16 score cp 70 pv e4d5 d8d5');
    emit('bestmove e4d5');
    const r = await run;
    expect(positions()).toHaveLength(2);
    expect(r.evals).toEqual([30, 30, 70, 70]);
    expect(r.bestMoves).toEqual(['e2e4', 'e7e5', 'e4d5', 'd8d5']);
  });

  it('a line that has no move left is not followed further: the next position is searched', async () => {
    const run = svc.analyzeFullGameClientSide(['e2e4', 'e7e5']);
    await vi.advanceTimersByTimeAsync(0);
    emit('info depth 16 score cp 30 pv e2e4 e7e5');
    emit('bestmove e2e4');
    await vi.advanceTimersByTimeAsync(0);
    // after e2e4 the line's next move is e7e5 (carried); after e7e5 the line is spent, so that position is searched
    expect(positions()).toEqual(['position startpos', 'position startpos moves e2e4 e7e5']);
    emit('info depth 16 score cp 25 pv g1f3');
    emit('bestmove g1f3');
    expect((await run).evals).toEqual([30, 30, 25]);
  });

  it("a mate along the line comes nearer by the mating side's moves", async () => {
    const run = svc.analyzeFullGameClientSide(['e2e4', 'e7e5', 'd1h5']);
    await vi.advanceTimersByTimeAsync(0);
    emit('info depth 16 score mate 3 pv e2e4 e7e5 d1h5 b8c6');
    emit('bestmove e2e4');
    const r = await run;
    // White mates in 3 from the start; White has moved once after e2e4 and after e7e5, twice after d1h5
    expect(r.mateIn).toEqual([3, 2, 2, 1]);
    expect(r.evals).toEqual([10000, 10000, 10000, 10000]);
  });

  it('a mate against the side to move counts the mating side as moving second', async () => {
    const run = svc.analyzeFullGameClientSide(['f2f3', 'e7e5', 'g2g4']);
    await vi.advanceTimersByTimeAsync(0);
    emit('info depth 16 score mate -2 pv f2f3 e7e5 g2g4 d8h4');
    emit('bestmove f2f3');
    const r = await run;
    // Black mates in 2: after f2f3 still 2, after e7e5 1, after g2g4 still 1
    expect(r.mateIn).toEqual([-2, -2, -1, -1]);
  });
});
