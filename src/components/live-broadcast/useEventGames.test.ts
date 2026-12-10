import { describe, expect, it } from 'vitest';
import { eventGameOptions } from './useEventGames';
import { pgnTagDate } from '@/features/games/gamePgn';
import { lichessBroadcastService } from '@/services/LichessBroadcastService';

const PGN = `[Event "FIDE World Chess Championship Match"]
[Site "Geneva, Switzerland"]
[Date "2026.11.24"]
[Round "1.1"]
[White "Sindarov, Javokhir"]
[Black "Gukesh D"]
[Result "1/2-1/2"]
[BroadcastURL "https://lichess.org/broadcast/fide-world-chess-championship-2026/game-1/xLgOJ6cb"]
[GameURL "https://lichess.org/broadcast/fide-world-chess-championship-2026/game-1/xLgOJ6cb/j7pdr7s2"]

1. d4 Nf6 1/2-1/2

[Event "FIDE World Chess Championship Match"]
[Site "Geneva, Switzerland"]
[Date "2026.11.25"]
[Round "2.1"]
[White "Gukesh D"]
[Black "Sindarov, Javokhir"]
[Result "*"]
[GameURL "https://lichess.org/broadcast/fide-world-chess-championship-2026/game-2/L3j03TZq/abcd1234"]

1. e4 *`;

describe('the event games list (2026-12-02)', () => {
  const games = lichessBroadcastService.parsePGNText(PGN);

  it('reads each game\'s round from its BroadcastURL, else from its GameURL', () => {
    expect(games.map(g => g.roundId)).toEqual(['xLgOJ6cb', 'L3j03TZq']);
  });

  const link = { hrefFor: (r: string, g: string) => `/hub?game=${r}.${g}`, state: { opened: 1 } };

  it('lists the games by round, in the tournament\'s order, each opening over the hub in place', () => {
    const options = eventGameOptions(games, [{ id: 'xLgOJ6cb', name: 'Game 1' }, { id: 'L3j03TZq', name: 'Game 2' }], link);
    expect(options.map(o => [o.group, o.label, o.detail, o.to])).toEqual([
      ['Game 1', 'Sindarov - Gukesh D', '½-½', '/hub?game=xLgOJ6cb.j7pdr7s2'],
      ['Game 2', 'Gukesh D - Sindarov', 'Live', '/hub?game=L3j03TZq.abcd1234'],
    ]);
    expect(options[0].state).toEqual({ opened: 1 });
    expect(options.every(o => o.replace)).toBe(true);
  });

  it('leaves out a game whose round the tournament does not list', () => {
    expect(eventGameOptions(games, [{ id: 'xLgOJ6cb', name: 'Game 1' }], link)).toHaveLength(1);
  });
});

describe('pgnTagDate', () => {
  it('reads the Date tag, and falls back when it is unknown', () => {
    expect(pgnTagDate(PGN).toISOString().slice(0, 10)).toBe('2026-11-24');
    const fallback = new Date('2020-01-01T00:00:00Z');
    expect(pgnTagDate('[Date "????.??.??"]', fallback)).toBe(fallback);
    expect(pgnTagDate('', fallback)).toBe(fallback);
  });
});

describe('broadcastPgnFileName', () => {
  it('names a broadcast game by event and round, not by its unreliable date', async () => {
    const { broadcastPgnFileName } = await import('@/features/games/gamePgn');
    expect(broadcastPgnFileName('FIDE World Chess Championship Match', '7.1', 'Sindarov, Javokhir', 'Gukesh D'))
      .toBe('chessplaybook-fide-world-chess-championship-match-round-7-sindarov-javokhir-vs-gukesh-d.pgn');
    expect(broadcastPgnFileName('Candidates', '3.2', 'A', 'B')).toBe('chessplaybook-candidates-round-3-2-a-vs-b.pgn');
  });
});
