import { describe, expect, it } from 'vitest';
import { extractFirstGame, parseChessComUrl, parseLichessUrl, validatePgn } from './gameImport';

describe('parseChessComUrl', () => {
  it('reads a game link', () => {
    expect(parseChessComUrl('https://www.chess.com/game/live/123456789')).toEqual({ id: '123456789', type: 'live' });
    expect(parseChessComUrl('https://www.chess.com/game/daily/98765')).toEqual({ id: '98765', type: 'daily' });
  });

  /* #761: the link copied from Chess.com's own analysis page was refused. */
  it("reads a link copied from Chess.com's analysis page", () => {
    expect(parseChessComUrl('https://www.chess.com/analysis/game/live/123456789')).toEqual({ id: '123456789', type: 'live' });
    expect(parseChessComUrl('https://www.chess.com/analysis/game/live/123456789?tab=review')).toEqual({ id: '123456789', type: 'live' });
    expect(parseChessComUrl('chess.com/analysis/game/daily/4242')).toEqual({ id: '4242', type: 'daily' });
  });

  it('leaves a PGN that carries a Chess.com link alone', () => {
    expect(parseChessComUrl('[Link "https://www.chess.com/game/live/1"]\n\n1. e4 e5 *')).toBeNull();
  });
});

describe('parseLichessUrl', () => {
  it('reads a game link', () => {
    expect(parseLichessUrl('https://lichess.org/abcdEFGH')).toBe('abcdEFGH');
    expect(parseLichessUrl('https://lichess.org/abcdEFGH/black')).toBe('abcdEFGH');
  });
});

describe('extractFirstGame and validatePgn', () => {
  it('keeps the first of two games', () => {
    const two = '[Event "A"]\n\n1. e4 e5 1-0\n\n[Event "B"]\n\n1. d4 d5 0-1';
    const first = extractFirstGame(two);
    expect(first).toContain('[Event "A"]');
    expect(first).not.toContain('[Event "B"]');
    expect(validatePgn(first).valid).toBe(true);
  });

  it('refuses a PGN with no moves', () => {
    expect(validatePgn('[Event "A"]').valid).toBe(false);
  });
});
