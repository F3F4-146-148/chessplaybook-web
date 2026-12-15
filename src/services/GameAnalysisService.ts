/**
 * GameAnalysisService — Client-side computation of game quality metrics.
 *
 * Takes the raw eval array from the backend batch analysis and computes:
 * - Win percentages (Lichess formula)
 * - Move classifications (dual thresholds)
 * - Brilliant move detection
 * - Per-move accuracy (Lichess formula)
 * - Game accuracy per player
 * - Phase detection (dynamic boundaries)
 * - Game rating (composite score with bonuses)
 *
 * All formulas from chess-accuracy-analyzer (validated within 0.3% of Lichess).
 */

import type { Detection } from './brilliantDetection';

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

export type MoveClassification =
  | 'brilliant' | 'best' | 'excellent' | 'good'
  | 'inaccuracy' | 'mistake' | 'blunder' | 'severe_blunder' | 'book';

export interface ClassifiedMove {
  moveIndex: number;        // 0-based half-move index
  moveUci: string;          // the UCI move played
  classification: MoveClassification;
  cpLoss: number;           // centipawn loss (0 = best)
  winPercentLoss: number;   // win probability loss (0-100)
  evalBefore: number;       // cp before the move
  evalAfter: number;        // cp after the move
  bestMove: string;         // engine's recommended move
  isBestMove: boolean;      // player played the engine's top choice
  /** #379: set on a brilliant move; 1 cashing in on the opponent's mistake, 2 holding (brilliantRule.ts). */
  brilliantType?: 1 | 2;
}

export interface PlayerAccuracy {
  white: number;  // 0-100
  black: number;  // 0-100
}

export interface MoveClassificationCounts {
  brilliant: number;
  best: number;
  excellent: number;
  good: number;
  inaccuracy: number;
  mistake: number;
  blunder: number;
  severe_blunder: number;
  book: number;
}

export interface PhaseRanges {
  opening: [number, number] | null;     // [startHalfMove, endHalfMove] inclusive
  middlegame: [number, number] | null;
  endgame: [number, number] | null;
}

export interface GameRating {
  overall: number;
  opening: number;
  middlegame: number;
  endgame: number;
  label: string;
  phaseBonus: number;
  resultBonus: number;
}

export interface FullGameAnalysis {
  classifiedMoves: ClassifiedMove[];
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteCounts: MoveClassificationCounts;
  blackCounts: MoveClassificationCounts;
  phases: PhaseRanges;
  gameRating: GameRating;
  evalGraph: number[];  // cp values per half-move for plotting
}

// ═══════════════════════════════════════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════════════════════════════════════

/** Lichess win percentage sigmoid multiplier */
const WIN_PCT_MULTIPLIER = -0.00368208;

/** Lichess accuracy formula constants */
const ACC_A = 103.1668100711649;
const ACC_B = -0.04354415386753951;
const ACC_C = -3.166924740191411;

/*
  MOVE CLASSES BY EXPECTED POINTS (#899, owner 2026-12-15, replacing #815's rule): chess.com's model ("Classification
  V2", support.chess.com article 8572705), because most players compare our report with theirs. A move's class is
  the expected points it loses for the mover (1 a win, 0.5 a draw, 0 a loss), on a curve that depends on the
  player's rating: E(cp) = 1 / (1 + exp(-k * cp)), k from EXPECTED_POINTS_K. Bands are chess.com's: excellent
  under 0.02, good under 0.05, inaccuracy under 0.10, mistake under 0.20, blunder from 0.20. The engine's best move
  is best. Kept from #815: a move that lets the opponent force mate, when he could not before, is a blunder even
  in a lost position. The owner chose chess.com's -3 to -6 as a mistake over #815's inaccuracy.

  The curve (k per rating band) was fitted by log loss on 17.8M positions of 250,000 Lichess rated games of
  November 2025 with Lichess's own evaluations (scripts/rating-estimate/fit_expected_points.py): expected points
  of the side to move against its evaluation, per time class and the mover's rating. The rating is the one in
  the game's header, used as it is; without one, DEFAULT_RATING. The time class is not known to the report, so
  the rapid curve is used.
*/
export const EXPECTED_POINTS_K: ReadonlyArray<{ below: number; k: number }> = [
  { below: 1000, k: 0.00196 },
  { below: 1200, k: 0.00228 },
  { below: 1400, k: 0.00253 },
  { below: 1600, k: 0.00285 },
  { below: 1800, k: 0.00307 },
  { below: 2000, k: 0.00329 },
  { below: 2200, k: 0.00352 },
  { below: 2400, k: 0.0039 },
  { below: Infinity, k: 0.00421 },
];
/** The rating used when the game gives none: the middle band. */
export const DEFAULT_RATING = 1500;
export const EXPECTED_POINTS_BANDS = { excellent: 0.02, good: 0.05, inaccuracy: 0.1, mistake: 0.2 };

