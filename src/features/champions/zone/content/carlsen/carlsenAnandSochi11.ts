import type { ToldGame } from '../../story/types';

/*
  Carlsen-Anand, Sochi 2014, game 11, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/sochi11.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 6100 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const CARLSEN_ANAND_SOCHI_11: ToldGame = {
  slug: 'sochi-2014-game-11',
  title: 'Breaking the Berlin',
  occasion: 'Sochi 2014, game 11',
  white: 'Carlsen',
  black: 'Anand',
  result: '1-0',
  orientation: 'white',
  chapter: 'champion-2013-2014',
  game: { id: 55414, label: 'Carlsen - Anand, World Championship, Sochi 2014, game 11' },
  reviewed: '10 December 2026',
  pgn: `[Event "World Championship"]
[Site "Sochi"]
[Date "2014.11.23"]
[Round "11"]
[White "Carlsen, Magnus"]
[Black "Anand, Viswanathan"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 5. d4 Nd6 6. Bxc6 dxc6 7. dxe5 Nf5 8. Qxd8+ Kxd8 9. h3 Bd7 10. Nc3 h6 11. b3 Kc8 12. Bb2 c5 13. Rad1 b6 14. Rfe1 Be6 15. Nd5 g5 16. c4 Kb7 17. Kh2 a5 18. a4 Ne7 19. g4 Ng6 20. Kg3 Be7 21. Nd2 Rhd8 22. Ne4 Bf8 23. Nef6 b5 24. Bc3 bxa4 25. bxa4 Kc6 26. Kf3 Rdb8 27. Ke4 Rb4 28. Bxb4 cxb4 29. Nh5 Kb7 30. f4 gxf4 31. Nhxf4 Nxf4 32. Nxf4 Bxc4 33. Rd7 Ra6 34. Nd5 Rc6 35. Rxf7 Bc5 36. Rxc7+ Rxc7 37. Nxc7 Kc6 38. Nb5 Bxb5 39. axb5+ Kxb5 40. e6 b3 41. Kd3 Be7 42. h4 a4 43. g5 hxg5 44. hxg5 a3 45. Kc3 1-0`,
  blocks: [
    { kind: 'p', text: 'Game 11 of the 2014 world championship was played on 23 November in Sochi. Carlsen led 5.5 to 4.5. A win would keep his title with a game to spare; Anand needed to win to stay in the match.' },
    { kind: 'p', text: 'Anand defended with the Berlin, a line in which the queens come off early and Black accepts a slightly worse but very solid ending. For twenty moves nothing happened. Then Anand looked for play: he pushed his b-pawn and gave up a rook for a bishop to free his position. The sacrifice itself was sound. It was the way he took back that let Carlsen in, and from there Carlsen\'s knights and rook did the rest.' },
    { kind: 'p', text: 'Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    8: '4...Nxe4. The Berlin. Black takes the pawn on e4 and heads for an early exchange of queens.',
    15: '8.Qxd8+. The queens come off. Black\'s king stays in the centre, but without queens on the board it is safe enough.',
    46: '23...b5. Anand looks for play on the queen\'s side. The engine\'s first choice; the position is level.',
    54: '27...Rb4. Anand gives up a rook for White\'s bishop. The engine\'s first choice was 27...Rb3, but 27...Rb4 also keeps the balance.',
    55: '28.Bxb4. Carlsen takes the rook.',
    56: '28...cxb4, the real mistake. Taking back with 28...axb4 kept the game level. After 28...cxb4 White is clearly better.',
    57: '29.Nh5. Carlsen named this his key idea: the knight goes after the black pawns on the king\'s side. The engine slightly prefers 29.h4, but White stays clearly better.',
    59: '30.f4. The pawn breaks open the king\'s side.',
    65: '33.Rd7. The rook reaches the seventh rank and starts taking pawns.',
    69: '35.Rxf7. Another pawn falls.',
    79: '40.e6. The passed e-pawn begins to run.',
    89: '45.Kc3. The white king stops the black pawns, and nothing can stop the e-pawn. Anand resigned, and Carlsen kept his title.',
  },
  moments: [
    { ply: 15, name: 'The queens come off' },
    { ply: 54, name: 'The exchange sacrifice' },
    { ply: 56, name: '28...cxb4' },
    { ply: 89, name: 'The title is kept' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: 'Mike Klein, Sochi game 11 report, Chess.com, 23 November 2014', url: 'https://www.chess.com/news/carlsen-wins-defends-title-in-11th-game-5159' },
    { label: '"Sochi G11: In dramatic finale, Carlsen retains title", ChessBase, 23 November 2014', url: 'https://en.chessbase.com/post/sochi-g11-in-dramatic-finale-carlsen-retains-title' },
  ],
};
