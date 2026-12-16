import { describe, expect, it } from 'vitest';
import { analyzeFullGame } from './GameAnalysisService';
import { detectBrilliantMoves, type DetectionInput } from './brilliantDetection';
import { chesscomBrilliant, CHESSCOM, detectChesscom, type BoardFacts } from './brilliantRule';
import title from './__fixtures__/brilliant379-title.json';
import amateur from './__fixtures__/brilliant379-amateur.json';

interface FixtureGame { id: number; result: string; moves: string[]; evals: number[]; bestMoves: string[]; mates: (number | null)[] }

function inputOf(g: FixtureGame): DetectionInput {
  const result = g.result === '1-0' ? 'white' : g.result === '0-1' ? 'black' : 'draw';
  const classified = analyzeFullGame(g.evals, g.bestMoves, g.mates, g.moves, result, null).classifiedMoves;
  return { moves: g.moves, evals: g.evals, bestMoves: g.bestMoves, classified };
}

const games = [...title, ...amateur] as unknown as FixtureGame[];

describe('detectBrilliantMoves (chess.com rules, owner 2026-12-16)', () => {
  it('completes on every fixture game, with no engine and no Maia, and agrees with the rule run whole', async () => {
    for (const g of games) {
      const d = await detectBrilliantMoves(inputOf(g));
      expect(d.status).toBe('complete');
      if (d.status !== 'complete') continue;
      const r = detectChesscom(inputOf(g));
      expect({ id: g.id, moves: d.moves, critical: d.critical }).toEqual({ id: g.id, moves: r.brilliant, critical: r.critical });
    }
  }, 120_000);

  it('a timed-out position in the batch is a failed detection, never a guess', async () => {
    const g = games[0];
    const d = await detectBrilliantMoves({ ...inputOf(g), bestMoves: g.bestMoves.map((m, i) => (i === 5 ? '' : m)) });
    expect(d).toMatchObject({ status: 'failed', moves: [], critical: null });
  });

  it('the critical move is always the report\'s best move', async () => {
    for (const g of games) {
      const d = await detectBrilliantMoves(inputOf(g));
      if (d.status === 'complete' && d.critical != null) expect(g.bestMoves[d.critical]).toBe(g.moves[d.critical]);
    }
  }, 120_000);
});

describe('chesscomBrilliant', () => {
  const f: BoardFacts = { inCheck: false, promotion: false, mates: false, capture: false, net: 0, gives: 3 };
  const n = { i: 20, epBefore: 0.6, epAfter: 0.595 };
  it('gives material, nearly best, not bad after, not already winning', () => expect(chesscomBrilliant(f, n)).toBe(true));
  it('gives at least 2 points (a piece that is not the one moved counts the same)', () => {
    expect(chesscomBrilliant({ ...f, gives: 1 }, n)).toBe(false);
    expect(chesscomBrilliant({ ...f, gives: CHESSCOM.minGive }, n)).toBe(true);
  });
  it('out of check counts', () => expect(chesscomBrilliant({ ...f, inCheck: true }, n)).toBe(true));
  it('not before ply 10, not a promotion, not the mate', () => {
    expect(chesscomBrilliant(f, { ...n, i: CHESSCOM.minPly - 1 })).toBe(false);
    expect(chesscomBrilliant({ ...f, promotion: true }, n)).toBe(false);
    expect(chesscomBrilliant({ ...f, mates: true }, n)).toBe(false);
  });
  it('the loss limit, the floor after and the winning ceiling before', () => {
    expect(chesscomBrilliant(f, { ...n, epAfter: n.epBefore - CHESSCOM.maxLoss })).toBe(false);
    expect(chesscomBrilliant(f, { i: 20, epBefore: 0.3, epAfter: 0.29 })).toBe(false);
    expect(chesscomBrilliant(f, { i: 20, epBefore: CHESSCOM.winningBefore, epAfter: CHESSCOM.winningBefore })).toBe(false);
  });
});
