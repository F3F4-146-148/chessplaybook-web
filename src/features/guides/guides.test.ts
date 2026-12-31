import { describe, expect, it } from 'vitest';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeFen, parseFen } from 'chessops/fen';
import { BEFORE, BETTER, FORK } from './ReviewChessComGames';

/** The board after `moves` from `fen`: the boards of a guide must be the positions its text speaks of. */
function after(fen: string, moves: string[]): string {
  const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
  for (const san of moves) {
    const move = parseSan(pos, san);
    if (!move) throw new Error(`${san} is not legal`);
    pos.play(move);
  }
  return makeFen(pos.toSetup());
}
const board = (fen: string) => fen.split(' ').slice(0, 2).join(' ');

describe('the example of the Chess.com guide', () => {
  it('shows the fork and the better move from the same position', () => {
    expect(board(after(BEFORE, ['f6', 'Nf2+']))).toBe(board(FORK));
    expect(board(after(BEFORE, ['Rg3']))).toBe(board(BETTER));
  });
  it('is right that the fork wins the rook, and that after 24.Rg3 the knight has no safe square', () => {
    for (const king of ['Kg1', 'Kg2']) expect(() => after(FORK, [king, 'Nxg4'])).not.toThrow();
    const trapped = after(BETTER, ['Nf2+', 'Kg2']);
    const answers: Record<string, string> = { Nd1: 'Rxd1', Nd3: 'Bxd3', Ne4: 'Nxe4', Ng4: 'Rxg4', Nh1: 'Rxh1', Nh3: 'Rxh3' };
    for (const [flight, capture] of Object.entries(answers)) expect(() => after(trapped, [flight, capture])).not.toThrow();
  });
});
