/**
 * The champion bot's move chooser (#654, plan B1). A pure function of the engine's 12 candidates and
 * Maia-1 1900's probabilities: no chess rules here. The weights are frozen in chooser.json (trained in
 * scripts/champion-bot, tested once on the sealed fold), and chooser.test.ts checks this file against
 * the Python scorer on 500 real positions.
 */
import frozen from './chooser.json';

export interface Candidate {
  /** Move in UCI form. */
  uci: string;
  /** Engine score in centipawns from the side to move, mate scores already mapped to large numbers. */
  cp: number;
}

const LOSS_CAP_CP = 1000;
const MAIA_FLOOR = 1e-6;
const MAIA_RANK_CAP = 20;
const MAIA_RANK_MISSING = 99;

/** Probability for each candidate, in the order given. Candidates must be in the engine's MultiPV order. */
export function chooserProbabilities(candidates: Candidate[], maia: Record<string, number>): number[] {
  if (candidates.length === 0) return [];
  const best = candidates[0].cp;
  const ranked = Object.entries(maia).sort((a, b) => b[1] - a[1]).map(([u]) => u);
  const maiaRank = new Map(ranked.map((u, i) => [u, i]));
  const { weights, mean, scale } = frozen;
  const scores = candidates.map((c, rank) => {
    const loss = Math.min(LOSS_CAP_CP, best - c.cp) / 100;
    const x = [
      loss,
      Math.sqrt(Math.max(loss, 0)),
      rank,
      Math.log(Math.max(maia[c.uci] ?? 0, MAIA_FLOOR)),
      Math.min(maiaRank.get(c.uci) ?? MAIA_RANK_MISSING, MAIA_RANK_CAP),
    ];
    return x.reduce((s, v, i) => s + ((v - mean[i]) / scale[i]) * weights[i], 0);
  });
  const top = Math.max(...scores);
  const e = scores.map((s) => Math.exp(s - top));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

/** The chooser's move at full strength: the most likely candidate (ties: the engine's order). */
export function chooseMove(candidates: Candidate[], maia: Record<string, number>): string | null {
  const p = chooserProbabilities(candidates, maia);
  let bestIndex = -1;
  p.forEach((v, i) => {
    if (bestIndex < 0 || v > p[bestIndex]) bestIndex = i;
  });
  return bestIndex < 0 ? null : candidates[bestIndex].uci;
}
