import type { ToldGame } from '../../story/types';

/*
  Carlsen-Ernst, Wijk aan Zee 2004, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/ernst.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 7596 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const CARLSEN_ERNST: ToldGame = {
  slug: 'wijk-aan-zee-2004-ernst',
  title: 'The knight on g6',
  occasion: 'Wijk aan Zee 2004, round 12',
  white: 'Carlsen',
  black: 'Ernst',
  result: '1-0',
  orientation: 'white',
  chapter: 'mozart-2004',
  game: { id: 53918, label: 'Carlsen - Ernst, Wijk aan Zee 2004' },
  reviewed: '10 December 2026',
  pgn: `[Event "Corus Chess Tournament, Group C"]
[Site "Wijk aan Zee"]
[Date "2004.01.24"]
[Round "12"]
[White "Carlsen, Magnus"]
[Black "Ernst, Sipke"]
[Result "1-0"]

1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6 6. h4 h6 7. Nf3 Nd7 8. h5 Bh7 9. Bd3 Bxd3 10. Qxd3 e6 11. Bf4 Ngf6 12. O-O-O Be7 13. Ne4 Qa5 14. Kb1 O-O 15. Nxf6+ Nxf6 16. Ne5 Rad8 17. Qe2 c5 18. Ng6 fxg6 19. Qxe6+ Kh8 20. hxg6 Ng8 21. Bxh6 gxh6 22. Rxh6+ Nxh6 23. Qxe7 Nf7 24. gxf7 Kg7 25. Rd3 Rd6 26. Rg3+ Rg6 27. Qe5+ Kxf7 28. Qf5+ Rf6 29. Qd7# 1-0`,
  blocks: [
    { kind: 'p', text: 'On 24 January 2004, in the twelfth round of the C group at Wijk aan Zee, the thirteen-year-old Carlsen had White against Sipke Ernst, the Dutch international master who was half a point behind him. A win would all but settle the tournament.' },
    { kind: 'p', text: 'Ernst chose the Caro-Kann, a solid defence, and Carlsen answered in the classical way: his h-pawn marched to h5, the kings castled on opposite sides, and the white pieces gathered against the black king. On move 18 he put his knight on g6, where a pawn could take it. Ernst took, and from then on every white piece joined the attack. Eleven moves later it was mate.' },
    { kind: 'p', text: 'Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    11: '6.h4. The h-pawn starts its march. It will reach h5 and fix the black pawn on h6, which later becomes a target.',
    23: '12.O-O-O. The kings go to opposite sides of the board. From here each side races to attack the other king, and White is already a little better.',
    33: '17.Qe2. The engine slightly prefers 17.a3, but White keeps a small edge either way.',
    34: '17...c5. Here Black\'s best was 17...Qb6. After 17...c5 the square g6 is no longer covered well enough, and White is close to a pawn better.',
    35: '18.Ng6. The engine\'s first choice. The knight offers itself on g6, and taking it opens the black king.',
    36: '18...fxg6, the decisive mistake. With 18...Rfe8 Black would have kept White\'s edge small. Now the pawn on e6 falls with check and the h-file opens.',
    37: '19.Qxe6+. The queen takes with check and comes close to the black king.',
    41: '21.Bxh6. A second sacrifice, again the engine\'s first choice. The bishop breaks the last pawn in front of the king.',
    43: '22.Rxh6+. And now the rook. White has given up a knight, a bishop and a rook, but the black king has no shelter left.',
    45: '23.Qxe7. The queen wins back the bishop on e7. White\'s attack goes on, and the engine judges the position as winning.',
    47: '24.gxf7. A white pawn stands on f7, close to the black king.',
    50: '25...Rd6. This loses at once. After 26.Rg3+ the black king is driven into the open. 25...Qa6 or 25...Qb6 would have held out longer, though White was winning anyway.',
    56: '28...Rf6. Mate follows. 28...Ke7 would only have delayed it.',
    57: '29.Qd7#. Checkmate. The thirteen-year-old had won the game the tournament remembered.',
  },
  moments: [
    { ply: 35, name: 'The knight on g6' },
    { ply: 36, name: 'Ernst takes' },
    { ply: 41, name: 'The bishop sacrifice' },
    { ply: 57, name: 'Mate' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: '"The Mozart of Chess", ChessBase, 27 January 2004', url: 'https://en.chessbase.com/post/the-mozart-of-che-' },
    { label: 'Sam Copeland, "Magnus Carlsen\'s Game Of The Century", Chess.com', url: 'https://www.chess.com/blog/SamCopeland/magnus-carlsens-game-of-the-century-top-10-of-the-2000s-carlsen-vs-ernst-2004' },
  ],
};
