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
    const s = section('rapid-open', 'swiss', [round(1, at(26, 13, 5), false, true), round(2, at(26, 14, 25), false), round(3, at(27, 13, 5), false), round(4, at(28, 13, 5), false)]);
    expect(startLine(s, 1, 5, at(26, 11, 20))).toMatch(/^Round 1 starts in 1 h 40 min, at .*00.* your time\.$/);
    expect(startLine(s, 1, 5, at(26, 12, 0))).toMatch(/^Round 1 starts in 1 h, at /);
    expect(startLine(s, 1, 5, at(26, 12, 59))).toMatch(/^Round 1 starts in 1 min, at /);
    expect(startLine(s, 1, 5, at(26, 13, 2))).toBe('Round 1 has started. The first moves appear here in a few minutes.');
    expect(startLine(s, 1, 5, at(26, 13, 30))).toMatch(/^Round 2 starts in 50 min, at /);
    expect(startLine(s, 3, 5, at(26, 13, 30))).toMatch(/^Round 3 starts tomorrow at /);
    expect(startLine(s, 4, 5, at(26, 13, 30))).toMatch(/^Round 4 starts on Monday at /);
    expect(startLine(s, 4, 5, at(28, 14, 0))).toBeNull();
  });

  it('opens on the round in play, else the latest started', () => {
    const s = section('a', 'swiss', [round(1, 100, true), round(2, 200, false, true), round(3, 300, false)]);
    expect(defaultRound(s, 250)).toBe(2);
    const later = section('a', 'swiss', [round(1, 100, true), round(2, 200, true), round(3, 900, false)]);
    expect(defaultRound(later, 500)).toBe(2);
    expect(defaultRound(section('a', 'swiss', [round(1, 900, false)]), 500)).toBe(1);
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
  });
});