/** The curve's slope for a player rating (a missing or unreadable rating takes DEFAULT_RATING). */
export function expectedPointsK(rating?: number | null): number {
  const r = rating != null && Number.isFinite(rating) && rating > 0 ? rating : DEFAULT_RATING;
  return EXPECTED_POINTS_K.find((b) => r < b.below)!.k;
}

/** Expected points for the side whose evaluation this is (centipawns; a forced mate as +-10000). */
export function expectedPoints(cp: number, k: number): number {
  if (cp >= MATE_CP) return 1;
  if (cp <= -MATE_CP) return 0;
  return 1 / (1 + Math.exp(-k * cp));
}

const MATE_CP = 10000;

// ═══════════════════════════════════════════════════════════════════════════
// Public API
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Compute full game analysis from the backend's eval array.
 *
 * @param evals     - Array of centipawn evals (White's perspective), one per position (N+1 for N moves)
 * @param bestMoves - Best move in UCI for each position
 * @param mateIn    - Mate-in-N or null for each position
 * @param moves     - UCI moves played in the game
 * @param result    - Game result: 'white' | 'black' | 'draw'
 */
export function analyzeFullGame(
  evals: number[],
  bestMoves: string[],
  mateIn: (number | null)[],
  moves: string[],
  result: 'white' | 'black' | 'draw',
  detection?: Detection | null,
  /** The players' ratings from the game's header (#899): each side's moves are classed on its own curve. */
  ratings?: PlayerRatings,
): FullGameAnalysis {
  // 1. Classify each move
  const classifiedMoves = classifyAllMoves(evals, bestMoves, moves, ratings);

  // 2. Brilliant moves (#379): only those a complete detection lists (brilliantDetection.ts, the owner's rule).
  //    A failed or absent detection marks none: a guess is never shown as brilliant. The LC0 policy path and the
  //    sacrifice path it replaces flagged about 3 moves a game.
  if (detection?.status === 'complete') {
    for (const b of detection.moves) {
      const m = classifiedMoves.find((x) => x.moveIndex === b.moveIndex);
      if (m) {
        m.classification = 'brilliant';
        m.brilliantType = b.type;
      }
    }
  }

  // 3. Compute accuracy per player (exact port from chess-accuracy-analyzer)
  const { white: whiteAccuracy, black: blackAccuracy } = computeBothAccuracies(evals);

  // 4. Count classifications per player (after brilliant detection so counts are correct)
  const whiteCounts = countClassifications(classifiedMoves, 'white');
  const blackCounts = countClassifications(classifiedMoves, 'black');

  // 5. Detect phases
  const phases = detectPhases(moves, evals);

  // 6. Compute game rating
  const gameRating = computeGameRating(
    classifiedMoves, phases, result, whiteAccuracy, blackAccuracy, whiteCounts, blackCounts,
  );

  return {
    classifiedMoves,
    whiteAccuracy,
    blackAccuracy,
    whiteCounts,
    blackCounts,
    phases,
    gameRating,
    evalGraph: evals,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// Win percentage conversion
// ═══════════════════════════════════════════════════════════════════════════

/** Convert centipawns to win percentage (0-100) using Lichess sigmoid */
export function cpToWinPercent(cp: number): number {
  const clamped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(WIN_PCT_MULTIPLIER * clamped)) - 1);
}

// ═══════════════════════════════════════════════════════════════════════════
// Per-move accuracy
// ═══════════════════════════════════════════════════════════════════════════

/** Compute accuracy for a single move using Lichess formula */
function moveAccuracy(winPercentBefore: number, winPercentAfter: number): number {
  const winDiff = Math.max(0, winPercentBefore - winPercentAfter);
  if (winDiff === 0) return 100;
  const accuracy = ACC_A * Math.exp(ACC_B * winDiff) + ACC_C + 1;
  return Math.max(0, Math.min(100, accuracy));
}

// ═══════════════════════════════════════════════════════════════════════════
// Move classification
// ═══════════════════════════════════════════════════════════════════════════

/** The players' ratings as the game gives them; a missing one is classed on DEFAULT_RATING's curve. */
export interface PlayerRatings { white?: number | null; black?: number | null }

function classifyAllMoves(
  evals: number[], bestMoves: string[], moves: string[], ratings?: PlayerRatings,
): ClassifiedMove[] {
  const classified: ClassifiedMove[] = [];

  for (let i = 0; i < moves.length; i++) {
    const isWhiteMove = i % 2 === 0;
    const evalBefore = evals[i];
    const evalAfter = evals[i + 1];
    const bestMove = bestMoves[i];
    const playedMove = moves[i];
    const isBestMove = playedMove === bestMove;

    // CP loss from the moving side's perspective
    const cpLoss = isWhiteMove
      ? Math.max(0, evalBefore - evalAfter)
      : Math.max(0, evalAfter - evalBefore);

    // Win% loss from the moving side's perspective
    const winBefore = isWhiteMove ? cpToWinPercent(evalBefore) : 100 - cpToWinPercent(evalBefore);
    const winAfter = isWhiteMove ? cpToWinPercent(evalAfter) : 100 - cpToWinPercent(evalAfter);
    const winPercentLoss = Math.max(0, winBefore - winAfter);

    let classification = classifyMove(
      isWhiteMove ? evalBefore : -evalBefore, isWhiteMove ? evalAfter : -evalAfter, isBestMove,
      isWhiteMove ? ratings?.white : ratings?.black,
    );

    // Override with "best" if player played the engine's top move and it's classified as good/excellent
    if (isBestMove && (classification === 'good' || classification === 'excellent')) {
      classification = 'best';
    }

    classified.push({
      moveIndex: i,
      moveUci: playedMove,
      classification,
      cpLoss,
      winPercentLoss,
      evalBefore,
      evalAfter,
      bestMove,
      isBestMove,
    });
  }

  return classified;
}

/**
 * A move's class from the evaluation before and after it, both from the MOVER's side in centipawns, by the expected
 * points it loses for a player of this rating (#899, chess.com's model). The one rule for the Game report and the
 * critical-move rule.
 */
export function classifyMove(
  before: number, after: number, isBestMove: boolean, rating?: number | null,
): MoveClassification {
  if (isBestMove) return 'best';
  if (after <= -MATE_CP && before > -MATE_CP) return 'blunder';
  const k = expectedPointsK(rating);
  const lost = Math.max(0, expectedPoints(before, k) - expectedPoints(after, k));
  if (lost < EXPECTED_POINTS_BANDS.excellent) return 'excellent';
  if (lost < EXPECTED_POINTS_BANDS.good) return 'good';
  if (lost < EXPECTED_POINTS_BANDS.inaccuracy) return 'inaccuracy';
  if (lost < EXPECTED_POINTS_BANDS.mistake) return 'mistake';
  return 'blunder';
}

/** True for a mistake, a blunder or a severe blunder. */
export function isErrorClass(c: MoveClassification): boolean {
  return c === 'mistake' || c === 'blunder' || c === 'severe_blunder';
}

// ═══════════════════════════════════════════════════════════════════════════
// Player accuracy — exact port of calculate_lichess_game_accuracy
// from chess-accuracy-analyzer/src/chess_accuracy/lichess_accuracy.py
// ═══════════════════════════════════════════════════════════════════════════

/** Standard deviation of an array */
function stdev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const sqDiffs = values.map(v => (v - mean) ** 2);
  return Math.sqrt(sqDiffs.reduce((s, v) => s + v, 0) / (values.length - 1));
}

