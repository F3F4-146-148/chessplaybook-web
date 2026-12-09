import type { ToldGame } from '../../story/types';

/*
  D. Byrne - Fischer, New York (Rosenwald) 1956, "the Game of the Century", told move by move (#654). The notes are
  our own analysis: every judgment of a move was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08, the
  alternatives at 11...Na4 and 17...Be6 at depth 22 (MultiPV 4); no book's notes are reworded. The moves are the
  game's score from our collection (index 806 in his list).
*/
export const GAME_OF_THE_CENTURY: ToldGame = {
  slug: 'game-of-the-century-1956',
  title: 'The Game of the Century',
  occasion: 'New York 1956, Rosenwald tournament',
  white: 'Donald Byrne',
  black: 'Fischer',
  result: '0-1',
  orientation: 'black',
  chapter: 'brooklyn-1943-1956',
  game: { index: 806, label: 'Byrne - Fischer, New York 1956' },
  reviewed: '8 December 2026',
  pgn: `[Event "New York Rosenwald"]
[Site "New York"]
[Date "1956.10.17"]
[White "Byrne, Donald"]
[Black "Fischer, Robert James"]
[Result "0-1"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  blocks: [
    { kind: 'p', text: "The game was played on 17 October 1956, in the Rosenwald tournament in New York. Frank Brady, in the account ChessBase printed, places it at the Marshall Chess Club in Manhattan. Fischer was thirteen and had Black against Donald Byrne." },
    { kind: 'p', text: "For ten moves it was a quiet opening, the Grünfeld Defence, with White's queen out early on c5. Then Byrne made one move that was too slow, and Fischer punished it with two blows. First he put a knight where it could be taken, and won a pawn because taking it would have cost Byrne more. Then, six moves later, he left his queen to be taken." },
    { kind: 'p', text: "What follows is worth playing through slowly. After the queen goes, Fischer's knight and bishop give a long run of checks that picks up material on the way, and by the time it stops he has two bishops and two pawns for the queen, with a white rook about to fall. The rest is a hunt for the white king, which ends with mate in the bottom corner of the board." },
  ],
  notes: {
    1: 'Byrne opens with 1.Nf3 and 2.c4. Fischer sets up his pieces for the Grünfeld Defence, an opening that lets White build a big centre and then attacks it.',
    11: '6.Qb3. White brings the queen out early to press on d5. The engine prefers the quiet 6.Rc1, but the position stays about level.',
    19: '10.Qc5. The queen goes to c5 for the second time. White is a little better, but the queen has made three moves while the kingside pieces are still at home.',
    21: '11.Bg5? This is the mistake. White leaves the e4 pawn with too little support. The engine wanted 11.Be2, with an equal game, and after 11.Bg5 it rates Black more than two pawns better.',
    22: '11...Na4! The knight goes where White\'s knight can take it. If 12.Nxa4 Nxe4, the knight on e4 attacks White\'s queen on c5 and hits the bishop on g5 as well, and White loses more than he won.',
    23: '12.Qa3. Byrne does not take. The engine agrees that this is the best of White\'s choices.',
    26: '13...Nxe4. The knight takes the e4 pawn after all. Fischer is a pawn up, and White\'s king is still in the centre.',
    27: '14.Bxe7. Byrne wins the pawn back, but the engine prefers 14.Be3. The bishop on e7 is far from home, and Black\'s rooks will soon use the e-file.',
    28: '14...Qb6. Fischer offers the exchange on f8 to get his queen into play. The engine finds 14...Qd5 stronger, but Black stays clearly better.',
    32: '16...Rfe8+. The rook takes the open e-file with check. The white king has to step to f1 and can no longer castle.',
    34: '17...Be6!! The move that gave the game its name. Fischer leaves his queen on b6 to be taken by the bishop on c5. It is the engine\'s first choice too.',
    35: '18.Bxb6. Byrne takes the queen. This makes his loss certain. The engine\'s best try was 18.Qxc3, giving back material, though after it Black is still clearly better.',
    36: '18...Bxc4+. Now the checks begin. The bishop takes on c4 with check, and the white king can only move between g1 and f1.',
    40: '20...Nxd4+. Knight and bishop give check after check, and on the way the knight takes the pawn on d4.',
    44: '22...Nc3+. The knight lands on c3 with check, attacking the rook on d1. The checks have done their work.',
    46: '23...axb6. Only now does Fischer take back the bishop that took his queen. He has two bishops and two pawns for the queen, and White\'s rook on d1 is still under attack.',
    50: '25...Nxd1. The knight takes the rook. Black now has a rook, two bishops and an extra pawn for the queen.',
    52: '26...Rxa2. The rook takes the a-pawn and joins the attack from the second rank.',
    56: '28...Rxe1. White tried to use his last rook, and Fischer takes it. The engine now rates Black ten pawns ahead.',
    70: '35...Bc5+. The last stage begins. Black\'s bishops, knight and rook drive the white king across the back rank.',
    82: '41...Rc2#. The rook gives mate on c2. The white king is surrounded by Fischer\'s pieces, while the white queen on b8 looks on.',
  },
  moments: [
    { ply: 21, name: '11.Bg5?' },
    { ply: 22, name: '11...Na4!' },
    { ply: 26, name: '13...Nxe4' },
    { ply: 34, name: '17...Be6!!' },
    { ply: 35, name: 'The queen is taken' },
    { ply: 36, name: 'The checks' },
    { ply: 50, name: '25...Nxd1' },
    { ply: 82, name: 'Mate' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: the score of the game' },
    { label: 'Our analysis with Stockfish 15.1 (depth 24, three best moves at every move of the game), 8 December 2026' },
    { label: 'Frederic Friedel, "The game that shook the world", ChessBase, 2006', url: 'https://en.chessbase.com/post/the-game-that-shook-the-world' },
    { label: 'Frank Brady on the game, excerpt printed by ChessBase', url: 'https://en.chessbase.com/post/newsdetail.asp?newsid=7260' },
  ],
};
