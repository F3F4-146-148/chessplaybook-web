import type { ToldGame } from '../../story/types';

/*
  Fischer - Petrosian, Candidates final, Buenos Aires 1971, game 7, told move by move (#654). The notes are our own
  analysis: every judgment of a move was checked with SF 15.1 at depth 24 (MultiPV 3) on 2026-12-08, the final
  position and the position after 33...Nxb4 again at depth 28 (docs/Features Development/champion-facts/
  fischer-1971-petrosian-sf15.json); no book's notes are reworded. Stockfish prefers 22.a4 to 22.Nxd7+, and the note
  says so; Karsten Mueller's question is attributed (fact log 1968-1971, fact 44). Which game turned the match is
  disputed (fact 43), so Cantwell's view is attributed.
*/
export const FISCHER_PETROSIAN: ToldGame = {
  slug: 'fischer-petrosian-1971',
  title: 'The knight for the bishop',
  occasion: 'Candidates final, Buenos Aires 1971, game 7',
  white: 'Fischer',
  black: 'Tigran Petrosian',
  result: '1-0',
  orientation: 'white',
  chapter: 'twenty-1968-1971',
  game: { id: 25712, label: 'Fischer - Petrosian, Buenos Aires 1971, game 7' },
  reviewed: '8 December 2026',
  pgn: `[Event "Candidates final"]
[Site "Buenos Aires"]
[Date "1971.??.??"]
[Round "7"]
[White "Fischer, Robert James"]
[Black "Petrosian, Tigran V"]
[Result "1-0"]

1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 a6 5. Bd3 Nc6 6. Nxc6 bxc6 7. O-O d5 8. c4 Nf6 9. cxd5 cxd5 10. exd5 exd5 11. Nc3 Be7 12. Qa4+ Qd7 13. Re1 Qxa4 14. Nxa4 Be6 15. Be3 O-O 16. Bc5 Rfe8 17. Bxe7 Rxe7 18. b4 Kf8 19. Nc5 Bc8 20. f3 Rea7 21. Re5 Bd7 22. Nxd7+ Rxd7 23. Rc1 Rd6 24. Rc7 Nd7 25. Re2 g6 26. Kf2 h5 27. f4 h4 28. Kf3 f5 29. Ke3 d4+ 30. Kd2 Nb6 31. Ree7 Nd5 32. Rf7+ Ke8 33. Rb7 Nxb4 34. Bc4 1-0`,
  blocks: [
    { kind: 'p', text: "Before the final Petrosian had lost only two of his previous forty-two games. After six games of the match Fischer led by 3.5 points to 2.5, and in the seventh he had White." },
    { kind: 'p', text: "There is no attack in this game and no sacrifice. Fischer exchanges queens early, puts a knight on a square no black pawn can ever reach, and then, on move 22, gives that knight up for Petrosian's bishop. Karsten Müller calls it one of the most amazing moves of Fischer's career. What it left was a bishop against a knight with play on both sides of the board, and two white rooks that soon reached the seventh rank." },
    { kind: 'p', text: "Robert Cantwell, who covered the match for Sports Illustrated, called this game the turning point. Petrosian did not win another game, and Fischer won the next two." },
  ],
  notes: {
    2: '1...c5. Petrosian plays the Sicilian Defence.',
    8: '4...a6. Black keeps his options open and stops a white knight or bishop from coming to b5.',
    11: '6.Nxc6. Fischer exchanges knights, and Black takes back towards the centre.',
    14: '7...d5. Petrosian strikes in the centre.',
    15: '8.c4. Fischer hits the centre straight back.',
    20: '10...exd5. Black is left with an isolated pawn on d5, with no pawn beside it to defend it.',
    23: '12.Qa4+. Fischer offers to exchange queens. In the ending that follows, the isolated pawn and the weak squares around it will be targets.',
    27: '14.Nxa4. The queens are gone.',
    31: '16.Bc5. Fischer offers to exchange the dark-squared bishops.',
    35: '18.b4. The pawn keeps hold of the c5 square.',
    37: '19.Nc5. The knight lands on c5, where no black pawn can ever attack it.',
    40: '20...Rea7. Both black rooks now guard the a-pawn. Stockfish prefers 20...Nd7, bringing the knight towards White\'s strong knight.',
    41: '21.Re5. The rook comes up next to the pawn on d5.',
    42: '21...Bd7? Petrosian offers his bishop for the strong knight. Stockfish prefers 21...Re7.',
    43: '22.Nxd7+! Fischer gives up his strong knight for the bishop. Stockfish slightly prefers 22.a4, but this leaves bishop against knight, with the white rooks ready to invade.',
    45: '23.Rc1. The other rook takes the open c-file.',
    47: '24.Rc7. A white rook reaches the seventh rank.',
    53: '27.f4. The pawn takes the e5 square away from the black knight. Stockfish prefers 27.h4.',
    56: '28...f5? Stockfish prefers 28...d4, which kept White\'s advantage small.',
    57: '29.Ke3. The king walks towards the centre.',
    60: '30...Nb6? From here White\'s advantage grows quickly. Stockfish prefers 30...a5.',
    61: '31.Ree7. Both white rooks stand on the seventh rank.',
    62: '31...Nd5? 31...a5 was more stubborn.',
    64: '32...Ke8. The rooks have driven the king to the back rank.',
    66: '33...Nxb4? Petrosian takes a pawn, and now White has a forced mate. 33...Rb8 held out longer.',
    67: '34.Bc4. Petrosian resigned. Stockfish shows that 34.Rh7 would have mated by force, but after 34.Bc4 Black loses at least a rook.',
  },
  moments: [
    { ply: 23, name: '12.Qa4+' },
    { ply: 37, name: '19.Nc5' },
    { ply: 42, name: '21...Bd7?' },
    { ply: 43, name: '22.Nxd7+!' },
    { ply: 47, name: '24.Rc7' },
    { ply: 61, name: '31.Ree7' },
    { ply: 66, name: '33...Nxb4?' },
    { ply: 67, name: '34.Bc4' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Fischer - Petrosian, Buenos Aires 1971, game 7 (the moves)' },
    { label: 'Our own analysis with Stockfish 15.1, depth 24 to 28, 8 December 2026' },
    { label: 'Karsten Müller, "Historical riddle: Was Fischer\'s 22.Nxd7 winning?", ChessBase, 2020', url: 'https://en.chessbase.com/newsroom/post/historical-riddle-fischer-petrosian-game-7-1971' },
    { label: 'Robert Cantwell, "Bobby clears the board for the title", Sports Illustrated, 8 November 1971 (reposted on Chess.com)', url: 'https://www.chess.com/article/view/bobby-clears-the-board-for-the-title' },
  ],
};
