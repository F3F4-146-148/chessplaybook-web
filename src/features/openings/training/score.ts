import type { RepertoireExport } from '../services/openingsApi';
import type { Line } from './trainingLines';

/**
 * How well a move is known (owner, 2026-12-05), from its latest result: right first time 1; right on the second try,
 * or after a hint, 0.5; after more tries, or shown, 0. The server keeps the same rule (`moveScore` in
 * backend/src/services/openings/trainingSessions.ts); a test pins both to the same table.
 */
export function moveScore(outcome: string, wrongTries: number): number {
  if (outcome === 'first_time') return 1;
  if (outcome === 'with_help') return 0.5;
  if (outcome === 'after_retry') return wrongTries <= 1 ? 0.5 : 0;
  return 0;
}

/** The positions at our turn along the lines (each once): the moves a score is the average of. */
export function ourPositions(data: RepertoireExport, lines: Line[]): string[] {
  const keys = new Set<string>();
  for (const l of lines) {
    let key = data.repertoire.rootKey;
    for (const uci of l) {
      const p = data.positions[key];
      if (!p) break;
      if (p.t === 'o') keys.add(key);
      const m = p.m.find((x) => x.uci === uci);
      if (!m) break;
      key = m.child;
    }
  }
  return [...keys];
}

/** The average score over positions; one never played counts 0. Null when there are none. */
export function averageScore(keys: string[], scores: Record<string, number>): number | null {
  if (!keys.length) return null;
  let sum = 0;
  for (const k of keys) sum += scores[k] ?? 0;
  return sum / keys.length;
}

/**
 * How likely each of our positions in the lines is to be met (owner, 2026-12-05): the chance of the opponent's replies
 * that lead there, multiplied along the way, summed over the routes the lines take to it. A reply's chance is its share
 * of the book's games; where the book has no games (the engine's own lines), the covered replies share it equally.
 * Replies the repertoire does not cover keep their share, so it is lost: the weights sum to what the lines meet.
 */
export function positionWeights(data: RepertoireExport, lines: Line[]): Map<string, number> {
  const weights = new Map<string, number>();
  const seen = new Set<string>();
  for (const l of lines) {
    let key = data.repertoire.rootKey;
    let prob = 1;
    let prefix = '';
    for (const uci of l) {
      const p = data.positions[key];
      if (!p) break;
      if (p.t === 'o' && !seen.has(prefix)) {
        seen.add(prefix);
        weights.set(key, (weights.get(key) ?? 0) + prob);
      }
      const m = p.m.find((x) => x.uci === uci);
      if (!m) break;
      if (p.t === 'x') {
        const total = p.m.reduce((a, x) => a + x.share, 0);
        prob *= total > 0 ? m.share : 1 / Math.max(1, p.m.filter((x) => x.flag !== 3).length);
      }
      prefix += ` ${uci}`;
      key = m.child;
    }
  }
  return weights;
}

/** The score weighted by how likely each position is (positionWeights); null when the lines have no positions. */
export function weightedScore(weights: Map<string, number>, scores: Record<string, number>): number | null {
  let sum = 0;
  let total = 0;
  for (const [k, w] of weights) {
    sum += w * (scores[k] ?? 0);
    total += w;
  }
  return weights.size ? (total > 0 ? sum / total : 0) : null;
}

/** "73%", and one decimal under 10% so the first lines show progress ("1.4%"). */
export function percent(x: number): string {
  const p = x * 100;
  return p > 0 && p < 10 ? `${p.toFixed(1)}%` : `${Math.round(p)}%`;
}
