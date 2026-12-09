import type { ToldGame } from '../../story/types';

/*
  Fischer - Larsen, Portoroz Interzonal 1958, round 8, told move by move (#654). The notes are our own analysis: every
  judgment of a move was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08, the positions after 15.Bxd5,
  22.Rxh5, 23.g6, 28.Bg5 and 31.Qd6+ again at depth 26; no book's notes are reworded. The moves are the game's score
  from our collection (index 685 in his list). Lombardy's "25 moves" (Chess Review) does not match the score, which has
  31, so no move count is quoted from him.
*/
export const FISCHER_LARSEN: ToldGame = {
  slug: 'fischer-larsen-1958',
  title: 'The attack on the Dragon',
  occasion: 'Portorož Interzonal 1958, round 8',
  white: 'Fischer',
  black: 'Bent Larsen',
  result: '1-0',
  orientation: 'white',
  chapter: 'grandmaster-1957-1958',
  game: { index: 685, label: 'Fischer - Larsen, Portorož 1958' },
  reviewed: '8 December 2026',
  pgn: `[Event "Portoroz Interzonal"]
[Site "Portoroz"]
[Date "1958.??.??"]
[Round "8"]
[White "Fischer, Robert James"]
[Black "Larsen, Bent"]
[Result "1-0"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2 Nc6 9. Bc4 Nxd4 10. Bxd4 Be6 11. Bb3 Qa5 12. O-O-O b5 13. Kb1 b4 14. Nd5 Bxd5 15. Bxd5 Rac8 16. Bb3 Rc7 17. h4 Qb5 18. h5 Rfc8 19. hxg6 hxg6 20. g4 a5 21. g5 Nh5 22. Rxh5 gxh5 23. g6 e5 24. gxf7+ Kf8 25. Be3 d5 26. exd5 Rxf7 27. d6 Rf6 28. Bg5 Qb7 29. Bxf6 Bxf6 30. d7 Rd8 31. Qd6+ 1-0`,
  blocks: [
    { kind: 'p', text: "The game was played in the eighth round of the Portorož Interzonal in August 1958. Fischer was fifteen and had White against the Danish player Bent Larsen." },
    { kind: 'p', text: "Larsen chose the Dragon, a sharp form of the Sicilian Defence in which Black's bishop goes to g7 and aims down the long diagonal at White's queenside. Fischer answered with a direct plan. He castled on the queenside and threw his h-pawn and g-pawn at the black king. With the kings on opposite sides, the game became a race." },
    { kind: 'p', text: "Fischer won the race because of one move, a rook given up on h5 to open the h-file. Larsen took it, and from then on every white move came with a threat. Play through it and watch how few moves Black's queenside attack actually gets." },
  ],
  notes: {
    2: '1...c5. Larsen answers with the Sicilian Defence.',
    10: '5...g6. The Dragon. Black\'s bishop will go to g7, from where it aims across the whole board at White\'s queenside.',
    13: '7.f3. White sets up the plan with Be3, f3, Qd2 and castling queenside. The pawn on f3 keeps Black\'s knight off g4 and supports a pawn storm on the kingside.',
    17: '9.Bc4. The bishop aims at the black king through f7 and keeps watch on d5.',
    23: '12.O-O-O. The kings are now on opposite sides. White will attack on the kingside, Black on the queenside, and the faster attack usually wins.',
    24: '12...b5. Larsen starts his own attack at once, using his queenside pawns.',
    27: '14.Nd5. Fischer puts his knight in the centre to trade it for the light-squared bishop. The engine slightly prefers 14.Bxe6, but the position stays about level.',
    30: '15...Rac8? Larsen\'s first real mistake. 15...Nxd5 was the way to equality: after 16.Bxg7 Black has 16...Nc3+, and the trades leave the game level. After 15...Rac8 the engine gives White close to a pawn\'s advantage.',
    33: '17.h4. The attack begins. The h-pawn marches to open the h-file against the black king.',
    38: '19...hxg6. The h-file is open, and White\'s rook on h1 already looks straight at the black king.',
    39: '20.g4. Now the g-pawn joins in, to drive away the knight on f6 that guards h7 and h5. The engine likes 20.Rh6 a little more, but both keep White clearly better.',
    42: '21...Nh5. Attacked by the pawn, the knight goes to h5, where it blocks the open h-file.',
    43: '22.Rxh5! Fischer takes the knight with his rook. If Black takes back, White is down the exchange, but the h-file is gone and the g-pawn can run to g6.',
    44: '22...gxh5? Taking the rook is the decisive mistake. 22...Bxd4 23.Qxd4 first, and only then 23...gxh5, kept White to about a pawn\'s edge. Now the engine rates White more than two and a half pawns better.',
    45: '23.g6. The pawn reaches g6 and hits f7, opening the last lines around the black king.',
    46: '23...e5. Larsen attacks the bishop on d4, but White first takes on f7 with check. 23...Bxd4 was the better defence.',
    47: '24.gxf7+. The pawn takes on f7 with check, and the black king has to go to f8.',
    49: '25.Be3. The attacked bishop steps back, and from e3 it heads for g5 and h6, towards the black king.',
    50: '25...d5. Larsen tries to open lines in the centre for his own pieces, but it comes too late.',
    53: '27.d6. The pawn that took on d5 keeps running, and it heads for d8.',
    55: '28.Bg5. The bishop attacks the rook on f6, which is the only black piece holding the position together.',
    56: '28...Qb7? After this the engine finds a forced mate. 28...a4 lasts longer, but even then White wins easily.',
    58: '29...Bxf6. The pieces are level again, White is a pawn ahead, and the d-pawn is two steps from a new queen.',
    59: '30.d7. The pawn reaches d7. It attacks the rook on c8 and threatens to become a queen on d8.',
    61: '31.Qd6+. Larsen resigned. After 31...Be7 32.Qh6 is mate, and 31...Kg7 only puts off mate for a few moves.',
  },
  moments: [
    { ply: 23, name: '12.O-O-O' },
    { ply: 30, name: '15...Rac8?' },
    { ply: 33, name: '17.h4' },
    { ply: 43, name: '22.Rxh5!' },
    { ply: 44, name: '22...gxh5?' },
    { ply: 45, name: '23.g6' },
    { ply: 56, name: '28...Qb7?' },
    { ply: 61, name: '31.Qd6+' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Fischer - Larsen, Portoroz 1958 (the moves)' },
    { label: 'Our own analysis with Stockfish 15.1, depth 24 to 26, 8 December 2026' },
    { label: '"When Tal met Fischer", Chess.com blog, 2022 (Lombardy\'s report in Chess Review, October 1958)', url: 'https://www.chess.com/blog/introuble2/when-tal-met-fischer-candidate-cycle-1958-1959-in-yugoslavia' },
  ],
};
