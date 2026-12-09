import type { ToldGame } from '../../story/types';

/*
  Fischer - Tal, Bled 1961, round 2, told move by move (#654). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08 (docs/Features Development/champion-facts/
  fischer-1961-tal-sf15.json); no book's notes are reworded. The moves are the game's score from our collection (index
  522 in his list). That it was his first win over Tal and Tal's only loss at Bled is in the fact log (facts 18, 36);
  Kashdan's description of the game is attributed by name.
*/
export const FISCHER_TAL: ToldGame = {
  slug: 'fischer-tal-1961',
  title: 'The first win over Tal',
  occasion: 'Bled 1961, round 2',
  white: 'Fischer',
  black: 'Mikhail Tal',
  result: '1-0',
  orientation: 'white',
  chapter: 'candidates-1959-1962',
  game: { index: 522, label: 'Fischer - Tal, Bled 1961' },
  reviewed: '8 December 2026',
  pgn: `[Event "Bled"]
[Site "Bled"]
[Date "1961.??.??"]
[Round "2"]
[White "Fischer, Robert James"]
[Black "Tal, Mihail"]
[Result "1-0"]

1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 e6 5. Nc3 Qc7 6. g3 Nf6 7. Ndb5 Qb8 8. Bf4 Ne5 9. Be2 Bc5 10. Bxe5 Qxe5 11. f4 Qb8 12. e5 a6 13. exf6 axb5 14. fxg7 Rg8 15. Ne4 Be7 16. Qd4 Ra4 17. Nf6+ Bxf6 18. Qxf6 Qc7 19. O-O-O Rxa2 20. Kb1 Ra6 21. Bxb5 Rb6 22. Bd3 e5 23. fxe5 Rxf6 24. exf6 Qc5 25. Bxh7 Qg5 26. Bxg8 Qxf6 27. Rhf1 Qxg7 28. Bxf7+ Kd8 29. Be6 Qh6 30. Bxd7 Bxd7 31. Rf7 Qxh2 32. Rdxd7+ Ke8 33. Rde7+ Kd8 34. Rd7+ Kc8 35. Rc7+ Kd8 36. Rfd7+ Ke8 37. Rd1 b5 38. Rb7 Qh5 39. g4 Qh3 40. g5 Qf3 41. Re1+ Kf8 42. Rxb5 Kg7 43. Rb6 Qg3 44. Rd1 Qc7 45. Rdd6 Qc8 46. b3 Kh7 47. Ra6 1-0`,
  blocks: [
    { kind: 'p', text: "Two years earlier, at the Candidates tournament of 1959, Tal had beaten Fischer in all four of their games. They met again in the second round at Bled in 1961, and this time Fischer had White." },
    { kind: 'p', text: "Tal played a Sicilian and soon chose a sharp line in which both sides lose a knight. What Fischer kept from it was a pawn on g7, deep in Tal's position, which tied down a black rook for the rest of the game. Isaac Kashdan, reporting the game for the Los Angeles Times, wrote that Fischer gave up his queen to win that pawn." },
    { kind: 'p', text: "Watch the moment Tal wins the queen for a rook. It looks like a turn in his favour, but Fischer's bishop then takes two black pieces on h7 and g8, and his two rooks on the seventh rank do the rest. It was Fischer's first win over Tal, and the only game Tal lost at Bled." },
  ],
  notes: {
    2: '1...c5. Tal answers with the Sicilian Defence.',
    10: '5...Qc7. The queen goes to c7, where it watches the e5 square. Black keeps his other pieces flexible.',
    11: '6.g3. Stockfish slightly prefers 6.Be3, but the difference is small.',
    13: '7.Ndb5. The knight attacks the queen on c7 and eyes the d6 square.',
    15: '8.Bf4. The bishop attacks the queen again, along the diagonal to b8.',
    16: '8...Ne5? Tal blocks the diagonal with his knight. 8...e5, blocking it with a pawn, kept the game close to level. After the knight move Stockfish already gives White a clear advantage.',
    18: '9...Bc5? Tal invites the sharp line that follows. 9...Ng8 was more stubborn.',
    21: '11.f4. The pawn hits the queen and drives it back.',
    23: '12.e5. Now the pawn attacks the knight on f6.',
    24: '12...a6. Tal does not move his knight. He attacks White\'s knight on b5 instead, and both knights fall.',
    26: '13...axb5. Each side has taken a knight, and the material is level.',
    27: '14.fxg7. The pawn takes again and stands on g7, one step from becoming a queen. Stockfish prefers 14.Ne4, but this pawn will stay in Black\'s position until the end.',
    28: '14...Rg8. The rook has to stop the pawn, and it is stuck on g8.',
    32: '16...Ra4. The rook comes out along the fourth rank and attacks White\'s queen.',
    33: '17.Nf6+. The knight checks. After the exchange White\'s queen lands on f6, next to the black king.',
    37: '19.O-O-O. Fischer castles queenside, where Tal\'s rook is waiting.',
    38: '19...Rxa2. Tal takes a pawn next to the white king.',
    40: '20...Ra6? The rook goes back to defend. Stockfish prefers 20...Qa5, which kept up the pressure, and after the retreat White\'s advantage grows to more than five pawns.',
    41: '21.Bxb5. The bishop takes the pawn on b5.',
    44: '22...e5. Tal opens the sixth rank, and now his rook on b6 attacks the queen on f6.',
    45: '23.fxe5. Fischer lets the queen go.',
    47: '24.exf6. Tal has won the queen for a rook. Now look at the rook on g8 and the pawn on h7.',
    49: '25.Bxh7. The bishop takes the pawn and attacks the rook on g8.',
    51: '26.Bxg8. The bishop takes the rook. Fischer now has two rooks and a bishop against a queen and a bishop.',
    61: '31.Rf7. Both rooks attack the bishop on d7.',
    63: '32.Rdxd7+. The bishop falls, and both white rooks stand on the seventh rank. It is two rooks against a queen.',
    73: '37.Rd1. After a run of checks Fischer brings a rook back to the first rank, where it guards his own king against the queen.',
    77: '39.g4. The g-pawn starts to run. With two rooks behind it, the queen alone cannot stop it.',
    83: '42.Rxb5. Tal\'s last pawn falls.',
    93: '47.Ra6. Tal resigned. He has a queen against two rooks and three pawns, and the g-pawn is on its way.',
  },
  moments: [
    { ply: 16, name: '8...Ne5?' },
    { ply: 24, name: '12...a6' },
    { ply: 27, name: '14.fxg7' },
    { ply: 32, name: '16...Ra4' },
    { ply: 44, name: '22...e5' },
    { ply: 51, name: '26.Bxg8' },
    { ply: 63, name: '32.Rdxd7+' },
    { ply: 93, name: '47.Ra6' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Fischer - Tal, Bled 1961 (the moves)' },
    { label: 'Our own analysis with Stockfish 15.1, depth 24, 8 December 2026' },
    { label: 'Isaac Kashdan, Los Angeles Times, 24 September 1961, and The New York Times, 5 October 1961, via the Gift of Chess archive' },
  ],
};