/** Volatility = clamped stdev of win percentages in a window */
const MIN_VOLATILITY = 0.5;
const MAX_VOLATILITY = 12.0;

function calculateVolatility(winPercents: number[]): number {
  if (winPercents.length < 2) return MIN_VOLATILITY;
  const vol = stdev(winPercents);
  return Math.max(MIN_VOLATILITY, Math.min(MAX_VOLATILITY, vol));
}

/**
 * Calculate game accuracy for both players from eval array.
 * Exact port of calculate_lichess_game_accuracy from the chess-accuracy-analyzer.
 *
 * Uses: volatility-weighted mean + harmonic mean, sliding window volatility,
 * argument reversal for Black, initial window padding.
 */
export function computeBothAccuracies(evals: number[]): { white: number; black: number } {
  if (evals.length < 2) return { white: 0, black: 0 };

  // Convert all evals to win percentages (from White's perspective)
  const winPercents = evals.map(cp => cpToWinPercent(cp));

  const numMoves = evals.length - 1; // number of half-moves
  const windowSize = Math.max(2, Math.min(8, Math.floor(numMoves / 10)));

  // Calculate volatility for sliding windows with padding
  const windows: number[] = [];

  if (winPercents.length >= windowSize) {
    const initialWindow = winPercents.slice(0, windowSize);
    const initialVolatility = calculateVolatility(initialWindow);
    const paddingCount = Math.min(windowSize - 2, winPercents.length - windowSize);
    for (let i = 0; i < paddingCount; i++) {
      windows.push(initialVolatility);
    }
  }

  for (let i = 0; i <= winPercents.length - windowSize; i++) {
    const window = winPercents.slice(i, i + windowSize);
    windows.push(calculateVolatility(window));
  }

  // Calculate move accuracies with volatility weights
  const whiteWeighted: Array<[number, number]> = []; // [accuracy, weight]
  const blackWeighted: Array<[number, number]> = [];

  for (let i = 0; i < winPercents.length - 1; i++) {
    const prevWp = winPercents[i];
    const nextWp = winPercents[i + 1];
    const weight = i < windows.length ? windows[i] : 1.0;
    const isWhiteMove = i % 2 === 0;

    if (isWhiteMove) {
      // White: fromWinPercents(prev, next)
      const acc = moveAccuracy(prevWp, nextWp);
      whiteWeighted.push([acc, weight]);
    } else {
      // Black: fromWinPercents(next, prev) — REVERSED
      const acc = moveAccuracy(nextWp, prevWp);
      blackWeighted.push([acc, weight]);
    }
  }

  // Final accuracy: average of volatility-weighted mean and harmonic mean
  function colorAccuracy(weighted: Array<[number, number]>): number {
    if (weighted.length === 0) return 0;

    // Weighted mean
    const totalWeight = weighted.reduce((s, [, w]) => s + w, 0);
    if (totalWeight === 0) return 0;
    const wmean = weighted.reduce((s, [a, w]) => s + a * w, 0) / totalWeight;

    // Harmonic mean
    const accs = weighted.map(([a]) => a);
    const nonZero = accs.filter(a => a > 0);
    if (nonZero.length === 0) return 0;
    const hmean = nonZero.length / nonZero.reduce((s, a) => s + 1 / a, 0);

    return (wmean + hmean) / 2;
  }

  return {
    white: colorAccuracy(whiteWeighted),
    black: colorAccuracy(blackWeighted),
  };
}

