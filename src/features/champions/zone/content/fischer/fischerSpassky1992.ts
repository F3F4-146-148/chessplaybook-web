import type { ToldGame } from '../../story/types';

/*
  Fischer - Spassky, Sveti Stefan 1992, game 1, told move by move (#654). The notes are our own analysis: every judgment
  of a move was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08 (docs/Features Development/champion-facts/
  fischer-1992-spassky-sf15.json); no book's notes are reworded. The game's length is disputed (49 or 50 moves, fact log
  1972-1992, fact 32), so no move count is given. Silman's judgement and the unnamed grandmaster in Maclean's are
  attributed. Fischer's 2785 in the collection is not printed (fact 46).
*/
export const FISCHER_SPASSKY_1992: ToldGame = {
  slug: 'fischer-spassky-1992',
  title: 'Twenty years later',
  occasion: 'Sveti Stefan 1992, game 1',
  white: 'Fischer',
  black: 'Boris Spassky',
  result: '1-0',
  orientation: 'white',
  chapter: 'never-defended-1972-1992',
  game: { id: 25765, label: 'Fischer - Spassky, Sveti Stefan 1992, game 1' },
  reviewed: '9 December 2026',
  pgn: `[Event "Fischer - Spassky match"]
[Site "Sveti Stefan"]
[Date "1992.09.02"]
[Round "1"]
[White "Fischer, Robert James"]
[Black "Spassky, Boris V"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Nb8 10. d4 Nbd7 11. Nbd2 Bb7 12. Bc2 Re8 13. Nf1 Bf8 14. Ng3 g6 15. Bg5 h6 16. Bd2 Bg7 17. a4 c5 18. d5 c4 19. b4 Nh7 20. Be3 h5 21. Qd2 Rf8 22. Ra3 Ndf6 23. Rea1 Qd7 24. R1a2 Rfc8 25. Qc1 Bf8 26. Qa1 Qe8 27. Nf1 Be7 28. N1d2 Kg7 29. Nb1 Nxe4 30. Bxe4 f5 31. Bc2 Bxd5 32. axb5 axb5 33. Ra7 Kf6 34. Nbd2 Rxa7 35. Rxa7 Ra8 36. g4 hxg4 37. hxg4 Rxa7 38. Qxa7 f4 39. Bxf4 exf4 40. Nh4 Bf7 41. Qd4+ Ke6 42. Nf5 Bf8 43. Qxf4 Kd7 44. Nd4 Qe1+ 45. Kg2 Bd5+ 46. Be4 Bxe4+ 47. Nxe4 Be7 48. Nxb5 Nf8 49. Nbxd6 Ne6 50. Qe5
1-0`,
  blocks: [
    { kind: 'p', text: "On 2 September 1992 Fischer sat down to his first tournament or match game since Reykjavik. His opponent was the same man, Boris Spassky, now fifty-five, and Fischer was forty-nine." },
    { kind: 'p', text: "Spassky chose the Breyer Variation of the Ruy Lopez. An unnamed grandmaster told Maclean's that it was a line Spassky had played as champion, so Fischer had had twenty years to prepare for it. Fischer closed the centre and pressed on the queenside. Spassky gave a knight for two pawns to break out, and for a while the game was open." },
    { kind: 'p', text: "Then Fischer gave a piece back to open the black king, and Spassky, under pressure, went wrong on move 44. Jeremy Silman later called the game brilliant. Spassky won games 4 and 5, but Fischer won the match." },
  ],
  notes: {
    1: "1.e4. Fischer's first move in a tournament or match game for twenty years.",
    5: "3.Bb5. The Ruy Lopez.",
    18: "9...Nb8. The Breyer Variation. The knight goes back home, to come round to d7 and support the e5-pawn.",
    35: "18.d5. Fischer closes the centre, and the fight moves to the queenside.",
    57: "29.Nb1. The knight goes back to its first square, to come again by d2. Stockfish counts White more than a pawn better.",
    58: "29...Nxe4. Spassky gives a knight for two pawns to free his position. Stockfish rates it close to his best try.",
    62: "31...Bxd5. The second pawn falls. Black has two pawns for the knight, and White is still better.",
    65: "33.Ra7. A white rook reaches the seventh rank.",
    71: "36.g4. Fischer opens the h-file and the lines around the black king.",
    76: "38...f4? Stockfish prefers 38...Qa8. Now White can give back a piece to reach the black king.",
    77: "39.Bxf4. Fischer returns the bishop to open the position. Stockfish prefers 39.Bb6, but White stays better.",
    80: "40...Bf7? 40...Nf8 was more stubborn. Stockfish now counts White three pawns better.",
    83: "42.Nf5. The knight jumps in next to the black king. Stockfish prefers 42.Ne4.",
    85: "43.Qxf4. White wins back the pawn. Stockfish prefers 43.Be4.",
    88: "44...Qe1+? The decisive mistake. Stockfish prefers 44...Bg7, and after the check White's lead grows from a pawn and a third to three and a half.",
    90: "45...Bd5+? Stockfish prefers 45...Qe7. The exchange of bishops only helps the white knights.",
    95: "48.Nxb5. The b-pawn falls, and the d6-pawn is next.",
    98: "49...Ne6? The last mistake. After it Stockfish counts White more than eleven pawns ahead.",
    99: "50.Qe5. Spassky resigned.",
  },
  moments: [
    { ply: 18, name: '9...Nb8' },
    { ply: 35, name: '18.d5' },
    { ply: 58, name: '29...Nxe4' },
    { ply: 71, name: '36.g4' },
    { ply: 77, name: '39.Bxf4' },
    { ply: 88, name: '44...Qe1+?' },
    { ply: 99, name: '50.Qe5' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Fischer - Spassky, 1992, game 1 (the moves)' },
    { label: 'Our own analysis with Stockfish 15.1, depth 24, 8 December 2026' },
    { label: "Nora Underwood, Maclean's, 14 September 1992 (reposted on Chess.com)", url: 'https://www.chess.com/article/view/all-the-right-moves' },
    { label: 'Jeremy Silman, "Fischer - Spassky 1992", Chess.com', url: 'https://www.chess.com/article/view/fischer---spassky-1992' },
    { label: 'OlimpBase, "Friendly match: Sveti Stefan, Belgrade 1992"', url: 'https://www.olimpbase.org/ind-matches/m-fiscspas92.html' },
  ],
};
