import { describe, it, expect } from 'vitest';
import { clockLabel, fromPlayerSide, type PlayerGame } from './PlayerGamesPicker';

const game = (over: Partial<PlayerGame> = {}): PlayerGame => ({
  site: 'lichess', id: 'x', url: '', white: 'Alice', black: 'Bob', whiteElo: 1500, blackElo: 1400,
  result: '1-0', speed: 'blitz', timeControl: '180+2', playedAt: 0, opening: null, pgn: '', ...over,
});

describe('clockLabel', () => {
  it('reads minutes and increment', () => {
    expect(clockLabel('180+2', 'blitz')).toBe('3+2');
    expect(clockLabel('600', 'rapid')).toBe('10+0');
    expect(clockLabel('90+1', 'bullet')).toBe('1.5+1');
    expect(clockLabel('30+0', 'bullet')).toBe('30s+0');
    expect(clockLabel('1/86400', 'daily')).toBe('Daily');
    expect(clockLabel('', 'blitz')).toBe('');
  });
});

describe('fromPlayerSide', () => {
  it('names the opponent and the outcome from the player\'s side, any letter case', () => {
    expect(fromPlayerSide(game(), 'alice')).toEqual({ outcome: 'Won', opponent: 'Bob', opponentElo: 1400 });
    expect(fromPlayerSide(game(), 'BOB')).toEqual({ outcome: 'Lost', opponent: 'Alice', opponentElo: 1500 });
    expect(fromPlayerSide(game({ result: '1/2-1/2' }), 'bob').outcome).toBe('Draw');
  });
  it('shows both names when the player is not in the game', () => {
    expect(fromPlayerSide(game(), 'carol')).toEqual({ outcome: null, opponent: 'Alice vs Bob', opponentElo: null });
  });
});
