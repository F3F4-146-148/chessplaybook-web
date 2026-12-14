import { describe, expect, it } from 'vitest';
import { clockLabel, defaultRound, defaultSection, displayName, resultLabel, scoreLabel, surname, type RelaySection } from './relay';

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
