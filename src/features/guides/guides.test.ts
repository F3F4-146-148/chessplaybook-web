import { describe, expect, it } from 'vitest';
import { Chess } from 'chessops/chess';
import { parseSan } from 'chessops/san';
import { makeFen, parseFen } from 'chessops/fen';
import { BEFORE, BETTER, FORK } from './ReviewChessComGames';
import { EASY, HARD } from './GoodAccuracy';
import { EXAMPLES, PAWNS } from './BlunderMistakeInaccuracy';
import { classifyMove } from '@/services/GameAnalysisService';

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

describe('the guide on blunders, mistakes and inaccuracies', () => {
  it('shows each board after the graded move and its answer', () => {
    for (const { before, moves, shown } of Object.values(EXAMPLES)) expect(board(after(before, [...moves]))).toBe(board(shown));
  });
  it('is right that taking on e4 back is checkmate', () => {
    const end = after(EXAMPLES.blunder.shown, ['Rbxe4', 'Rxe4', 'Rxe4', 'Rc1+', 'Re1', 'Rxe1#']);
    expect(Chess.fromSetup(parseFen(end).unwrap()).unwrap().isCheckmate()).toBe(true);
  });
  it('gives the grades our review gives, from the evaluations of the games', () => {
    expect(classifyMove(-22, -112, false, 1499)).toBe('inaccuracy');
    expect(classifyMove(0, -207, false, 1544)).toBe('mistake');
    expect(classifyMove(0, -487, false, 1465)).toBe('blunder');
    expect(classifyMove(600, 509, false, 1529)).toBe('good');
  });
  it('says the pawns from which our rule starts each grade in an equal position', () => {
    const from = (grade: string, rating: number) => {
      for (let cp = 10; cp < 1000; cp += 10) if (classifyMove(0, -cp, false, rating) === grade) return cp / 100;
    };
    for (const [rating, ...pawns] of PAWNS) expect(['inaccuracy', 'mistake', 'blunder'].map((g) => from(g, rating))).toEqual(pawns);
  });
});
