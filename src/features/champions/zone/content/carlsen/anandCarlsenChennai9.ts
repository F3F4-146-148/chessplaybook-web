import type { ToldGame } from '../../story/types';

/*
  Anand-Carlsen, Chennai 2013, game 9, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/chennai9.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 6228 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const ANAND_CARLSEN_CHENNAI_9: ToldGame = {
  slug: 'chennai-2013-game-9',
  title: 'The race to b1',
  occasion: 'Chennai 2013, game 9',
  white: 'Anand',
  black: 'Carlsen',
  result: '0-1',
  orientation: 'black',
  chapter: 'champion-2013-2014',
  game: { id: 55286, label: 'Anand - Carlsen, World Championship, Chennai 2013, game 9' },
  reviewed: '10 December 2026',
  pgn: `[Event "World Championship"]
[Site "Chennai"]
[Date "2013.11.21"]
[Round "9"]
[White "Anand, Viswanathan"]
[Black "Carlsen, Magnus"]
[Result "0-1"]

1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. f3 d5 5. a3 Bxc3+ 6. bxc3 c5 7. cxd5 exd5 8. e3 c4 9. Ne2 Nc6 10. g4 O-O 11. Bg2 Na5 12. O-O Nb3 13. Ra2 b5 14. Ng3 a5 15. g5 Ne8 16. e4 Nxc1 17. Qxc1 Ra6 18. e5 Nc7 19. f4 b4 20. axb4 axb4 21. Rxa6 Nxa6 22. f5 b3 23. Qf4 Nc7 24. f6 g6 25. Qh4 Ne8 26. Qh6 b2 27. Rf4 b1=Q+ 28. Nf1 Qe1 0-1`,
  blocks: [
    { kind: 'p', text: 'Game 9 of the 2013 world championship was played on 21 November in Chennai. Carlsen led 5 to 3. Anand, the champion, had White and needed to win.' },
    { kind: 'p', text: 'He chose the sharpest line he could, the Saemisch variation of the Nimzo-Indian, which he had played once before, against Kramnik in Bonn in 2008. He threw his g- and f-pawns at the black king. Carlsen answered on the other side of the board, and the game became a race: Anand\'s attack on the king against Carlsen\'s b-pawn running to b1. The pawn got there first, as a new queen with check, and on move 28 Anand chose the wrong way to block it.' },
    { kind: 'p', text: 'Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    7: '4.f3. The Saemisch variation. White prepares e4 and plays for the centre and an attack.',
    19: '10.g4. The engine\'s first choice. White\'s pawns go forward against the black king.',
    24: '12...Nb3. The knight heads for c1, to take White\'s dark-squared bishop.',
    33: '17.Qxc1. Black has traded his knight for White\'s bishop. The position is about level.',
    35: '18.e5. The engine preferred 18.Qe3. The game stays balanced.',
    36: '18...Nc7. Here 18...g6 was more accurate. White now has a small edge.',
    37: '19.f4. White\'s pawns roll forward. The attack and the race on the other wing begin together.',
    44: '22...b3. Black\'s b-pawn starts its run. From now on every move counts.',
    47: '24.f6. The engine preferred 24.h4. After 24.f6 Black is, if anything, slightly better.',
    51: '26.Qh6. The white queen stands next to the black king, and White plans to bring the rook over to the h-file. Black must be faster.',
    54: '27...b1=Q+. The pawn becomes a queen, with check.',
    55: '28.Nf1, the losing move. With 28.Bf1 White would have kept the balance. Now the knight is pinned.',
    56: '28...Qe1. The new queen pins the knight to the king, and White\'s attack is over. Anand resigned, and Carlsen led 6 to 3.',
  },
  moments: [
    { ply: 19, name: 'Anand attacks' },
    { ply: 44, name: 'The b-pawn runs' },
    { ply: 54, name: 'A new queen' },
    { ply: 55, name: '28.Nf1' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: 'Peter Doggers, "Carlsen Close to World Title After Anand Blunders in Game 9", Chess.com, 21 November 2013', url: 'https://www.chess.com/news/view/carlsen-close-to-world-title-after-anand-blunders-in-game-9-9664' },
    { label: 'Albert Silver, "Chennai G9: Magnus .44 beats battling Anand", ChessBase, 21 November 2013', url: 'https://en.chessbase.com/post/chennai-g9-magnus-44-beats-battling-anand' },
  ],
};
