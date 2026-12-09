import type { ToldGame } from '../../story/types';

/*
  Fischer-Spassky, Reykjavik 1972, game 6, told move by move (#654, the gate of analysis v2 section 2). The notes are
  our own analysis: every judgment of a move was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08; no book's
  notes are reworded. The moves are the game's score from our collection (index 47 in his list).
*/
export const GAME_6: ToldGame = {
  slug: 'reykjavik-1972-game-6',
  title: 'The game that changed the match',
  occasion: 'Reykjavik 1972, game 6',
  white: 'Fischer',
  black: 'Spassky',
  result: '1-0',
  orientation: 'white',
  chapter: 'reykjavik-1972',
  game: { index: 47, label: 'Fischer - Spassky, Reykjavik 1972, game 6' },
  reviewed: '8 December 2026',
  pgn: `[Event "World Championship"]
[Site "Reykjavik"]
[Date "1972.07.23"]
[Round "6"]
[White "Fischer, Robert James"]
[Black "Spassky, Boris V"]
[Result "1-0"]

1. c4 e6 2. Nf3 d5 3. d4 Nf6 4. Nc3 Be7 5. Bg5 O-O 6. e3 h6 7. Bh4 b6 8. cxd5 Nxd5 9. Bxe7 Qxe7 10. Nxd5 exd5 11. Rc1 Be6 12. Qa4 c5 13. Qa3 Rc8 14. Bb5 a6 15. dxc5 bxc5 16. O-O Ra7 17. Be2 Nd7 18. Nd4 Qf8 19. Nxe6 fxe6 20. e4 d4 21. f4 Qe7 22. e5 Rb8 23. Bc4 Kh8 24. Qh3 Nf8 25. b3 a5 26. f5 exf5 27. Rxf5 Nh7 28. Rcf1 Qd8 29. Qg3 Re7 30. h4 Rbb7 31. e6 Rbc7 32. Qe5 Qe8 33. a4 Qd8 34. R1f2 Qe8 35. R2f3 Qd8 36. Bd3 Qe8 37. Qe4 Nf6 38. Rxf6 gxf6 39. Rxf6 Kg8 40. Bc4 Kh8 41. Qf4 1-0`,
  blocks: [
    { kind: 'p', text: 'Game 6 was played on 23 July 1972. After his disastrous start Fischer had fought back. He won the game in the back room, drew game 4 and won game 5, and the match stood at 2.5-2.5. For the first time Spassky\'s lead was gone.' },
    { kind: 'p', text: 'Fischer was known for opening with 1.e4. In our collection, at least nine in every ten of his games with White before the match began with that move. In game 6 he pushed his c-pawn instead. Spassky answered with a solid, well-known setup of the Queen\'s Gambit Declined, and the game became a slow positional struggle, far from the open fights Fischer was famous for.' },
    { kind: 'p', text: 'Fischer traded pieces until Black was left with two pawns side by side in the middle of the board, on c5 and d5, with no pawns beside them on the b- and e-files. Such pawns are strong while they stand together, and the question is how long they can. On move 20 Spassky pushed one of them to d4. It gave him a protected passed pawn, but it closed the centre and left White\'s e- and f-pawns free to march. Fischer advanced them, opened the f-file, and when the black pieces were shut in he gave up a rook for a knight to break open the king.' },
    { kind: 'p', text: 'Spassky resigned on move 41, and Fischer had the first lead of the match, 3.5-2.5. Spassky is said to have joined the audience in applauding at the end, a story that goes back to Svetozar Gligorić\'s book on the match, published in 1972. Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    1: 'Fischer opens 1.c4, a move he had almost never played. From the first move the game is on ground Fischer rarely chose.',
    24: 'Black plays ...c5. The pawns on c5 and d5 stand side by side in the centre. Together they control a lot of space, but if they are separated or forced forward they become targets.',
    27: '14.Bb5. The position is roughly level. The engine slightly prefers 14.dxc5 at once, and after 14.Bb5 its best reply is 14...Qb7. Spassky played 14...a6.',
    30: 'After 15.dxc5 bxc5 Black has two pawns on c5 and d5 with no pawns beside them on the b- and e-files. This is the structure the whole game turns on.',
    38: 'Fischer gives up his knight for the bishop on e6. Black takes back with the f-pawn, and the new pawn on e6 is one more thing to guard.',
    39: '20.e4. White attacks d5 at once. The engine\'s first choice.',
    40: '20...d4. Spassky keeps his pawn but closes the centre. The pawn on d4 is protected, and it never moved again in this game, while White\'s e- and f-pawns are now free to advance. The engine prefers 20...c4 or taking on e4, and after 20...d4 White\'s advantage roughly doubles.',
    43: '22.e5. The pawn takes the squares d6 and f6 from the black pieces. The engine slightly preferred 22.Qh3 first, but White stays clearly better.',
    44: '22...Rb8. Spassky goes for the pawn on b2, but this takes a rook away from his king. The engine\'s choice was 22...Nb6.',
    45: '23.Bc4. Fischer leaves the b-pawn and puts his bishop on its best diagonal, pressing on e6.',
    51: '26.f5. The pawn breaks open the f-file, and White\'s rooks will use it.',
    61: '31.e6. The pawn reaches e6 and splits Black\'s position. The black pieces are shut in behind it, and White\'s queen and rooks have a free run at the king.',
    72: '36...Qe8. This is where the game was decided. The engine\'s defence was 36...c4, driving the bishop from d3. After 36...Qe8 White\'s attack is winning.',
    73: '37.Qe4. The queen joins the attack. Black\'s best try, according to the engine, is 37...Nf6, which is what Spassky played.',
    75: '38.Rxf6. The rook takes the knight that guarded the king. After 38...gxf6 39.Rxf6 the black king has no cover left.',
    81: '41.Qf4. The queen comes to f4, aiming at h6, and there is no defence. Spassky resigned.',
  },
  moments: [
    { ply: 1, name: '1.c4' },
    { ply: 30, name: 'The two pawns' },
    { ply: 39, name: '20.e4' },
    { ply: 40, name: '20...d4' },
    { ply: 51, name: '26.f5' },
    { ply: 61, name: '31.e6' },
    { ply: 72, name: '36...Qe8' },
    { ply: 75, name: '38.Rxf6' },
    { ply: 81, name: 'The end' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: the score of game 6 and Fischer\'s games with White before 1972' },
    { label: 'Our analysis with Stockfish 15.1 (depth 24, three best moves at every move of the game), 8 December 2026' },
    { label: 'Frederic Friedel, "50 years ago today: Fischer-Spassky, game six", ChessBase, 2022', url: 'https://en.chessbase.com/post/50-years-ago-today-fischer-spassky-game-six' },
    { label: 'Anthony Levin, "50 Years Ago: Fischer-Spassky Game 6", Chess.com, 2022', url: 'https://www.chess.com/article/view/50-year-anniversary-fischer-spassky-game-6' },
    { label: 'Svetozar Gligorić, Fischer v. Spassky (1972), for the applause, as cited by the Wikipedia article on the match (the book itself not read by us)' },
  ],
};