/** Wrapper for backward compatibility */
function computePlayerAccuracy(
  _classifiedMoves: ClassifiedMove[], _side: 'white' | 'black',
  evals?: number[],
): number {
  // This is now computed via computeBothAccuracies in analyzeFullGame
  // Fallback if called directly without evals
  return 0;
}

// ═══════════════════════════════════════════════════════════════════════════
// Classification counts
// ═══════════════════════════════════════════════════════════════════════════

function countClassifications(
  classifiedMoves: ClassifiedMove[], side: 'white' | 'black',
): MoveClassificationCounts {
  const isWhiteSide = side === 'white';
  const playerMoves = classifiedMoves.filter((_, i) => isWhiteSide ? i % 2 === 0 : i % 2 === 1);

  const counts: MoveClassificationCounts = {
    brilliant: 0, best: 0, excellent: 0, good: 0,
    inaccuracy: 0, mistake: 0, blunder: 0, severe_blunder: 0, book: 0,
  };

  for (const m of playerMoves) {
    counts[m.classification]++;
  }
  return counts;
}

// ═══════════════════════════════════════════════════════════════════════════
// Phase detection
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Detect game phases dynamically based on the move list and eval array.
 * - Opening ends: move 15 or when a major piece trade occurs
 * - Middlegame ends: when total piece count drops below a threshold
 */
