import { describe, expect, it } from 'vitest';
import { clockLabel, defaultRound, defaultSection, displayName, resultLabel, roundSoon, scoreLabel, startLine, surname, type RelaySection } from './relay';

const round = (n: number, startsAt: number | null, finished: boolean, ongoing = false) => ({ n, name: `Round ${n}`, startsAt, finished, ongoing, roundIds: [`r${n}`] });
const section = (key: string, kind: 'swiss' | 'knockout', rounds: ReturnType<typeof round>[]): RelaySection => ({ key, label: key, kind, rounds });

describe('relay helpers', () => {
  it('formats scores, clocks, results and names', () => {
    expect(scoreLabel(10.5)).toBe('10½');
    expect(scoreLabel(0.5)).toBe('½');
    expect(scoreLabel(3)).toBe('3');
    expect(clockLabel(25700)).toBe('4:17');
    expect(clockLabel(90000 * 4)).toBe('1:00:00');
    expect(clockLabel(null)).toBe('');
    expect(resultLabel('1/2-1/2')).toBe('½-½');
    expect(resultLabel('*')).toBe('live');
    expect(resultLabel('*', 'e2e4')).toBe('live');
    expect(resultLabel('*', null)).toBe('vs');
    expect(displayName('Carlsen, Magnus')).toBe('Magnus Carlsen');
    expect(displayName('Erigaisi Arjun')).toBe('Erigaisi Arjun');
    expect(surname('Carlsen, Magnus')).toBe('Carlsen');
  });

  it('looks for the next round\'s pairings between rounds, not overnight and not while one is in play', () => {
    const min = 60_000;
    const s = section('rapid-open', 'swiss', [round(1, 0, true), round(2, 80 * min, false), round(3, 1000 * min, false)]);
    expect(roundSoon(s, 70 * min)?.n).toBe(2);
    expect(roundSoon(s, 10 * min)).toBeNull();
    const playing = section('rapid-open', 'swiss', [round(1, 0, false, true), round(2, 80 * min, false)]);
    expect(roundSoon(playing, 70 * min)).toBeNull();
    const evening = section('rapid-open', 'swiss', [round(1, 0, true), round(2, 80 * min, true), round(3, 1000 * min, false)]);
    expect(roundSoon(evening, 160 * min)).toBeNull();
    expect(roundSoon(undefined)).toBeNull();
  });

  it('says when play starts, in the visitor\'s time', () => {
    const at = (d: number, h: number, m: number) => new Date(2026, 11, d, h, m).getTime();
    const line = (...a: Parameters<typeof startLine>) => startLine(...a)?.text;
    const s = section('rapid-open', 'swiss', [round(1, at(26, 13, 5), false, true), round(2, at(26, 14, 25), false), round(3, at(27, 13, 5), false), round(4, at(28, 13, 5), false)]);
    expect(line(s, 1, 5, at(26, 11, 20))).toMatch(/^Round 1 starts in 1 h 40 min, at .*00.* your time\.$/);
    expect(line(s, 1, 5, at(26, 12, 0))).toMatch(/^Round 1 starts in 1 h, at /);
    expect(line(s, 1, 5, at(26, 12, 59))).toMatch(/^Round 1 starts in 1 min, at /);
    expect(line(s, 1, 5, at(26, 13, 2))).toMatch(/^Round 2 starts in /);
    expect(line(s, 1, 5, at(26, 13, 2), false)).toMatch(/^Round 1 was planned for .*00.* your time\. The games appear here by themselves, shortly after it starts\.$/);
    // Owner, twice: once a round is due, no line promises a number of minutes.
    for (let m = 0; m <= 30; m++) expect(line(s, 1, 5, at(26, 13, m), false)).not.toMatch(/\d+ ?min/);
    expect(startLine(s, 1, 5, at(26, 13, 2), false)?.late).toBeNull();
    expect(startLine(s, 1, 5, at(26, 13, 6), false)?.late).toBeNull();
    expect(startLine(s, 1, 5, at(26, 13, 8), false)).toMatchObject({ late: 'Round 1 is running late.', text: expect.stringMatching(/^It was planned for .*00.* your time\. The games appear here by themselves, so you don\u2019t need to reload\.$/) });
    expect(line(s, 1, 0, at(26, 13, 6), false)).toMatch(/^Round 1 was planned for .* shortly after it starts\.$/);
    expect(line(s, 1, 5, at(26, 13, 30))).toMatch(/^Round 2 starts in 50 min, at /);
    expect(line(s, 3, 5, at(26, 13, 30))).toMatch(/^Round 3 starts tomorrow at /);
    expect(line(s, 4, 5, at(26, 13, 30))).toMatch(/^Round 4 starts on Monday at /);
    expect(startLine(s, 4, 5, at(28, 14, 0))).toBeNull();
  });

  it('never skips a round that is late (owner, 26 Dec: round 4 announced while round 2 was in play)', () => {
    const at = (h: number, m: number) => new Date(2026, 11, 26, h, m).getTime();
    const late = (second: [boolean, boolean], third: boolean) => section('rapid-open', 'swiss', [
      round(1, at(13, 5), true), round(2, at(14, 25), ...second), round(3, at(15, 45), false, third), round(4, at(17, 5), false)]);
    // Round 2 in play, before and after our data calls round 3 "ongoing" by its planned time.
    expect(startLine(late([false, true], false), 2, 5, at(15, 44), true)).toMatchObject({ late: 'Round 3 is running late.', previous: 2, text: expect.stringMatching(/^It was planned for .* your time\. Round 2 is still being played\.$/) });
    expect(startLine(late([false, true], true), 2, 5, at(15, 50), true)?.text).toMatch(/Round 2 is still being played\.$/);
    // Round 2 over, round 3 without a move yet; then round 3 in play.
    expect(startLine(late([true, false], true), 3, 5, at(15, 55), false)?.late).toBe('Round 3 is running late.');
    expect(startLine(late([true, false], false), 2, 5, at(15, 44), true)?.text).toMatch(/^Round 3 was planned for /);
    expect(startLine(late([true, false], true), 3, 5, at(16, 0), true)?.text).toMatch(/^Round 4 starts in 1 h, at /);
  });

  it('says a blitz round is late even when the delay runs past the start of the round after it (29 Dec, a round every 30 minutes)', () => {
    const at = (h: number, m: number) => new Date(2026, 11, 29, h, m).getTime();
    // Lichess dates each round two minutes after the plan: 5 at 15:02, 6 at 15:32, 7 at 16:02, 8 at 16:32.
    const blitz = (fifthDone: boolean, now: number) => section('blitz-open', 'swiss', [
      round(5, at(15, 2), fifthDone, !fifthDone),
      ...[[6, 15], [7, 16], [8, 16]].map(([n, h]) => { const t = at(h, n === 7 ? 2 : 32); return round(n, t, false, t <= now); }),
    ]);
    const late = 'Round 6 is running late.';
    // round 5 over, round 6 has no moves, and round 7's time has passed too: still round 6
    for (const m of [40, 65, 75]) {
      const now = at(15, 0) + m * 60_000;
      expect(defaultRound(blitz(true, now), now)).toBe(6);
      expect(startLine(blitz(true, now), 6, 2, now, false)?.late).toBe(late);
    }
    // round 5 still being played after the times of rounds 6 and 7
    const now = at(16, 10);
    expect(startLine(blitz(false, now), 5, 2, now, true)).toMatchObject({ late, text: expect.stringMatching(/Round 5 is still being played\.$/) });
  });

  it('speaks of the round after the one that has moves, also before our data calls that one in play (29 Dec, round 7)', () => {
    const at = (h: number, m: number) => new Date(2026, 11, 29, h, m).getTime();
    const s = section('blitz-open', 'swiss', [round(6, at(15, 32), true), round(7, at(16, 2), false), round(8, at(16, 32), false)]);
    expect(startLine(s, 7, 2, at(16, 2), true)?.text).toMatch(/^Round 8 starts in 28 min, at /);
    expect(startLine(s, 7, 2, at(16, 2), false)?.text).toMatch(/^Round 7 was planned for /);
  });

  it('opens on the round in play, else the latest started', () => {
    const s = section('a', 'swiss', [round(1, 100, true), round(2, 200, false, true), round(3, 300, false)]);
    expect(defaultRound(s, 250)).toBe(2);
    const later = section('a', 'swiss', [round(1, 100, true), round(2, 200, true), round(3, 900, false)]);
    expect(defaultRound(later, 500)).toBe(2);
    expect(defaultRound(section('a', 'swiss', [round(1, 900, false)]), 500)).toBe(1);
  });

  it('stays on the knockout between its games, and looks for the next one at once', () => {
    const MIN = 60_000;
    const swiss = (ongoing: boolean, at = 0) => section('blitz-open', 'swiss', [round(19, at, !ongoing, ongoing)]);
    const women = section('blitz-women-knockout', 'knockout', [round(1, 15 * MIN, false, true), round(2, null, false)]);
    const open = section('blitz-open-knockout', 'knockout', [round(1, 30 * MIN, true), round(2, null, false), round(3, null, false), round(4, null, false), round(5, null, false), round(6, 135 * MIN, false)]);
    expect(defaultSection([swiss(false), open, women], 45 * MIN)).toBe('blitz-open-knockout');
    expect(defaultSection([swiss(true), section('blitz-open-knockout', 'knockout', [round(1, 30 * MIN, false)]), women], 16 * MIN)).toBe('blitz-open');
    // a last round with a board that never got a result does not hold the page
    expect(defaultSection([swiss(true), section('blitz-open-knockout', 'knockout', [round(1, 45 * MIN, false)]), women], 40 * MIN)).toBe('blitz-women-knockout');
    expect(roundSoon(open, 45 * MIN)?.n).toBe(2);
    expect(roundSoon(women, 20 * MIN)).toBeNull();
    expect(roundSoon(women, 20 * MIN, true)?.n).toBe(2);
    // the semifinals are over in four games: the final, not a sudden death nobody plays
    const four = section('blitz-open-knockout', 'knockout', [round(4, 110 * MIN, true), round(5, null, false), round(6, 135 * MIN, false)]);
    expect(roundSoon(four, 120 * MIN)?.n).toBe(5);
    expect(roundSoon(four, 130 * MIN)?.n).toBe(6);
  });

  it('opens on a section in play, else the Swiss that started last, never a finished knockout', () => {
    const rapid = section('rapid-open', 'swiss', [round(1, 100, true)]);
    const blitzOpen = section('blitz-open', 'swiss', [round(1, 300, true)]);
    const blitzWomen = section('blitz-women', 'swiss', [round(1, 300, true)]);
    const ko = section('blitz-open-knockout', 'knockout', [round(1, 400, true)]);
    expect(defaultSection([rapid, blitzOpen, blitzWomen, ko], 1000)).toBe('blitz-open');
    const liveKo = section('blitz-open-knockout', 'knockout', [round(1, 400, false, true)]);
    expect(defaultSection([rapid, blitzOpen, blitzWomen, liveKo], 1000)).toBe('blitz-open-knockout');
    const before = section('rapid-open', 'swiss', [round(1, 5000, false)]);
    expect(defaultSection([before], 1000)).toBe('rapid-open');
    expect(defaultSection([], 1000)).toBeNull();
    // the morning of the blitz: the rapid is over and the blitz begins today, so it opens on the blitz; the evening before, on the rapid
    const hour = 3_600_000;
    const soon = section('blitz-open', 'swiss', [round(1, 5 * hour, false), round(2, 6 * hour, false)]);
    expect(defaultSection([rapid, soon], 1000)).toBe('blitz-open');
    expect(defaultSection([rapid, section('blitz-open', 'swiss', [round(1, 18 * hour, false)])], 1000)).toBe('rapid-open');
  });
});
