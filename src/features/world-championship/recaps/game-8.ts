/**
 * Game 8's recap, from the owner's verdict after the game (2026-12-03: Gukesh's opening choice was unfortunate or
 * uninspired; by moves 10-13 White could not hope for the tiniest advantage and had no way to complicate things, a
 * dead draw at best, a wasted White game and a chance thrown away; Sindarov could have played for more at one point
 * but had no reason to; later the same evening, his opinion: the game looked almost like a psychological resignation,
 * and it is hard to believe Gukesh recovers, not from the score but from the low point he is in; worded as our
 * impression; then: past the midpoint Gukesh has not shown with White the means to put any pressure on Sindarov,
 * with Black the task is not to lose, which will not level the match, baffling from the world champion), every
 * chess and clock claim checked:
 *   - Gukesh's games by colour (games/game-1..8.pgn): White 2, 4, 8 drawn, 6 lost; Black 1, 3, 7 drawn, 5 lost
 *     (1½ of 4 with each colour). SF 15.1 depth 18 after every move, Gukesh's best evaluation in his White games:
 *     game 2 +0.33 (after 13...Be8), game 4 +0.52 (after 2...Nf6), game 6 +0.46 (after 2...g6), game 8 +0.37
 *     (after 7...g6). In his drawn Black games never worse than -0.67 (game 3).
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-8.pgn, saved with clocks only), recap_game.py
 *     clocks 8. 5...Bxf3 6:11 (Sindarov 1:46:55 left). 8.Na3 11:50, 10.d4 9:34, 13.cxd5 22:01 (Gukesh 1:03:24 left),
 *     together 43:25. 14.O-O-O 7:06 (56:18 left); after 14...Rac8+ Sindarov 1:15:40. 20...e6 0:37. 24.Rxd8+ 9:08.
 *     For the game Gukesh used 1:37:49, Sindarov 54:55.
 *   - Evaluations: Stockfish 15.1, White's view. Depth 20 after every move: from 8.Na3 to the end never above -0.01;
 *     after 14.O-O-O -0.81, after 20.Bf3 -0.96, after 20...e6 -0.24; from move 21 on never below -0.45. Depth 24,
 *     MultiPV 5: before 13. 13.cxd5 -0.16 first, every other move -0.34 to -0.61. Before 14. 14.O-O -0.11 (14...Qxd4),
 *     14.Qxd5 -0.14, 14.Qe5 -0.24 (Qxe5+), 14.Qd1 -0.45, 14.Qd2 -0.53: the moves that keep the queens on are the worst.
 *     Before 20. 20.Rxd8+ -0.04 first. Before 20... 20...Bd2 -0.77 first, 20...e6 not in the five.
 *     The baked moments (Stockfish 18 lite, depth 20) agree: 14.O-O-O -0.17 to -0.80, 20.Bf3 0.00 to -0.73, 20...e6
 *     -0.73 to -0.31. SF 18 does not share SF 15.1's view of 8.Na3 (+0.09 to +0.05), so the text claims nothing for it.
 *   - Material: after 6.exf3 White has the two bishops and doubled f-pawns. Bishops after 18...Bxc3: White's on the
 *     light squares, Black's on the dark squares, to the end. Rooks off with 24.Rxd8+ Rxd8 and 31.Rxc5 Bxc5. After
 *     33...Bxf2 Black five pawns, White four, to the end.
 *   - Openings: Lichess masters explorer, after 1.c4 c5 2.b3 253 games, 2...b6 27; after 5.g3 the move 5...Bxf3 2
 *     games. Gukesh's earlier White games in the match: 1.d4 in game 2, 1.e4 in games 4 and 6.
 *   - Match: Sindarov 5-3, 7½ wins the match, so he needs 2½ from the last six. Colours alternate, Gukesh has White
 *     in games 10, 12 and 14. Game 9 Friday 4 December (matchDays.ts), Sindarov White.
 *   - Photos: FIDE's game 8 album (the owner's zip), checked by looking: Nisenbaum DSC05178 both players at the board,
 *     Gukesh moving (hero, proposed); DSC04868 the first move, the clocks at 2:00:00, FIDE's caption names Tatiana
 *     Valovaya, Director-General of the United Nations Office at Geneva; DSC04197 the board, clock and flags, no
 *     people (the owner: an impersonal photo in place of the spectators on the balcony), the clock at 1:59:22 and
 *     1:54:39, so just after 3.Bb2 (Gukesh 1:59:22) with Sindarov 44 seconds into 3...Bb7; DSC04350 Sindarov at the board, his chin on his hand.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-8.pgn?raw';
import baked from './moments/game-8.json';

export const GAME_8_RECAP: GameRecap = {
  slug: 'game-8',
  game: 8,
  kicker: 'World Championship 2026 · Game 8',
  title: 'Game 8: Gukesh’s White comes to nothing, and Sindarov stays two ahead',
  subtitle: 'Gukesh ½-½ Sindarov, Geneva',
  lead:
    'Two points behind, Gukesh needed his White games, and game 8 gave him nothing. His opening choice was ' +
      'unfortunate, and by moves 10 to 13 White could not hope for the tiniest advantage. There was no way to ' +
      'complicate things either, so the best Gukesh could get was a dead draw. Sindarov could have played for more ' +
      'at one point, but with a two-point lead he had no reason to. The game was drawn after 41 moves, a White game ' +
      'wasted and a chance thrown away.',
  dateLabel: '3 December 2026',
  resultLine: 'Draw in 41 moves',
  scoreLine: 'Score: Sindarov 5 - 3 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-8/players-at-the-board.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh makes a move at the start of game 8, Sindarov across the board',
    credit: 'FIDE / Y.E. Nisenbaum',
  },
  /* The hero photo cut to the card's shape: Gukesh at the board. */
  cardImage: '/assets/news/wch-2026-game-8/card-portrait.webp',
  sections: [
    {
      heading: '1.c4, and a quiet opening',
      /* After 6.exf3: White's doubled f-pawns, and the two bishops (White blue). */
      diagram: {
        fen: 'rn1qkb1r/p2ppppp/1p3n2/2p5/2P5/1P3PP1/PB1P1P1P/RN1QKB1R b KQkq - 0 6',
        atParagraph: 1,
        lastMove: ['e2', 'f3'],
        caption: 'After 6.exf3, doubled f-pawns and the two bishops',
      },
      paragraphs: [
        'Gukesh opened with 1.d4 in game 2 and 1.e4 in games 4 and 6. This time he played 1.c4, and after 1...c5 ' +
          'he went for 2.b3, a rare choice in master games. Sindarov answered in kind with 2...b6, and both bishops ' +
          'went to the long diagonal.',
        'On move 5 Sindarov thought for six minutes and took the knight with 5...Bxf3, a move played only twice in ' +
          'the master database. After 6.exf3 White had the two bishops, and in return his f-pawns were doubled.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-8/first-move.webp',
        width: 1400,
        height: 933,
        alt: 'Tatiana Valovaya makes the first move of game 8, Gukesh and Sindarov at the board',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'Nothing left to play for by move 13',
      /* After 13...Qxd5: the queens face each other on d4 and d5, the position symmetrical. */
      diagram: {
        fen: 'r4rk1/p3ppbp/1p3np1/3q4/3Q4/1P3PP1/PB3PBP/R3K2R w KQ - 0 14',
        atParagraph: 1,
        lastMove: ['d8', 'd5'],
        caption: 'After 13...Qxd5, the queens face each other',
      },
      paragraphs: [
        'Gukesh then sent his knight the long way round with 8.Na3 and 9.Nc2, and opened the centre with 10.d4. After ' +
          'the trades on d4 and 12...d5 the c- and d-files were open, and four of the eight knights and ' +
          'bishops had been traded.',
        'Gukesh spent 22 minutes on 13.cxd5. It was the right move, because every other one was worse, but it was ' +
          'also the sign that nothing was left. With the queens facing each other on d4 and d5, the moves that kept ' +
          'them on the board were the weakest ones White had. White could not hope for the tiniest advantage, and ' +
          'there was no way to complicate things.',
        'It cost him time as well. 8.Na3, 10.d4 and 13.cxd5 took 43 minutes together, and after his next move Gukesh ' +
          'had 56 minutes left against Sindarov’s hour and a quarter.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-8/board-and-clock.webp',
        width: 1400,
        height: 933,
        alt: 'The board and the clock early in game 8, just after 3.Bb2',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'Sindarov’s chance, and no reason to take it',
      /* After 20.Bf3: the bishop goes back with the rooks still on the d-file. */
      diagram: {
        fen: '1r1r2k1/p3pp1p/1p4p1/8/5P2/1Pb2BP1/P4P1P/1K1R3R b - - 3 20',
        atParagraph: 1,
        lastMove: ['b7', 'f3'],
        caption: 'After 20.Bf3, Black’s best moment of the game',
      },
      paragraphs: [
        'The only chances in the game were Black’s. Gukesh castled long with 14.O-O-O, and after 14...Rac8+ his ' +
          'king had to step to b1. The engine preferred castling short, and after the move it gave Black eight ' +
          'tenths of a pawn. The queens came off on move 16.',
        'On move 20 Gukesh brought his bishop back with 20.Bf3 instead of trading rooks first with 20.Rxd8+. The ' +
          'engine gave Black three quarters of a pawn, with 20...Bd2 to keep the bishop active. Sindarov thought for ' +
          '37 seconds and played 20...e6, and most of the advantage was gone.',
        'Sindarov could have played for more at this point, but he had no reason to. Two points ahead, a quiet ' +
          'draw with Black suited him perfectly.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-8/sindarov-thinking.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov at the board in game 8, his chin on his hand',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'An ending with nothing in it',
      /* The final position: bishops of opposite colours, Black a pawn up. */
      diagram: {
        fen: '6B1/2b4p/5kp1/p4p2/Pp3P2/1P3K1P/8/8 b - - 3 41',
        atParagraph: 1,
        lastMove: ['c4', 'g8'],
        caption: 'The final position, bishops of opposite colours',
      },
      paragraphs: [
        'The rooks came off in two trades, 24.Rxd8+ and 31.Rxc5, and what was left were bishops of opposite colours, ' +
          'White’s on the light squares and Black’s on the dark ones. From move 21 the engine never gave Black even ' +
          'half a pawn.',
        'Sindarov won a pawn with 33...Bxf2, but with bishops of opposite colours an extra pawn is rarely enough to ' +
          'win, and this one was not. The game was drawn after 41 moves.',
      ],
    },
    {
      heading: 'What game 8 told us',
      paragraphs: [
        'This was a wasted White game for Gukesh. His opening gave him no chance to play for a win, and he spent more ' +
          'than an hour and a half on the clock to reach a draw, against less than an hour for Sindarov.',
        'We are past the midpoint of the match, and Gukesh has not yet shown that he has the means to put any kind ' +
          'of pressure on Sindarov with White. Coming from the world champion, this is baffling. In his four White ' +
          'games the engine never gave him more than about half a pawn, and one of them, game 6, he lost.',
        'With Black he has mostly done his job, with three draws and one loss in game 5. But with Black the task is ' +
          'not to lose rather than to win, and having that part covered will not help him level the match.',
        'That is why, and this is only our impression, game 8 looked almost like a psychological resignation. After ' +
          'the losses in games 5 and 6, a solid draw with Black in game 7 made sense. With White and two points down, ' +
          'and the game basically a draw by moves 10 to 13, it did not. Gukesh was still thinking hard, as his clock ' +
          'shows, but none of his choices led anywhere.',
        'The score can still be turned around. What is hard to believe is that Gukesh can recover from the low ' +
          'point he seems to be in right now.',
        'Sindarov leads 5-3 with six games left, and 7½ points win the match, so he needs 2½ more. Gukesh has White ' +
          'only three more times, in games 10, 12 and 14, and he cannot afford another one like this.',
        'Game 9 is tomorrow, Friday, with Sindarov playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 25,
      heading: 'Twenty-two minutes, 13.cxd5',
      paragraphs: ['The best move, and every other one was worse. White had nothing left to play for.'],
    },
    {
      ply: 27,
      heading: 'Castling long, 14.O-O-O',
      paragraphs: ['The engine preferred 14.O-O. After 14...Rac8+ the king had to step to b1.'],
    },
    {
      ply: 39,
      heading: 'The bishop back, 20.Bf3',
      paragraphs: ['20.Rxd8+ first kept the balance. Now Black was at his best of the game.'],
    },
    {
      ply: 40,
      heading: 'No reason to press, 20...e6',
      paragraphs: ['20...Bd2 kept the edge. Two points ahead, Sindarov let it go.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Gukesh ½-½ Sindarov',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-8/K9grUNXr' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
