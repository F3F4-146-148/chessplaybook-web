import type { ToldGame } from '../../story/types';

/*
  Carlsen-Nepomniachtchi, Dubai 2021, game 6, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/dubai6.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 3768 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const CARLSEN_NEPOMNIACHTCHI_DUBAI_6: ToldGame = {
  slug: 'dubai-2021-game-6',
  title: '136 moves',
  occasion: 'Dubai 2021, game 6',
  white: 'Carlsen',
  black: 'Nepomniachtchi',
  result: '1-0',
  orientation: 'white',
  chapter: 'defending-2016-2021',
  game: { id: 57746, label: 'Carlsen - Nepomniachtchi, World Championship, Dubai 2021, game 6' },
  reviewed: '10 December 2026',
  pgn: `[Event "World Championship"]
[Site "Dubai"]
[Date "2021.12.03"]
[Round "6"]
[White "Carlsen, Magnus"]
[Black "Nepomniachtchi, Ian"]
[Result "1-0"]

1. d4 Nf6 2. Nf3 d5 3. g3 e6 4. Bg2 Be7 5. O-O O-O 6. b3 c5 7. dxc5 Bxc5 8. c4 dxc4 9. Qc2 Qe7 10. Nbd2 Nc6 11. Nxc4 b5 12. Nce5 Nb4 13. Qb2 Bb7 14. a3 Nc6 15. Nd3 Bb6 16. Bg5 Rfd8 17. Bxf6 gxf6 18. Rac1 Nd4 19. Nxd4 Bxd4 20. Qa2 Bxg2 21. Kxg2 Qb7+ 22. Kg1 Qe4 23. Qc2 a5 24. Rfd1 Kg7 25. Rd2 Rac8 26. Qxc8 Rxc8 27. Rxc8 Qd5 28. b4 a4 29. e3 Be5 30. h4 h5 31. Kh2 Bb2 32. Rc5 Qd6 33. Rd1 Bxa3 34. Rxb5 Qd7 35. Rc5 e5 36. Rc2 Qd5 37. Rdd2 Qb3 38. Ra2 e4 39. Nc5 Qxb4 40. Nxe4 Qb3 41. Rac2 Bf8 42. Nc5 Qb5 43. Nd3 a3 44. Nf4 Qa5 45. Ra2 Bb4 46. Rd3 Kh6 47. Rd1 Qa4 48. Rda1 Bd6 49. Kg1 Qb3 50. Ne2 Qd3 51. Nd4 Kh7 52. Kh2 Qe4 53. Rxa3 Qxh4+ 54. Kg1 Qe4 55. Ra4 Be5 56. Ne2 Qc2 57. R1a2 Qb3 58. Kg2 Qd5+ 59. f3 Qd1 60. f4 Bc7 61. Kf2 Bb6 62. Ra1 Qb3 63. Re4 Kg7 64. Re8 f5 65. Raa8 Qb4 66. Rac8 Ba5 67. Rc1 Bb6 68. Re5 Qb3 69. Re8 Qd5 70. Rcc8 Qh1 71. Rc1 Qd5 72. Rb1 Ba7 73. Re7 Bc5 74. Re5 Qd3 75. Rb7 Qc2 76. Rb5 Ba7 77. Ra5 Bb6 78. Rab5 Ba7 79. Rxf5 Qd3 80. Rxf7+ Kxf7 81. Rb7+ Kg6 82. Rxa7 Qd5 83. Ra6+ Kh7 84. Ra1 Kg6 85. Nd4 Qb7 86. Ra2 Qh1 87. Ra6+ Kf7 88. Nf3 Qb1 89. Rd6 Kg7 90. Rd5 Qa2+ 91. Rd2 Qb1 92. Re2 Qb6 93. Rc2 Qb1 94. Nd4 Qh1 95. Rc7+ Kf6 96. Rc6+ Kf7 97. Nf3 Qb1 98. Ng5+ Kg7 99. Ne6+ Kf7 100. Nd4 Qh1 101. Rc7+ Kf6 102. Nf3 Qb1 103. Rd7 Qb2+ 104. Rd2 Qb1 105. Ng1 Qb4 106. Rd1 Qb3 107. Rd6+ Kg7 108. Rd4 Qb2+ 109. Ne2 Qb1 110. e4 Qh1 111. Rd7+ Kg8 112. Rd4 Qh2+ 113. Ke3 h4 114. gxh4 Qh3+ 115. Kd2 Qxh4 116. Rd3 Kf8 117. Rf3 Qd8+ 118. Ke3 Qa5 119. Kf2 Qa7+ 120. Re3 Qd7 121. Ng3 Qd2+ 122. Kf3 Qd1+ 123. Re2 Qb3+ 124. Kg2 Qb7 125. Rd2 Qb3 126. Rd5 Ke7 127. Re5+ Kf7 128. Rf5+ Ke8 129. e5 Qa2+ 130. Kh3 Qe6 131. Kh4 Qh6+ 132. Nh5 Qh7 133. e6 Qg6 134. Rf7 Kd8 135. f5 Qg1 136. Ng7 1-0`,
  blocks: [
    { kind: 'p', text: 'Game 6 of the 2021 world championship began on 3 December in Dubai and ended after midnight. The first five games had been drawn.' },
    { kind: 'p', text: 'It was a game of three parts. First a calm opening in which Carlsen gave up his queen for two rooks. Then, before the time control at move 40, a scramble in which both players missed chances. And then the longest part: an ending of rook, knight and pawns against the queen, in which Carlsen kept pressing for almost a hundred moves while the position stayed close to level. Nepomniachtchi defended for hours, and near the end, after almost eight hours, he made the mistakes that cost him the game.' },
    { kind: 'p', text: 'At 136 moves it is the longest game ever played in a match for the world title. Step through it below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    5: '3.g3. A Catalan-type set-up: White\'s bishop will look down the long diagonal from g2.',
    17: '9.Qc2. White lets Black keep the pawn on c4 for a moment. He will win it back.',
    51: '26.Qxc8. Carlsen gives up his queen for two rooks. The engine sees the position as level.',
    62: '31...Bb2. The engine preferred 31...Ba1. White is now clearly better.',
    65: '33.Rd1. Short of time before move 40, Carlsen misses 33.Rcc2, which kept his advantage. Now Black is slightly better.',
    72: '36...Qd5. Here Nepomniachtchi missed 36...Bxb4, which would have left Black clearly better. The game swings back.',
    76: '38...e4. A mistake. 38...f5 kept the balance.',
    79: '40.Nxe4. On the last move before the time control Carlsen misses 40.Rdc2, which would have kept a clear edge. The game is level again.',
    159: '80.Rxf7+. Carlsen gives up a rook for the bishop and a pawn. Now he has a rook, a knight and pawns against the queen. The engine still calls the position close to level.',
    225: '113.Ke3. The white king walks forward. Carlsen keeps playing for a win.',
    260: '130...Qe6. A mistake after more than seven hours of play. 130...Qc2 kept the game close. Now White\'s pawns advance.',
    266: '133...Qg6, the decisive mistake. 133...Qb7 was more stubborn, though White was already much better. Now the e- and f-pawns cannot be stopped.',
    271: '136.Ng7. Nepomniachtchi resigned. Carlsen led the match, and he did not look back.',
  },
  moments: [
    { ply: 51, name: 'The queen for two rooks' },
    { ply: 72, name: 'A missed chance' },
    { ply: 159, name: 'Rook and knight against the queen' },
    { ply: 266, name: 'The last mistake' },
    { ply: 271, name: 'Move 136' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: 'Peter Doggers, "Carlsen Wins Game 6, Longest World Chess Championship Game Of All Time", Chess.com, December 2021', url: 'https://www.chess.com/news/view/fide-world-chess-championship-2021-game-6' },
    { label: '"World Championship Game 6: Carlsen wins marathon", ChessBase, 3 December 2021', url: 'https://en.chessbase.com/post/world-championship-2021-g6' },
  ],
};
