import { describe, expect, it } from 'vitest';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeFen, parseFen } from 'chessops/fen';
import { BEFORE, BETTER, FORK } from './ReviewChessComGames';
import { EASY, HARD } from './GoodAccuracy';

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

describe('the two games of the accuracy guide', () => {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  it('shows the positions the games reached, and the moves the text names are legal', () => {
    expect(board(after(START, 'e4 d5 exd5 Qxd5 Nc3 Qc6 Bb5 Bg4'.split(' ')))).toBe(board(EASY));
    expect(() => after(EASY, ['Bxc6+', 'bxc6', 'Qxg4'])).not.toThrow();
    const hard = 'd4 e6 e4 d6 Nc3 Be7 Bf4 Bd7 Nf3 h6 h4 Nc6 d5 exd5 exd5 Nb4 a3 Na6 Qd4 Bf6 Qe4+ Ne7 O-O-O Bf5 Qa4+ Bd7 Qb3 Nc5 Qb4 a5 Qc4 a4 Be3 Bxc3 Bxc5';
    expect(board(after(START, hard.split(' ')))).toBe(board(HARD));
    expect(() => after(HARD, ['Bxb2+', 'Kxb2', 'dxc5'])).not.toThrow();
  });
});