export function detectPhases(moves: string[], evals: number[]): PhaseRanges {
  const totalMoves = moves.length;
  if (totalMoves === 0) return { opening: null, middlegame: null, endgame: null };

  // Simple heuristic: use move number thresholds with material-based adjustment
  // A more accurate version would parse positions, but that requires chess.js on the frontend
  let openingEnd = Math.min(totalMoves - 1, 20);  // default: first 10 full moves

  // Look for large eval swings in the first 20 half-moves (suggests opening has ended)
  for (let i = 2; i < Math.min(20, totalMoves); i++) {
    const swing = Math.abs(evals[i] - evals[i - 1]);
    if (swing > 100) {
      // A big swing suggests a tactical moment — opening is likely over
      openingEnd = Math.max(i - 1, 6); // at least 3 full moves
      break;
    }
  }

  // Endgame detection: look for when evals become very stable or extreme
  // (simplified — a proper version would count pieces)
  let middlegameEnd = totalMoves - 1;
  if (totalMoves > 50) {
    middlegameEnd = Math.min(totalMoves - 1, 60); // ~move 30
  } else if (totalMoves > 30) {
    middlegameEnd = totalMoves - 1; // no endgame for short-to-medium games
  }

  const hasEndgame = middlegameEnd < totalMoves - 1;

  return {
    opening: [0, openingEnd],
    middlegame: openingEnd < totalMoves - 1 ? [openingEnd + 1, middlegameEnd] : null,
    endgame: hasEndgame ? [middlegameEnd + 1, totalMoves - 1] : null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// Game Quality — 70/30 weighted by winner
// ═══════════════════════════════════════════════════════════════════════════

function computeGameRating(
  classifiedMoves: ClassifiedMove[],
  phases: PhaseRanges,
  result: 'white' | 'black' | 'draw',
  whiteAccuracy: number,
  blackAccuracy: number,
  _whiteCounts: MoveClassificationCounts,
  _blackCounts: MoveClassificationCounts,
): GameRating {
  // Game quality: 60% winner + 40% loser, or 50/50 for draws
  let overall: number;
  if (result === 'white') {
    overall = whiteAccuracy * 0.6 + blackAccuracy * 0.4;
  } else if (result === 'black') {
    overall = blackAccuracy * 0.6 + whiteAccuracy * 0.4;
  } else {
    overall = (whiteAccuracy + blackAccuracy) / 2;
  }
  overall = Math.max(0, Math.min(100, overall));

  // Phase accuracies — raw, then normalized so weighted avg = overall
  let openingAcc = phases.opening ? computePhaseAccuracy(classifiedMoves, phases.opening, result) : null;
  let middlegameAcc = phases.middlegame ? computePhaseAccuracy(classifiedMoves, phases.middlegame, result) : null;
  let endgameAcc = phases.endgame ? computePhaseAccuracy(classifiedMoves, phases.endgame, result) : null;

  // Normalize: scale raw phase scores so their move-weighted average equals the overall
  const phaseEntries: Array<{ raw: number; moves: number }> = [];
  if (openingAcc !== null && phases.opening) phaseEntries.push({ raw: openingAcc, moves: phases.opening[1] - phases.opening[0] + 1 });
  if (middlegameAcc !== null && phases.middlegame) phaseEntries.push({ raw: middlegameAcc, moves: phases.middlegame[1] - phases.middlegame[0] + 1 });
  if (endgameAcc !== null && phases.endgame) phaseEntries.push({ raw: endgameAcc, moves: phases.endgame[1] - phases.endgame[0] + 1 });

  if (phaseEntries.length > 0) {
    const totalPhaseMoves = phaseEntries.reduce((s, p) => s + p.moves, 0);
    const rawWeightedAvg = phaseEntries.reduce((s, p) => s + p.raw * p.moves, 0) / totalPhaseMoves;
    if (rawWeightedAvg > 0) {
      const scale = overall / rawWeightedAvg;
      const clamp = (v: number) => Math.max(0, Math.min(100, v * scale));
      if (openingAcc !== null) openingAcc = clamp(openingAcc);
      if (middlegameAcc !== null) middlegameAcc = clamp(middlegameAcc);
      if (endgameAcc !== null) endgameAcc = clamp(endgameAcc);
    }
  }

  let label: string;
  if (overall >= 90) label = 'Excellent';
  else if (overall >= 80) label = 'Very Good';
  else if (overall >= 70) label = 'Good';
  else if (overall >= 60) label = 'Decent';
  else if (overall >= 50) label = 'Average';
  else label = 'Below Average';

  return {
    overall: Math.round(overall * 10) / 10,
    opening: openingAcc !== null ? Math.round(openingAcc * 10) / 10 : 0,
    middlegame: middlegameAcc !== null ? Math.round(middlegameAcc * 10) / 10 : 0,
    endgame: endgameAcc !== null ? Math.round(endgameAcc * 10) / 10 : 0,
    label,
    phaseBonus: 0,
    resultBonus: 0,
  };
}

function computePhaseAccuracy(
  classifiedMoves: ClassifiedMove[],
  range: [number, number],
  result: 'white' | 'black' | 'draw',
): number {
  const [start, end] = range;
  const phaseMoves = classifiedMoves.filter(m => m.moveIndex >= start && m.moveIndex <= end);
  if (phaseMoves.length === 0) return 0;

  // Compute per-player accuracies
  const whiteAccs: number[] = [];
  const blackAccs: number[] = [];
  for (const m of phaseMoves) {
    const isWhiteMove = m.moveIndex % 2 === 0;
    const wpBefore = cpToWinPercent(m.evalBefore);
    const wpAfter = cpToWinPercent(m.evalAfter);
    const acc = isWhiteMove
      ? moveAccuracy(wpBefore, wpAfter)
      : moveAccuracy(wpAfter, wpBefore);
    if (isWhiteMove) whiteAccs.push(acc);
    else blackAccs.push(acc);
  }

  // Harmonic mean per player (more punishing for bad moves, consistent with overall accuracy)
  function harmonicMean(arr: number[]): number {
    if (arr.length === 0) return 0;
    const nonZero = arr.filter(a => a > 0);
    if (nonZero.length === 0) return 0;
    return nonZero.length / nonZero.reduce((s, a) => s + 1 / a, 0);
  }

  const whitePhaseAcc = harmonicMean(whiteAccs);
  const blackPhaseAcc = harmonicMean(blackAccs);

  // Combine with same winner weighting as overall game rating
  if (result === 'white') return whitePhaseAcc * 0.6 + blackPhaseAcc * 0.4;
  if (result === 'black') return blackPhaseAcc * 0.6 + whitePhaseAcc * 0.4;
  return (whitePhaseAcc + blackPhaseAcc) / 2;
}
