import type { ToldGame } from '../../story/types';

/*
  Carlsen-Karjakin, New York 2016, tiebreak game 4, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/ny4.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 5754 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const CARLSEN_KARJAKIN_TB4: ToldGame = {
  slug: 'new-york-2016-tiebreak-4',
  title: '50.Qh6+',
  occasion: 'New York 2016, tiebreak game 4',
  white: 'Carlsen',
  black: 'Karjakin',
  result: '1-0',
  orientation: 'white',
  chapter: 'defending-2016-2021',
  game: { id: 55760, label: 'Carlsen - Karjakin, World Championship tiebreak, New York 2016, game 4' },
  reviewed: '10 December 2026',
  pgn: `[Event "World Championship, rapid tiebreak"]
[Site "New York"]
[Date "2016.11.30"]
[Round "4"]
[White "Carlsen, Magnus"]
[Black "Karjakin, Sergey"]
[Result "1-0"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. f3 e5 6. Nb3 Be7 7. c4 a5 8. Be3 a4 9. Nc1 O-O 10. Nc3 Qa5 11. Qd2 Na6 12. Be2 Nc5 13. O-O Bd7 14. Rb1 Rfc8 15. b4 axb3 16. axb3 Qd8 17. Nd3 Ne6 18. Nb4 Bc6 19. Rfd1 h5 20. Bf1 h4 21. Qf2 Nd7 22. g3 Ra3 23. Bh3 Rca8 24. Nc2 R3a6 25. Nb4 Ra5 26. Nc2 b6 27. Rd2 Qc7 28. Rbd1 Bf8 29. gxh4 Nf4 30. Bxf4 exf4 31. Bxd7 Qxd7 32. Nb4 Ra3 33. Nxc6 Qxc6 34. Nb5 Rxb3 35. Nd4 Qxc4 36. Nxb3 Qxb3 37. Qe2 Be7 38. Kg2 Qe6 39. h5 Ra3 40. Rd3 Ra2 41. R3d2 Ra3 42. Rd3 Ra7 43. Rd5 Rc7 44. Qd2 Qf6 45. Rf5 Qh4 46. Rc1 Ra7 47. Qxf4 Ra2+ 48. Kh1 Qf2 49. Rc8+ Kh7 50. Qh6+ 1-0`,
  blocks: [
    { kind: 'p', text: 'On 30 November 2016, his twenty-sixth birthday, Carlsen played the rapid tiebreak of his title match against Sergey Karjakin in New York. He had won the third game and led 2 to 1. In the fourth, with White, a draw would be enough.' },
    { kind: 'p', text: 'He did not play for a draw. In a Sicilian he set up his pawns on c4 and e4, slowly gained space and kept a steady edge. Karjakin, short of time and of good moves, sent his rooks and queen after the white king. Carlsen took what was offered, and when Karjakin\'s last try left a gap, he finished the match with a queen sacrifice that has become one of the most famous moves in the history of the title.' },
    { kind: 'p', text: 'Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    9: '5.f3. A quiet move. White protects e4 and prepares to place his pawns on c4 and e4.',
    13: '7.c4. The pawns on c4 and e4 hold the centre. White will try to gain space slowly.',
    29: '15.b4. The engine\'s first choice. White opens a second front on the queen\'s side.',
    57: '29.gxh4. White takes the pawn on h4 and is clearly better.',
    59: '30.Bxf4. The engine preferred 30.Bf5, but White keeps a good edge.',
    78: '39...Ra3. The engine preferred 39...Ra5. White\'s edge grows.',
    92: '46...Ra7. A mistake in time pressure. White is now winning.',
    93: '47.Qxf4. The engine liked 47.Rc8+ a little more, but this wins as well.',
    96: '48...Qf2, the last mistake. Black had to take on f4 with 48...Qxf4, although that also lost. Now White has a forced mate.',
    97: '49.Rc8+. The rook checks, and the black king must go to h7.',
    99: '50.Qh6+. The queen offers herself. If 50...Kxh6, then 51.Rh8 is mate; if 50...gxh6, then 51.Rxf7 is mate. Karjakin resigned, and Carlsen was world champion again.',
  },
  moments: [
    { ply: 13, name: 'Pawns on c4 and e4' },
    { ply: 57, name: '29.gxh4' },
    { ply: 96, name: '48...Qf2' },
    { ply: 99, name: '50.Qh6+' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: 'ChessBase newsblog, 30 November 2016', url: 'https://en.chessbase.com/post/newsblog-wcc-carlsen-karjakin-2016-11-30-en' },
    { label: 'Matt Gaffney, "50.Qh6!! The move that won Magnus Carlsen the world chess championship", Slate, 1 December 2016', url: 'https://www.slate.com/articles/life/gaming/2016/12/_50_qh6_the_move_that_won_magnus_carlsen_the_world_chess_champion' },
  ],
};
