/**
 * THE GAME RATING (#900, owner 2026-12-15): the level each side played at in one game, from the players' own ratings
 * in the game and how accurately each played, one function per time class.
 *
 *   z = (accuracy - E(R)) / S(R)            the player's accuracy against what is typical at their rating R
 *   game rating = R + k (z - z_opponent)    compared with how the opponent did against the same yardstick
 *
 * E(R) and S(R) (the mean and spread of accuracy at rating R, by 100-point bins, linear between bin centres, flat
 * beyond the ends) and k come from 100,000 Lichess games per class that Lichess had analysed, November 2025
 * (scripts/rating-estimate/game_rating_fit.py): k set so the two game ratings predict the result best. People who run
 * our Game report choose to analyse that game, as on Lichess, and on such games this function predicts results
 * better than one refitted on every rated game (owner's choice, 15 Dec; scripts/rating-estimate/game_rating_refit.py).
 * Our accuracies run about 2.4 points above Lichess's on the same games and move with them (correlation 0.98); as both
 * sides move together, that makes no difference to the game rating (measured).
 *
 * A game without both ratings has no game rating (owner, option 1). The ratings are used as the game gives them
 * (Lichess, chess.com, FIDE): the function compares the two players against one yardstick, so a scale mostly cancels.
 */
export type TimeClass = 'blitz' | 'rapid' | 'classical';

const FIT: Record<TimeClass, { k: number; curve: Array<[number, number, number]> }> = {
  blitz: { k: 296, curve: [[550, 67.19, 16.53], [650, 71.06, 15.17], [750, 70.22, 15.17], [850, 71.95, 14.55], [950, 73.50, 13.62], [1050, 74.89, 12.99], [1150, 75.63, 12.93], [1250, 76.05, 12.47], [1350, 77.24, 12.08], [1450, 77.96, 11.60], [1550, 78.61, 11.55], [1650, 78.96, 11.20], [1750, 79.86, 10.88], [1850, 80.43, 10.54], [1950, 81.24, 10.02], [2050, 81.95, 9.95], [2150, 82.68, 9.63], [2250, 83.87, 9.32], [2350, 84.59, 9.03], [2450, 85.55, 8.50], [2550, 86.18, 8.16], [2650, 86.52, 7.92], [2750, 87.14, 7.91]] },
  rapid: { k: 356, curve: [[550, 68.06, 17.10], [650, 68.26, 15.56], [750, 68.77, 15.72], [850, 71.26, 14.66], [950, 72.86, 14.11], [1050, 74.09, 13.60], [1150, 75.59, 13.17], [1250, 76.58, 12.40], [1350, 77.15, 12.15], [1450, 78.47, 11.70], [1550, 79.29, 11.29], [1650, 79.96, 10.65], [1750, 80.91, 10.42], [1850, 81.68, 9.87], [1950, 82.51, 9.72], [2050, 83.59, 9.08], [2150, 84.90, 8.69], [2250, 85.95, 8.31], [2350, 86.97, 8.22], [2450, 87.89, 7.19]] },
  classical: { k: 364, curve: [[850, 68.29, 16.39], [950, 71.28, 16.03], [1050, 71.84, 14.76], [1150, 74.23, 13.91], [1250, 75.10, 13.44], [1350, 76.84, 12.37], [1450, 78.41, 11.82], [1550, 79.64, 11.52], [1650, 81.01, 10.18], [1750, 82.21, 9.61], [1850, 83.48, 9.28], [1950, 84.99, 8.55], [2050, 86.24, 7.96], [2150, 87.85, 7.34], [2250, 89.63, 7.08], [2350, 90.83, 6.71]] },
};

function interp(curve: Array<[number, number, number]>, r: number, col: 1 | 2): number {
  if (r <= curve[0][0]) return curve[0][col];
  const last = curve[curve.length - 1];
  if (r >= last[0]) return last[col];
  for (let i = 1; i < curve.length; i++) {
    if (r <= curve[i][0]) {
      const [x0, x1] = [curve[i - 1][0], curve[i][0]];
      return curve[i - 1][col] + ((r - x0) / (x1 - x0)) * (curve[i][col] - curve[i - 1][col]);
    }
  }
  return last[col];
}

/**
 * The time class from a PGN TimeControl ("600+5", seconds plus increment), as Lichess classes games: the estimated
 * duration base + 40 x increment. Bullet takes the blitz function (the nearest fitted); a daily game ("1/86400") the
 * classical one; anything unreadable or absent the rapid one.
 */
export function timeClassOf(timeControl?: string | null): TimeClass {
  if (!timeControl) return 'rapid';
  if (timeControl.includes('/')) return 'classical';
  const m = /^(\d+)(?:\+(\d+))?$/.exec(timeControl.trim());
  if (!m) return 'rapid';
  const est = Number(m[1]) + 40 * Number(m[2] ?? 0);
  if (est < 480) return 'blitz';
  if (est < 1500) return 'rapid';
  return 'classical';
}

export interface GameRatings { white: number; black: number }

/** Both sides' game ratings, or null when the game does not give both players' ratings. */
export function gameRatings(input: {
  whiteRating?: number | null; blackRating?: number | null; whiteAccuracy: number; blackAccuracy: number;
  timeClass: TimeClass;
}): GameRatings | null {
  const { whiteRating: rw, blackRating: rb } = input;
  if (!rw || !rb || !Number.isFinite(rw) || !Number.isFinite(rb)) return null;
  const f = FIT[input.timeClass];
  const z = (r: number, a: number) => (a - interp(f.curve, r, 1)) / interp(f.curve, r, 2);
  const d = z(rw, input.whiteAccuracy) - z(rb, input.blackAccuracy);
  return { white: Math.round(rw + f.k * d), black: Math.round(rb - f.k * d) };
}
