import type { ToldGame } from '../../story/types';

/*
  R. Byrne - Fischer, US Championship 1963-64, round 3, told move by move (#654). The notes are our own analysis: every
  judgment of a move was checked with SF 15.1 at depth 26 (MultiPV 3) on 2026-12-08, the positions after 14...Nd3,
  15.Qc2 and 21...Qd7 again at depth 30 (docs/Features Development/champion-facts/fischer-1963-byrne-sf15.json); no
  book's notes are reworded. The opening is not named: the sources disagree (fact log 1963-1967, fact 21). The date and
  the press-room story are facts 21 and 23; the story is attributed.
*/
export const BYRNE_FISCHER: ToldGame = {
  slug: 'byrne-fischer-1963',
  title: 'Two knights for the king',
  occasion: 'US Championship 1963-64, round 3',
  white: 'Robert Byrne',
  black: 'Fischer',
  result: '0-1',
  orientation: 'black',
  chapter: 'away-1963-1967',
  game: { index: 398, label: 'R. Byrne - Fischer, New York 1963' },
  reviewed: '8 December 2026',
  pgn: `[Event "USA-ch"]
[Site "New York"]
[Date "1963.12.18"]
[Round "3"]
[White "Byrne, Robert E"]
[Black "Fischer, Robert James"]
[Result "0-1"]

1. d4 Nf6 2. c4 g6 3. g3 c6 4. Bg2 d5 5. cxd5 cxd5 6. Nc3 Bg7 7. e3 O-O 8. Nge2 Nc6 9. O-O b6 10. b3 Ba6 11. Ba3 Re8 12. Qd2 e5 13. dxe5 Nxe5 14. Rfd1 Nd3 15. Qc2 Nxf2 16. Kxf2 Ng4+ 17. Kg1 Nxe3 18. Qd2 Nxg2 19. Kxg2 d4 20. Nxd4 Bb7+ 21. Kf1 Qd7 0-1`,
  blocks: [
    { kind: 'p', text: "The game was played on 18 December 1963, in the third round of the US Championship that Fischer won with eleven wins out of eleven. Robert Byrne had White." },
    { kind: 'p', text: "For fourteen moves it is a quiet game with a symmetrical pawn structure. Then Byrne attacks a black knight with his queen, and Fischer answers by giving up that knight, and then the other one, next to the white king. After twenty-one moves Byrne resigned. According to a story passed on by Robert Wade, the grandmasters commenting on the game for the audience in another room still thought White was winning." },
    { kind: 'p', text: "Watch how little time it takes. Between the first knight sacrifice and the resignation there are only seven moves, and every one of them comes with a threat." },
  ],
  notes: {
    2: '1...Nf6. Fischer answers 1.d4 with his knight.',
    4: '2...g6. The bishop will go to g7.',
    6: '3...c6. Fischer prepares ...d5, so that after an exchange on d5 he can take back with the c-pawn.',
    10: '5...cxd5. The pawns are symmetrical, and the position looks quiet.',
    20: '10...Ba6. The bishop aims down the diagonal at the knight on e2 and the rook on f1.',
    21: '11.Ba3. Byrne does the same, and his bishop aims at the rook on f8.',
    24: '12...e5. Fischer breaks in the centre.',
    26: '13...Nxe5. Black is left with an isolated pawn on d5, but his pieces are very active.',
    28: '14...Nd3. The knight goes deep into White\'s position. From d3 it eyes the pawn on f2.',
    29: '15.Qc2? The queen attacks the knight. This is the decisive mistake. With 15.Nf4 White would have been only a little worse.',
    30: '15...Nxf2! The only good move. Any retreat of the knight leaves Black worse, so Fischer gives it up next to the king.',
    31: '16.Kxf2. Byrne takes the knight.',
    32: '16...Ng4+. The other knight comes in with check.',
    34: '17...Nxe3. The knight takes a pawn and attacks the queen on c2, the rook on d1 and the bishop on g2.',
    35: '18.Qd2. The queen escapes and keeps guarding the rook on d1.',
    36: '18...Nxg2! The second knight goes too. Stockfish slightly prefers 18...d4 first, but it leads to the same kind of position.',
    37: '19.Kxg2. Fischer has given two knights for a bishop and two pawns, and the white king has lost its cover.',
    38: '19...d4! The pawn leaves d5. Now a black bishop can check along the long light diagonal, and the pawn attacks the knight on c3.',
    39: '20.Nxd4. Byrne takes the pawn.',
    40: '20...Bb7+. Check, along the diagonal the pawn has just cleared.',
    41: '21.Kf1. Stockfish slightly prefers 21.Kf2, but White is lost either way.',
    42: '21...Qd7. Byrne resigned. The queen is on its way to h3, and the white king has no safe square. Stockfish gives Black an advantage of more than five pawns.',
  },
  moments: [
    { ply: 24, name: '12...e5' },
    { ply: 28, name: '14...Nd3' },
    { ply: 29, name: '15.Qc2?' },
    { ply: 30, name: '15...Nxf2!' },
    { ply: 34, name: '17...Nxe3' },
    { ply: 36, name: '18...Nxg2!' },
    { ply: 38, name: '19...d4!' },
    { ply: 42, name: '21...Qd7' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: R. Byrne - Fischer, US Championship 1963-64 (the moves)' },
    { label: 'Our own analysis with Stockfish 15.1, depth 26 to 30, 8 December 2026' },
    { label: 'Tartajubow blog, "Historic and shocking Fischer game" (citing Robert Wade and Robert Byrne)', url: 'https://tartajubow.blogspot.com/2026/04/historic-and-shocking-fischer-game.html' },
    { label: 'André Schulz, ChessBase, 2018', url: 'https://en.chessbase.com/newsroom/post/famous-robert-byrne-bobby-fischer-game' },
  ],
};
